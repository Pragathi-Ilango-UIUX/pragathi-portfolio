/* =========================================================
   UP.org case study
   Images (missing ones show a placeholder):
     assets/images/up1..up9 (jpg/webp)   hero wall
     assets/images/up/<key>-before.png    redesign sliders
     assets/images/up/<key>-after.png       keys: foundation, topics,
                                            learning, languages, connections
     assets/images/up/mobile-1..4.webp    mobile section (cropped from up-mobile-*.png)
   ========================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- before / after sliders ---------- */
document.querySelectorAll(".ba").forEach((slider) => {
  const range = slider.querySelector(".ba-range");
  const set = (v) => slider.style.setProperty("--pos", `${v}%`);
  const used = () => slider.classList.add("ba-used");
  range.addEventListener("input", () => { set(range.value); used(); });

  // stop the browser from dragging the screenshots themselves
  slider.addEventListener("dragstart", (e) => e.preventDefault());

  let dragging = false;
  const move = (clientX) => {
    const r = slider.getBoundingClientRect();
    const v = Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100));
    range.value = v;
    set(v);
  };
  const stop = () => {
    dragging = false;
    slider.classList.remove("ba-dragging");
  };
  slider.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    dragging = true;
    slider.classList.add("ba-dragging");
    used();
    move(e.clientX);
  });
  window.addEventListener("pointermove", (e) => { if (dragging) move(e.clientX); });
  window.addEventListener("pointerup", stop);
  window.addEventListener("pointercancel", stop);
});

/* ---------- reveal each section slowly as it comes into view ---------- */
(() => {
  // the label, then each block of the right column, one after another
  document.querySelectorAll(".up-row").forEach((row) => {
    const parts = [row.querySelector(".up-label"), ...row.querySelector(".up-text").children];
    parts.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--d", `${Math.min(i, 6) * 110}ms`);
    });
  });

  const items = document.querySelectorAll(".reveal");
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
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  items.forEach((el) => io.observe(el));
})();

/* ---------- metrics count up ---------- */
(() => {
  const nums = document.querySelectorAll("[data-count]");
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  const run = (el) => {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    const dur = 1600;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(end * eased).toLocaleString("en-US") + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      run(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.6 });
  nums.forEach((el) => io.observe(el));
})();

/* ---------- hero: tiles shift places like puzzle pieces ---------- */
(() => {
  const wall = document.getElementById("upWall");
  if (!wall || reduceMotion) return;

  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(wall);
  }

  function swap(a, b) {
    const first = new Map([a, b].map((t) => [t, t.getBoundingClientRect()]));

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
