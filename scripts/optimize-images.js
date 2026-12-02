#!/usr/bin/env node
/* =========================================================
   optimize-images.js  ·  run with:  npm run images

   1. Finds every PNG / JPG / JPEG (and oversized WebP) in assets/images
      that is larger than 300 KB AND is used somewhere on the site.
      (Images nobody references are skipped and listed at the end.)
   2. Writes a compressed WebP copy next to it, resized to at most ~2× the
      size it is shown at on the site. Originals are never touched.
        photo.png   ->  photo.webp
        photo.webp  ->  photo.min.webp   (a WebP source can't overwrite itself)
   3. Points the site at the WebP: rewrites "assets/images/photo.png" to
      "assets/images/photo.webp" in the root .html, .js and .css files.
      Social-preview tags (og:image, twitter:image, JSON-LD "image") are left
      alone, because some link-preview crawlers still prefer PNG/JPG.

   Safe to rerun: an image is only processed if it has no WebP yet, or its
   source file is newer than the WebP. Everything else is skipped.

   Options:
     npm run images -- --force   rebuild every WebP, even up-to-date ones
     npm run images -- --all     also convert images under 300 KB
     npm run images -- --dry     show what would happen, change nothing
   ========================================================= */
"use strict";

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "..");
const IMAGES = path.join(ROOT, "assets", "images");
const MIN_BYTES = 300 * 1024;
const QUALITY = 80;

const args = new Set(process.argv.slice(2));
const FORCE = args.has("--force");
const ALL = args.has("--all");
const DRY = args.has("--dry");

/* Largest width to keep, by file name (relative to assets/images).
   Roughly 2× the biggest size each image is displayed at. First match wins;
   anything not listed is capped at DEFAULT_MAX. Add a line for new images
   that are shown small. */
const DEFAULT_MAX = 1600;
const SIZE_RULES = [
  [/^pragathi-icon\./i, 1520],                                   // home hero portrait, up to 760px wide
  [/^(boarding-pass|scrabble-style hustle|hustle wooden)/i, 1400], // wide homepage pinboard pieces
  [/^dream\./i, 1000],
  [/^(petunia|sun|juice-cup|nyc-pizza|purple-verbena|hedgehog|bagel|varsity|brown varsity|wesleyan|cookie|comic)/i, 800],
  [/^(new york|canyon|beach|prince\d*|hike|central park|nyc)\./i, 800], // pinboard photos
  [/^a\d+\./i, 1000],                                            // about polaroids + top photo
  [/^r\d+\./i, 1000],                                            // about hero photos
  [/^p\d+\./i, 800],                                             // playground posters
  [/^up\d+\./i, 1400],                                           // UP hero tiles (1/3 of the screen)
];

const SOURCE_EXT = /\.(png|jpe?g|webp)$/i;
const fmtKB = (b) => `${Math.round(b / 1024).toLocaleString()} KB`;
const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const full = path.join(dir, d.name);
    return d.isDirectory() ? walk(full) : [full];
  });
}

/* Is this .webp one we generated (so not a source)? */
function isGenerated(file, all) {
  if (/\.min\.webp$/i.test(file)) return true;
  if (!/\.webp$/i.test(file)) return false;
  const base = file.replace(/\.webp$/i, "");
  return all.some((f) => f !== file && f.startsWith(base + ".") && /\.(png|jpe?g)$/i.test(f) && f.slice(base.length).split(".").length === 2);
}

function outputFor(src) {
  return /\.webp$/i.test(src) ? src.replace(/\.webp$/i, ".min.webp") : src.replace(SOURCE_EXT, ".webp");
}

function maxWidthFor(src) {
  const name = path.relative(IMAGES, src).split(path.sep).pop();
  const rule = SIZE_RULES.find(([re]) => re.test(name));
  return rule ? rule[1] : DEFAULT_MAX;
}

async function main() {
  const all = walk(IMAGES);
  const sources = all.filter((f) => SOURCE_EXT.test(f) && !isGenerated(f, all));

  const siteFiles = fs.readdirSync(ROOT)
    .filter((f) => /\.(html|js|css)$/i.test(f))
    .map((f) => path.join(ROOT, f));
  const siteText = siteFiles.map((f) => fs.readFileSync(f, "utf8")).join("\n");

  const jobs = [];      // { src, out } that should be used by the site
  const unused = [];
  let built = 0, skipped = 0, small = 0;

  for (const src of sources) {
    const out = outputFor(src);
    if (!siteText.includes(rel(src)) && !siteText.includes(rel(out))) { unused.push(src); continue; }
    const srcStat = fs.statSync(src);
    const hasOut = fs.existsSync(out);

    if (srcStat.size < MIN_BYTES && !ALL && !hasOut) { small++; continue; }
    jobs.push({ src, out });

    const upToDate = hasOut && fs.statSync(out).mtimeMs >= srcStat.mtimeMs;
    if (upToDate && !FORCE) { skipped++; continue; }

    const max = maxWidthFor(src);
    if (/\.webp$/i.test(src) && !hasOut) {
      // a WebP whose original was deleted is already optimized; only shrink it if it is too wide
      const { width } = await sharp(src).metadata();
      if (width <= max) { jobs.pop(); small++; continue; }
    }
    if (DRY) { console.log(`would build  ${rel(out)}  (max ${max}px)`); built++; continue; }

    const img = sharp(src, { failOn: "none" }).rotate();          // respect phone EXIF orientation
    const meta = await img.metadata();
    await img
      .resize({ width: max, withoutEnlargement: true })
      .webp({ quality: QUALITY, alphaQuality: 90, effort: 5 })
      .toFile(out);
    const outSize = fs.statSync(out).size;
    console.log(`built  ${rel(out).padEnd(58)} ${fmtKB(srcStat.size).padStart(9)} -> ${fmtKB(outSize).padStart(8)}  (${meta.width}px -> ${Math.min(meta.width, max)}px)`);
    built++;
  }

  /* ---- point the site at the WebP files ---- */
  const KEEP_LINE = /og:image|twitter:image|"image"\s*:/;
  let rewrites = 0;

  for (const file of siteFiles) {
    const text = fs.readFileSync(file, "utf8");
    const next = text.split("\n").map((line) => {
      if (KEEP_LINE.test(line)) return line;
      for (const { src, out } of jobs) {
        const from = rel(src), to = rel(out);
        if (line.includes(from)) { line = line.split(from).join(to); rewrites++; }
      }
      return line;
    }).join("\n");
    if (next !== text && !DRY) fs.writeFileSync(file, next);
  }

  /* ---- totals ---- */
  let before = 0, after = 0;
  for (const { src, out } of jobs) {
    if (!fs.existsSync(out)) continue;
    before += fs.statSync(src).size;
    after += fs.statSync(out).size;
  }
  console.log("\n" + [
    `${built} built, ${skipped} already up to date, ${small} under 300 KB (left as is)`,
    `${rewrites} reference(s) updated in .html/.js/.css`,
    jobs.length && before ? `optimized set: ${fmtKB(before)} -> ${fmtKB(after)}  (${Math.round((1 - after / before) * 100)}% smaller)` : "",
  ].filter(Boolean).join("\n"));

  if (unused.length) {
    console.log(`\nNot referenced anywhere on the site (skipped, safe to delete if you don't need them):`);
    unused.forEach((f) => console.log(`  ${rel(f).padEnd(60)} ${fmtKB(fs.statSync(f).size).padStart(9)}`));
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
