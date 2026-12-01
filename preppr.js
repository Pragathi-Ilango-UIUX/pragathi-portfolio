/* =========================================================
   PREPPR case study interactions
   ========================================================= */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- reading progress ---------- */
const progress = document.getElementById("ppProgress");
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- hero letters bounce on hover ---------- */
document.querySelectorAll(".pp-title span").forEach((letter) => {
  letter.addEventListener("animationend", (e) => {
    if (e.animationName === "ppLetter") letter.classList.add("ready");
    letter.classList.remove("bounce");
  });
  letter.addEventListener("mouseenter", () => {
    if (reduceMotion || !letter.classList.contains("ready")) return;
    letter.classList.remove("bounce");
    void letter.offsetWidth;
    letter.classList.add("bounce");
  });
});

/* ---------- reveal on scroll ---------- */
(() => {
  const items = [...document.querySelectorAll(".reveal")];
  // stagger siblings that reveal together
  items.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.setProperty("--d", `${Math.min(sibs.indexOf(el), 5) * 110}ms`);
  });
  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  items.forEach((el) => io.observe(el));
})();

/* ---------- timeline: click a week ---------- */
const WEEKS = [
  { title: "Week 1 · Research", text: "Surveyed UTD students, reviewed competitor apps and identified the biggest pain points around cost, time and cooking confidence." },
  { title: "Week 2 · Ideation", text: "Built personas, brainstormed features like budget and time filters, and mapped the core user flow." },
  { title: "Week 3 · Wireframes", text: "Sketched lo-fi wireframes for search, filters and recipe pages, then tested the layout and hierarchy." },
  { title: "Week 4 · Prototype", text: "Created the high-fidelity visual system and an interactive prototype of the refined flow." }
];
(() => {
  const buttons = [...document.querySelectorAll(".pp-weeks button")];
  const panel = document.getElementById("ppWeekPanel");
  const fill = document.getElementById("ppTrackFill");

  function show(i) {
    buttons.forEach((b, k) => {
      b.classList.toggle("on", k === i);
      b.classList.toggle("done", k < i);
      b.setAttribute("aria-selected", String(k === i));
    });
    fill.style.transform = `scaleX(${i / (buttons.length - 1)})`;
    panel.innerHTML = `<h3>${WEEKS[i].title}</h3><p>${WEEKS[i].text}</p>`;
    panel.style.animation = "none";
    void panel.offsetWidth;
    panel.style.animation = "";
  }
  buttons.forEach((b, i) => b.addEventListener("click", () => show(i)));
  buttons.forEach((b, i) => b.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
    buttons[n].focus();
    show(n);
  }));
  show(0);
})();

/* ---------- personas: tabs ---------- */
(() => {
  const tabs = [...document.querySelectorAll(".pp-persona-tabs button")];
  const cards = [...document.querySelectorAll(".pp-persona")];
  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => {
      const on = x === t;
      x.classList.toggle("on", on);
      x.setAttribute("aria-selected", String(on));
    });
    cards.forEach((c) => c.classList.toggle("is-active", c.dataset.p === t.dataset.p));
  }));
})();

/* ---------- competitor cards: tap to flip on touch ---------- */
document.querySelectorAll(".pp-flip").forEach((card) => {
  card.addEventListener("click", () => card.classList.toggle("flipped"));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); card.classList.toggle("flipped"); }
  });
});

/* ---------- final screens: drag to scroll + arrows ---------- */
(() => {
  const reel = document.getElementById("ppReel");
  if (!reel) return;
  const step = () => (reel.querySelector(".pp-phone")?.offsetWidth || 260) + 24;

  document.querySelectorAll(".pp-reel-nav button").forEach((b) =>
    b.addEventListener("click", () => reel.scrollBy({ left: step() * Number(b.dataset.dir), behavior: "smooth" }))
  );

  let down = false, startX = 0, startLeft = 0;
  reel.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;   // touch already scrolls natively
    down = true; startX = e.clientX; startLeft = reel.scrollLeft;
    reel.classList.add("dragging");
    reel.setPointerCapture(e.pointerId);
  });
  reel.addEventListener("pointermove", (e) => { if (down) reel.scrollLeft = startLeft - (e.clientX - startX); });
  ["pointerup", "pointercancel"].forEach((n) => reel.addEventListener(n, () => { down = false; reel.classList.remove("dragging"); }));
})();

/* ---------- copy color hex ---------- */
document.querySelectorAll(".pp-sw").forEach((sw) => {
  sw.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(sw.dataset.hex); } catch {}
    const label = sw.querySelector("span");
    const old = label.textContent;
    label.textContent = "Copied!";
    setTimeout(() => { label.textContent = old; }, 1100);
  });
});
