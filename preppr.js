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
  { title: "Week 1 · Research", text: "Explored the UTD student lifestyle, campus food options, and common challenges around meal planning. Conducted secondary research and competitor analysis of existing food and recipe apps to identify opportunities." },
  { title: "Week 2 · Ideation", text: "Developed a user persona and empathy map (Says, Thinks, Does, Feels) to understand student motivations and frustrations. Translated these insights into potential features centered on affordability, convenience, dietary needs, and cooking confidence." },
  { title: "Week 3 · Wireframes", text: "Mapped the core user journey and sketched low-fidelity wireframes to establish the app's structure, navigation, and key interactions. Explored layouts for meal discovery, search, filters, and recipe details." },
  { title: "Week 4 · Prototype", text: "Developed the visual direction and high-fidelity screens, refining typography, colors, and interface components. Connected the screens into an interactive prototype demonstrating the primary user flow." }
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

  /* a vertical wheel or two-finger scroll over the screens moves them sideways,
     eased so it glides; at either end the page takes over again */
  let target = reel.scrollLeft, raf = 0;
  const max = () => reel.scrollWidth - reel.clientWidth;
  const glide = () => {
    const d = target - reel.scrollLeft;
    if (Math.abs(d) < 0.5) { reel.scrollLeft = target; raf = 0; return; }
    reel.scrollLeft += d * 0.18;
    raf = requestAnimationFrame(glide);
  };
  reel.addEventListener("scroll", () => { if (!raf) target = reel.scrollLeft; }, { passive: true });
  reel.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // sideways trackpad swipe: native
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? reel.clientWidth : 1);
    const from = raf ? target : reel.scrollLeft;
    if ((dy < 0 && from <= 0) || (dy > 0 && from >= max() - 1)) return;
    e.preventDefault();
    target = Math.max(0, Math.min(max(), from + dy));
    if (!raf) raf = requestAnimationFrame(glide);
  }, { passive: false });

  reel.addEventListener("dragstart", (e) => e.preventDefault());

  let down = false, startX = 0, startLeft = 0;
  reel.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;   // touch already scrolls natively
    e.preventDefault();
    down = true; startX = e.clientX; startLeft = reel.scrollLeft;
    reel.classList.add("dragging");
    reel.setPointerCapture(e.pointerId);
  });
  reel.addEventListener("pointermove", (e) => { if (down) reel.scrollLeft = startLeft - (e.clientX - startX); });
  ["pointerup", "pointercancel"].forEach((n) => reel.addEventListener(n, () => { down = false; reel.classList.remove("dragging"); }));
})();
