/* =========================================================
   UP.org case study
   Content for the four redesign groups lives in GROUPS below.
   Images: assets/images/up/<key>-before.png and <key>-after.png
   (full-page screenshots). Missing images fall back to a
   labelled placeholder.
   Pins: x / y are % positions on the NEW design.
   ========================================================= */

const GROUPS = [
  {
    id: "general", key: "general", title: "General pages",
    text: "Every page used a different layout, with long text, no hierarchy and navigation that competed with the content. I rebuilt them on one page template made from reusable section blocks, with a type scale and spacing system for comfortable reading, and simple top navigation with a clear current-page state.",
    pins: [
      { x: 50, y: 6, text: "Clear top navigation replaces a 20-link sidebar." },
      { x: 28, y: 42, text: "A readable text column with consistent type and spacing." },
      { x: 75, y: 80, text: "A reusable call-to-action box guides the next step." }
    ]
  },
  {
    id: "topics", key: "topics", title: "Topic pages",
    text: "The core articles were long, dense and impossible to skim, and related content was hard to find. I added in-page navigation for long reads, clear headings and callouts to break up the text, and related-topic cards at the end of every page.",
    pins: [
      { x: 50, y: 8, text: "Page title and summary up front." },
      { x: 20, y: 45, text: "Sticky in-page menu for long articles." },
      { x: 78, y: 75, text: "Related topics keep readers exploring." }
    ]
  },
  {
    id: "library", key: "library", title: "Resource library",
    text: "Readings and teaching materials lived in unstructured lists, formatted by hand, with no way to filter. I moved every resource into a custom post type with its own fields, then built filtering and search on top, and one card component used everywhere.",
    pins: [
      { x: 50, y: 10, text: "Search and filters at the top." },
      { x: 30, y: 50, text: "Consistent resource cards with type and topic." },
      { x: 75, y: 85, text: "Clear download and open actions." }
    ]
  },
  {
    id: "multilingual", key: "multilingual", title: "Multilingual pages",
    text: "Language pages were an afterthought, with no shared structure between translations and typography that did not suit different scripts. I created a dedicated language template and a language switcher in the header, and tuned type and spacing so every language feels equal.",
    pins: [
      { x: 82, y: 6, text: "Language switcher is always in reach." },
      { x: 30, y: 45, text: "Layout friendly to long and right-to-left scripts." },
      { x: 50, y: 85, text: "Same components, so every language feels equal." }
    ]
  }
];

/* ---------- build the groups ---------- */
const mount = document.getElementById("groups");

mount.innerHTML = GROUPS.map((g, gi) => `
  <section class="up-section up-group" id="${g.id}">
    <h2>${g.title}</h2>
    <div class="up-group-grid">
      <div class="up-group-text">
        <span class="up-eyebrow">0${gi + 1} · What changed</span>
        <p>${g.text}</p>
        <p class="up-hint"><span class="hint-hover">Drag to compare. Hover</span><span class="hint-tap">Drag to compare. Tap</span> the numbers on the new design.</p>
      </div>

      <div class="ba" style="--pos:50%">
        <div class="ba-layer ba-before">
          <span class="ba-ph">Old · ${g.title}</span>
          <img src="assets/images/up/${g.key}-before.png" alt="${g.title}, original design" loading="lazy" onerror="this.remove()">
        </div>
        <div class="ba-layer ba-after">
          <span class="ba-ph">New · ${g.title}</span>
          <img src="assets/images/up/${g.key}-after.png" alt="${g.title}, redesigned" loading="lazy" onerror="this.remove()">
        </div>
        <span class="ba-tag ba-tag-l">Before</span>
        <span class="ba-tag ba-tag-r">After</span>
        <div class="ba-handle" aria-hidden="true"><i></i></div>
        ${g.pins.map((p, k) => `
          <button type="button" class="pin ${p.x > 62 ? "tip-left" : p.x < 38 ? "tip-right" : ""} ${p.y > 60 ? "tip-up" : ""}" style="left:${p.x}%;top:${p.y}%" data-x="${p.x}" aria-label="Note ${k + 1}: ${p.text}">
            ${k + 1}<span class="tip" role="tooltip">${p.text}</span>
          </button>`).join("")}
        <input class="ba-range" type="range" min="0" max="100" value="50" aria-label="${g.title}: before and after slider">
      </div>
    </div>
  </section>`).join("");

/* ---------- before / after sliders ---------- */
document.querySelectorAll(".ba").forEach((slider) => {
  const range = slider.querySelector(".ba-range");
  const pins = [...slider.querySelectorAll(".pin")];

  const set = (v) => {
    slider.style.setProperty("--pos", `${v}%`);
    // a pin only shows where the new design is revealed
    pins.forEach((p) => p.classList.toggle("off", Number(p.dataset.x) < v));
  };
  set(50);
  range.addEventListener("input", () => set(range.value));

  let dragging = false;
  const move = (clientX) => {
    const r = slider.getBoundingClientRect();
    const v = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
    range.value = v;
    set(v);
  };
  slider.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".pin")) return;
    dragging = true;
    slider.setPointerCapture(e.pointerId);
    move(e.clientX);
  });
  slider.addEventListener("pointermove", (e) => { if (dragging) move(e.clientX); });
  ["pointerup", "pointercancel"].forEach((n) => slider.addEventListener(n, () => { dragging = false; }));
});

/* pins: hover on desktop (CSS), tap to open on touch screens */
document.addEventListener("click", (e) => {
  const pin = e.target.closest(".pin");
  document.querySelectorAll(".pin.open").forEach((p) => { if (p !== pin) p.classList.remove("open"); });
  if (pin) pin.classList.toggle("open");
});

/* ---------- left menu: highlight the section in view ---------- */
const menu = document.getElementById("upMenu");
const links = [...menu.querySelectorAll("a")];
const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

function spy() {
  const line = window.innerHeight * 0.35;
  let current = null;
  sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
  links.forEach((a) => {
    const on = current && a.getAttribute("href") === `#${current.id}`;
    a.classList.toggle("active", !!on);
    if (on && getComputedStyle(menu).flexDirection === "row") {
      menu.scrollTo({ left: a.offsetLeft - menu.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
    }
  });
}
window.addEventListener("scroll", spy, { passive: true });
window.addEventListener("resize", spy);
spy();

/* ---------- live preview (loaded on demand) ---------- */
document.getElementById("loadLive")?.addEventListener("click", () => {
  const body = document.getElementById("liveBody");
  body.innerHTML = '<iframe src="https://understandingprejudice.org" title="Live Understanding Prejudice website" loading="lazy" referrerpolicy="no-referrer"></iframe>';
  body.classList.add("is-loaded");
});
