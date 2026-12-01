/* Builds the favicons from assets/images/pragathi-icon.png.
   Run once with:  node scripts/make-favicons.js  (rerun if the icon changes) */
"use strict";
const sharp = require("sharp");
const SRC = "assets/images/pragathi-icon.png";
const OUT = "assets/favicon";
const CREAM = { r: 255, g: 247, b: 222, alpha: 1 };   // #FFF7DE, the homepage background
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

(async () => {
  // crop away the empty space around the face, then make it square
  const trimmed = await sharp(SRC).trim({ threshold: 10 }).toBuffer();
  const { width, height } = await sharp(trimmed).metadata();
  const side = Math.max(width, height);
  const square = await sharp(trimmed)
    .extend({ top: Math.floor((side - height) / 2), bottom: Math.ceil((side - height) / 2),
              left: Math.floor((side - width) / 2), right: Math.ceil((side - width) / 2), background: CLEAR })
    .png().toBuffer();

  // browser tab icons: the face on a small cream circle, so the black hair
  // still reads on dark browser tabs
  for (const size of [16, 32, 48, 192, 512]) {
    const face = Math.round(size * 0.86);
    const circle = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
      `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#FFF7DE"/></svg>`);
    await sharp(circle)
      .composite([{ input: await sharp(square).resize(face, face).png().toBuffer(), gravity: "center" }])
      .png().toFile(`${OUT}/favicon-${size}.png`);
  }
  // iPhone / iPad home screen: needs a solid background and some breathing room
  const inner = 150;
  await sharp(square).resize(inner, inner)
    .extend({ top: 15, bottom: 15, left: 15, right: 15, background: CREAM })
    .flatten({ background: CREAM })
    .png().toFile(`${OUT}/apple-touch-icon.png`);
  console.log("favicons written to", OUT);
})();
