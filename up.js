/* =========================================================
   UP.org case study
   Redesign sections live in GROUPS below.
   Images: assets/images/up/<key>-before.png and <key>-after.png
   (full-page screenshots). Missing images show a placeholder.
   ========================================================= */

const GROUPS = [
  {
    key: "general", title: "General pages",
    text: [
      "Every page used a different layout. Long text had no hierarchy, and the navigation competed with the content for attention.",
      "I rebuilt them on one page template made from reusable section blocks, with a type scale and spacing system for comfortable reading and simple top navigation."
    ]
  },
  {
    key: "topics", title: "Topic pages",
    text: [
      "The core articles were long and dense, impossible to skim, and related content was hard to find.",
      "I added in-page navigation for long reads, clear headings and callouts to break up the text, and related-topic cards at the end of every page."
    ]
  },
  {
    key: "library", title: "Resource library",
    text: [
      "Readings and teaching materials lived in unstructured lists, formatted by hand, with no way to filter them.",
      "I moved every resource into a custom post type with its own fields, built filtering and search on top, and used one card component everywhere."
    ]
  },
  {
    key: "multilingual", title: "Multilingual pages",
    text: [
      "Language pages were an afterthought, with no shared structure between translations and typography that did not suit different scripts.",
      "I created a dedicated language template and a header language switcher, and tuned type and spacing so every language feels equal."
    ]
  }
];

/* ---------- build the groups ---------- */
document.getElementById("groups").innerHTML = GROUPS.map((g) => `
  <section class="up-row" id="${g.key}">
    <h2 class="up-label">${g.title}</h2>
    <div class="up-text">
      ${g.text.map((t) => `<p>${t}</p>`).join("")}

      <div class="ba-frame dash">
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
          <input class="ba-range" type="range" min="0" max="100" value="50" aria-label="${g.title}: drag to compare before and after">
        </div>
      </div>
    </div>
  </section>`).join("");

/* ---------- before / after sliders ---------- */
document.querySelectorAll(".ba").forEach((slider) => {
  const range = slider.querySelector(".ba-range");
  const set = (v) => slider.style.setProperty("--pos", `${v}%`);
  range.addEventListener("input", () => set(range.value));

  let dragging = false;
  const move = (clientX) => {
    const r = slider.getBoundingClientRect();
    const v = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
    range.value = v;
    set(v);
  };
  slider.addEventListener("pointerdown", (e) => {
    dragging = true;
    slider.setPointerCapture(e.pointerId);
    move(e.clientX);
  });
  slider.addEventListener("pointermove", (e) => { if (dragging) move(e.clientX); });
  ["pointerup", "pointercancel"].forEach((n) => slider.addEventListener(n, () => { dragging = false; }));
});

/* ---------- hero: tiles shift places like puzzle pieces ---------- */
(() => {
  const wall = document.getElementById("upWall");
  if (!wall || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(wall);
  }

  function swap(a, b) {
    const tiles = [...wall.children];
    const first = new Map(tiles.map((t) => [t, t.getBoundingClientRect()]));

    const mark = document.createComment("");
    a.replaceWith(mark);
    b.replaceWith(a);
    mark.replaceWith(b);

    [a, b].forEach((t) => {
      const f = first.get(t);
      const l = t.getBoundingClientRect();
      t.style.transition = "none";
      t.style.transform = `translate(${f.left - l.left}px, ${f.top - l.top}px)`;
      t.style.zIndex = "1";
    });
    void wall.offsetWidth;
    [a, b].forEach((t) => {
      t.style.transition = "transform 1.1s cubic-bezier(.65,0,.25,1)";
      t.style.transform = "";
      t.addEventListener("transitionend", () => { t.style.zIndex = ""; }, { once: true });
    });
  }

  setInterval(() => {
    if (!visible || document.hidden) return;
    const tiles = [...wall.children];
    const i = Math.floor(Math.random() * tiles.length);
    let j = Math.floor(Math.random() * (tiles.length - 1));
    if (j >= i) j++;
    swap(tiles[i], tiles[j]);
  }, 2000);
})();
