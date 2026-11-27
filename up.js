/* =========================================================
   UP.org case study
   - Content for the four redesign groups lives in GROUPS below.
   - Images are expected at assets/images/up/<key>-before-1.png,
     <key>-after-1.png ... (1 to 3). Missing images fall back to
     a labelled placeholder.
   ========================================================= */

const GROUPS = [
  {
    id: "general", key: "general", title: "General pages",
    intro: "About, contact, team and the other pages every visitor lands on at some point.",
    notes: [
      { x: 50, y: 7, text: "Clear top navigation replaces a 20-link sidebar." },
      { x: 22, y: 38, text: "A readable text column with consistent type and spacing." },
      { x: 78, y: 78, text: "A reusable call-to-action box guides the next step." }
    ],
    problem: ["Every page used a different layout.", "Long text with no hierarchy or breathing room.", "Navigation competed with the content."],
    change: ["One page template built from reusable section blocks.", "A type scale and spacing system for comfortable reading.", "Simple top navigation with a clear current-page state."]
  },
  {
    id: "topics", key: "topics", title: "Topic pages",
    intro: "The core of the site: in-depth pages on prejudice, stereotypes and discrimination.",
    notes: [
      { x: 50, y: 10, text: "Page title and summary up front." },
      { x: 20, y: 45, text: "Sticky in-page menu for long articles." },
      { x: 80, y: 70, text: "Related topics at the end keep readers exploring." }
    ],
    problem: ["Long articles with no way to jump around.", "Dense paragraphs and little visual rhythm.", "Related content was hard to find."],
    change: ["In-page navigation for long reads.", "Clear headings, pull quotes and callouts to break up text.", "Related-topic cards at the end of each page."]
  },
  {
    id: "library", key: "library", title: "Resource library",
    intro: "Readings, activities and teaching materials, organised so people can find them.",
    notes: [
      { x: 50, y: 12, text: "Search and filters at the top." },
      { x: 30, y: 50, text: "Consistent resource cards with type and topic." },
      { x: 75, y: 85, text: "Clear download and open actions." }
    ],
    problem: ["Resources lived in unstructured lists.", "No way to filter by topic or type.", "Each entry was formatted by hand."],
    change: ["Custom post type and fields for every resource.", "Filter and search built on those fields.", "One card component used everywhere."]
  },
  {
    id: "multilingual", key: "multilingual", title: "Multilingual pages",
    intro: "Content offered in many languages, which needed a calm, consistent treatment.",
    notes: [
      { x: 80, y: 8, text: "Language switcher is always in reach." },
      { x: 30, y: 45, text: "Right-to-left and long-script friendly layout." },
      { x: 50, y: 85, text: "Same components, so every language feels equal." }
    ],
    problem: ["Language pages were an afterthought.", "No shared structure between translations.", "Typography did not suit different scripts."],
    change: ["A dedicated language template.", "A language switcher in the header.", "Type and spacing tuned for readability across scripts."]
  }
];

/* ---------- build the groups ---------- */
const mount = document.getElementById("groups");
const li = (items) => items.map((t) => `<li>${t}</li>`).join("");

function tile(g, i) {
  const n = i + 1;
  const pins = i === 0
    ? g.notes.map((p, k) => `<span class="pin" style="left:${p.x}%;top:${p.y}%" aria-hidden="true">${k + 1}</span>`).join("")
    : "";
  const layer = (state) => `
      <div class="tile-layer tile-${state}">
        <span class="ba-ph">${state === "before" ? "Before" : "After"} · ${g.title} · ${n}</span>
        <img src="assets/images/up/${g.key}-${state}-${n}.png" alt="${g.title}, ${state === "before" ? "original" : "redesigned"} design ${n}" loading="lazy" onerror="this.remove()">
      </div>`;
  return `<div class="tile">${layer("before")}${layer("after")}${pins}</div>`;
}

mount.innerHTML = GROUPS.map((g) => `
  <section class="up-section up-group" id="${g.id}" data-state="before">
    <h2>${g.title}</h2>
    <p class="up-lead">${g.intro}</p>

    <div class="ba-toggle" role="group" aria-label="${g.title}: show before or after">
      <button type="button" class="on" data-state="before" aria-pressed="true">Before</button>
      <button type="button" data-state="after" aria-pressed="false">After</button>
    </div>

    <div class="up-gallery">${[0, 1, 2].map((i) => tile(g, i)).join("")}</div>

    <ol class="up-notes">${g.notes.map((p) => `<li>${p.text}</li>`).join("")}</ol>

    <div class="up-two up-pair">
      <article class="box box-bad"><h3>What wasn’t working</h3><ul>${li(g.problem)}</ul></article>
      <article class="box box-good"><h3>What I changed</h3><ul>${li(g.change)}</ul></article>
    </div>
  </section>`).join("");

mount.addEventListener("click", (e) => {
  const btn = e.target.closest(".ba-toggle button");
  if (!btn) return;
  const group = btn.closest(".up-group");
  group.dataset.state = btn.dataset.state;
  group.querySelectorAll(".ba-toggle button").forEach((b) => {
    const on = b === btn;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
  });
});

/* ---------- hero before/after slider ---------- */
const slider = document.getElementById("heroSlider");
if (slider) {
  const range = slider.querySelector(".ba-range");
  const set = (v) => slider.style.setProperty("--pos", `${v}%`);
  range.addEventListener("input", () => set(range.value));

  // drag anywhere on the image, not just the handle
  let dragging = false;
  const move = (clientX) => {
    const r = slider.getBoundingClientRect();
    const v = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
    range.value = v;
    set(v);
  };
  slider.addEventListener("pointerdown", (e) => { dragging = true; slider.setPointerCapture(e.pointerId); move(e.clientX); });
  slider.addEventListener("pointermove", (e) => { if (dragging) move(e.clientX); });
  ["pointerup", "pointercancel"].forEach((n) => slider.addEventListener(n, () => { dragging = false; }));
}

/* ---------- hero video: hide the fallback once it plays ---------- */
const media = document.getElementById("heroMedia");
const video = media?.querySelector("video");
if (video) {
  video.addEventListener("loadeddata", () => media.classList.add("has-video"));
  video.querySelector("source").addEventListener("error", () => video.remove());
}

/* ---------- left menu: highlight the section in view ---------- */
const menu = document.getElementById("upMenu");
const links = [...menu.querySelectorAll("a")];
const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

function spy() {
  const line = window.innerHeight * 0.35;
  let current = sections[0];
  sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
  links.forEach((a) => {
    const on = a.getAttribute("href") === `#${current.id}`;
    a.classList.toggle("active", on);
    if (on && getComputedStyle(menu).flexDirection === "row") {
      menu.scrollTo({ left: a.offsetLeft - menu.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
    }
  });
}
window.addEventListener("scroll", spy, { passive: true });
window.addEventListener("resize", spy);
spy();

/* ---------- copy hex ---------- */
document.querySelectorAll(".sw").forEach((sw) => {
  sw.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(sw.dataset.hex); } catch {}
    const label = sw.querySelector("span");
    const old = label.textContent;
    label.textContent = "Copied!";
    setTimeout(() => { label.textContent = old; }, 1100);
  });
});

/* ---------- live preview (loaded on demand) ---------- */
document.getElementById("loadLive")?.addEventListener("click", () => {
  const body = document.getElementById("liveBody");
  body.innerHTML = '<iframe src="https://understandingprejudice.org" title="Live Understanding Prejudice website" loading="lazy" referrerpolicy="no-referrer"></iframe>';
  body.classList.add("is-loaded");
});
