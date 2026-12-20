/* =========================================================
   SIMBCM case study interactions
   ========================================================= */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- reading progress ---------- */
(() => {
  const bar = document.getElementById("sProgress");
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
})();

/* ---------- hero letters: bounce on hover once they have landed ---------- */
document.querySelectorAll(".s-letters span").forEach((letter) => {
  letter.addEventListener("animationend", (e) => {
    if (e.animationName === "sLetter") letter.classList.add("ready");
    letter.classList.remove("bounce");
  });
  letter.addEventListener("mouseenter", () => {
    if (reduceMotion || !letter.classList.contains("ready")) return;
    letter.classList.remove("bounce");
    void letter.offsetWidth;
    letter.classList.add("bounce");
  });
});

/* ---------- reveal on scroll (plus a few sections that animate as a group) ---------- */
(() => {
  const items = [...document.querySelectorAll(".reveal, .s-steps, .s-thanks")];
  // siblings that reveal together are staggered
  items.forEach((el) => {
    if (!el.classList.contains("reveal")) return;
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

/* ---------- impact: count up to 90% when it comes into view ---------- */
(() => {
  const el = document.getElementById("sCount");
  if (!el || reduceMotion || !("IntersectionObserver" in window)) return;
  const target = Number(el.textContent) || 90;
  el.textContent = "0";
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    const start = performance.now(), dur = 1600;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.5 });
  io.observe(el);
})();

/* ---------- old interface: pins and the pain-point list highlight each other ---------- */
(() => {
  const pins = [...document.querySelectorAll(".s-pin")];
  const rows = [...document.querySelectorAll(".s-pains li")];
  if (!pins.length) return;
  const light = (n) => {
    pins.forEach((p) => p.classList.toggle("is-hot", p.dataset.pin === n));
    rows.forEach((r) => r.classList.toggle("is-hot", r.dataset.pin === n));
  };
  const clear = () => light(null);
  [...pins, ...rows].forEach((el) => {
    el.addEventListener("mouseenter", () => light(el.dataset.pin));
    el.addEventListener("mouseleave", clear);
  });
  pins.forEach((p) => {
    p.addEventListener("focus", () => light(p.dataset.pin));
    p.addEventListener("blur", clear);
    // tap on touch screens keeps the matching row highlighted
    p.addEventListener("click", () => light(p.dataset.pin));
  });
})();

/* ---------- wireframes: drag, wheel and arrows ---------- */
(() => {
  const reel = document.getElementById("sReel");
  if (!reel) return;
  const step = () => (reel.querySelector(".s-wire")?.offsetWidth || 400) + 24;

  document.querySelectorAll(".s-reel-nav button").forEach((b) =>
    b.addEventListener("click", () => reel.scrollBy({ left: step() * Number(b.dataset.dir), behavior: reduceMotion ? "auto" : "smooth" }))
  );

  // a vertical wheel over the reel moves it sideways; at either end the page scrolls again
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
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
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
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    e.preventDefault();
    down = true; startX = e.clientX; startLeft = reel.scrollLeft;
    reel.classList.add("dragging");
    reel.setPointerCapture(e.pointerId);
  });
  reel.addEventListener("pointermove", (e) => { if (down) reel.scrollLeft = startLeft - (e.clientX - startX); });
  ["pointerup", "pointercancel"].forEach((n) => reel.addEventListener(n, () => { down = false; reel.classList.remove("dragging"); }));
})();

/* ---------- typography: the weight pills change the specimen ---------- */
(() => {
  const spec = document.getElementById("sTypeSpec");
  const pills = [...document.querySelectorAll(".s-weight")];
  pills.forEach((p) => p.addEventListener("click", () => {
    pills.forEach((x) => x.setAttribute("aria-pressed", String(x === p)));
    spec.style.setProperty("--w", p.dataset.w);
  }));
})();

/* ---------- color palette: click a circle to copy its hex ---------- */
(() => {
  const status = document.getElementById("sCopied");
  let timer = 0;
  document.querySelectorAll(".s-palette button").forEach((b) => b.addEventListener("click", async () => {
    const hex = b.dataset.hex;
    try {
      await navigator.clipboard.writeText(hex);
      status.textContent = `Copied ${hex}`;
    } catch {
      status.textContent = `${hex} (copy isn’t available in this browser)`;
    }
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ""; }, 2400);
  }));
})();

/* ---------- components: toggle, tabs, menu, stepper ---------- */
(() => {
  // active / inactive toggle
  document.querySelectorAll(".ui-toggle").forEach((group) => {
    const btns = [...group.querySelectorAll("button")];
    btns.forEach((b) => b.addEventListener("click", () => btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)))));
  });

  // tabs, with arrow keys as the ARIA pattern expects
  document.querySelectorAll(".ui-tabs").forEach((wrap) => {
    const tabs = [...wrap.querySelectorAll('[role="tab"]')];
    const select = (t) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute("aria-selected", String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        const keys = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i };
        if (!(e.key in keys)) return;
        e.preventDefault();
        const n = tabs[(i + keys[e.key] + tabs.length) % tabs.length];
        n.focus();
        select(n);
      });
    });
  });

  // expandable menu
  document.querySelectorAll(".ui-menu-head").forEach((head) => {
    const list = document.getElementById(head.getAttribute("aria-controls"));
    head.addEventListener("click", () => {
      const open = head.getAttribute("aria-expanded") !== "true";
      head.setAttribute("aria-expanded", String(open));
      list.hidden = !open;
    });
  });

  // progress steps
  document.querySelectorAll(".ui-stepper").forEach((bar) => {
    const steps = [...bar.querySelectorAll("button")];
    const set = (i) => {
      steps.forEach((s, k) => {
        s.classList.toggle("is-done", k < i);
        if (k === i) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current");
      });
      bar.style.setProperty("--p", i / (steps.length - 1));
    };
    steps.forEach((s, i) => s.addEventListener("click", () => set(i)));
    set(1);
  });
})();

/* ---------- final screens: switch between the layout options ---------- */
(() => {
  const btns = [...document.querySelectorAll(".s-layout-btns button")];
  const shots = [...document.querySelectorAll(".s-layout")];
  btns.forEach((b) => b.addEventListener("click", () => {
    btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    shots.forEach((s) => s.classList.toggle("is-on", s.dataset.layout === b.dataset.layout));
  }));
})();
