const root = document.documentElement;
const hero = document.querySelector(".hero");
const calendarSection = document.querySelector(".calendar-section");

const reduceMotion =
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* =========================================================
   HERO SCROLL MOTION
   ========================================================= */

const portrait = document.querySelector(".hero-portrait");
const heroStage = document.querySelector(".hero-stage");
const heroNameRow = document.querySelector(".hero-name-row");

let heroTarget = 0;   // where scroll says we should be (0..1)
let heroCurrent = 0;  // eased value actually drawn
let heroRunning = false;

const clamp01 = value => Math.min(1, Math.max(0, value));
const smooth = t => t * t * (3 - 2 * t);

/* Layout-only measurements (unaffected by our own transforms). */
function measureHero() {
  const stageRect = heroStage.getBoundingClientRect();
  const nameRect = heroNameRow.getBoundingClientRect();
  const spans = heroNameRow.querySelectorAll("span");

  const stageCenterY = stageRect.top + stageRect.height / 2;
  const firstName = heroNameRow.querySelector("span").getBoundingClientRect();
  const nameCenterY = firstName.top + firstName.height / 2;

  const gap =
    spans.length > 1
      ? spans[1].getBoundingClientRect().left -
        spans[0].getBoundingClientRect().right
      : nameRect.width * 0.4;

  // portrait's un-scaled rendered width (offsetWidth ignores transforms)
  const baseWidth = (portrait && portrait.offsetWidth) || 1;
  const wanted = Math.min(gap * 0.9, nameRect.height * 4.6);

  return {
    drop: nameCenterY - stageCenterY,
    scale: Math.min(1, Math.max(0.2, wanted / baseWidth))
  };
}

function drawHero() {
  const { drop, scale } = measureHero();
  const p = smooth(heroCurrent);

  const drift = Math.min(window.innerWidth * 0.03, 44);

  root.style.setProperty("--hero-left", `${-p * drift}px`);
  root.style.setProperty("--hero-right", `${p * drift}px`);

  if (portrait) {
    portrait.style.transform =
      `translate(-50%, calc(-50% + ${p * drop}px)) scale(${1 - p * (1 - scale)})`;
  }
}

function heroFrame() {
  heroCurrent += (heroTarget - heroCurrent) * 0.14;

  if (Math.abs(heroTarget - heroCurrent) < 0.0005) {
    heroCurrent = heroTarget;
    heroRunning = false;
  }

  drawHero();

  if (heroRunning) requestAnimationFrame(heroFrame);
}

function updateHeroAnimation() {
  if (!hero || reduceMotion) return;

  // Lands between the two name halves once ~65% of the hero has scrolled by.
  const distance = Math.max(hero.offsetHeight * 0.65, 1);
  heroTarget = clamp01(window.scrollY / distance);

  if (!heroRunning) {
    heroRunning = true;
    requestAnimationFrame(heroFrame);
  }
}

function requestHeroAnimation() {
  updateHeroAnimation();
}


/* =========================================================
   GENERIC REVEALS
   ========================================================= */

const reveals =
  document.querySelectorAll(".reveal");

if (reduceMotion) {
  reveals.forEach(element => {
    element.classList.add("visible");
  });
}
else {
  const revealObserver =
    new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -8% 0px"
      }
    );

  reveals.forEach(element => {
    revealObserver.observe(element);
  });
}


/* =========================================================
   TYPEWRITER
   Natural wrapping only — no forced line breaks.
   ========================================================= */

const typewriterText =
  document.getElementById("typewriterText");

const typewriterPhrases = [
  "a UI/UX designer.",
  "a front-end developer.",
  "a visual problem solver.",
  "a professional tab hoarder.",
  "a designer + developer making complicated things feel simple."
];

let phraseIndex = 0;
let characterIndex = 0;
let deleting = false;
let typewriterStarted = false;

function runTypewriter() {
  if (!typewriterText) return;

  const phrase =
    typewriterPhrases[phraseIndex];

  if (!deleting) {
    characterIndex += 1;

    typewriterText.textContent =
      phrase.slice(0, characterIndex);

    if (characterIndex === phrase.length) {
      if (phraseIndex === typewriterPhrases.length - 1) {
        return;
      }

      deleting = true;
      setTimeout(runTypewriter, 850);
      return;
    }
  }
  else {
    characterIndex -= 1;

    typewriterText.textContent =
      phrase.slice(0, characterIndex);

    if (characterIndex === 0) {
      deleting = false;
      phraseIndex += 1;
    }
  }

  setTimeout(
    runTypewriter,
    deleting ? 30 : 54
  );
}

function startTypewriter() {
  if (typewriterStarted || !typewriterText) return;

  typewriterStarted = true;

  if (reduceMotion) {
    typewriterText.textContent =
      typewriterPhrases.at(-1);
    return;
  }

  setTimeout(runTypewriter, 350);
}

const typewriterBlock =
  document.querySelector(".typewriter-block");

if (typewriterBlock && !reduceMotion) {
  const typewriterObserver =
    new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          startTypewriter();
          typewriterObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.35
      }
    );

  typewriterObserver.observe(typewriterBlock);
}
else {
  startTypewriter();
}


/* =========================================================
   DECORATIVE CURRENT WEEK
   ========================================================= */

const weekDaysContainer =
  document.getElementById("weekDays");

const today = new Date();

const weekdayFormatter =
  new Intl.DateTimeFormat(
    "en-US",
    {
      weekday: "short"
    }
  );

function startOfWeek(date) {
  const copy = new Date(date);

  copy.setHours(12, 0, 0, 0);
  copy.setDate(copy.getDate() - copy.getDay());

  return copy;
}

function isSameDay(first, second) {
  return (
    first.getFullYear() === second.getFullYear()
    &&
    first.getMonth() === second.getMonth()
    &&
    first.getDate() === second.getDate()
  );
}

function renderCurrentWeek() {
  if (!weekDaysContainer) return;

  weekDaysContainer.innerHTML = "";

  const weekStart =
    startOfWeek(today);

  for (let index = 0; index < 7; index += 1) {
    const date =
      new Date(weekStart);

    date.setDate(
      weekStart.getDate() + index
    );

    const day =
      document.createElement("div");

    day.className = "week-day";

    if (isSameDay(date, today)) {
      day.classList.add("today");
    }

    const name =
      document.createElement("span");

    name.className = "week-day-name";
    name.textContent =
      weekdayFormatter.format(date);

    const number =
      document.createElement("span");

    number.className = "week-day-number";
    number.textContent = date.getDate();

    day.append(name, number);
    weekDaysContainer.appendChild(day);
  }
}

renderCurrentWeek();


/* =========================================================
   CALENDAR SCROLL REVEALS
   Each block appears only when it actually reaches the viewport.
   ========================================================= */

const calendarRevealItems =
  document.querySelectorAll(
    ".calendar-scroll-reveal"
  );

if (reduceMotion) {
  calendarRevealItems.forEach(element => {
    element.classList.add("is-visible");
  });
}
else {
  const calendarRevealObserver =
    new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          calendarRevealObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.18,
        rootMargin: "0px 0px -16% 0px"
      }
    );

  calendarRevealItems.forEach(element => {
    calendarRevealObserver.observe(element);
  });
}


/* =========================================================
   DARK / LIGHT CALENDAR
   ========================================================= */

const calendarThemeToggle =
  document.getElementById("calendarThemeToggle");

calendarThemeToggle?.addEventListener(
  "click",
  () => {
    if (!calendarSection) return;

    calendarSection.classList.toggle(
      "calendar-light"
    );

    const isLight =
      calendarSection.classList.contains(
        "calendar-light"
      );

    calendarThemeToggle.setAttribute(
      "aria-label",
      isLight
        ? "Switch calendar to dark mode"
        : "Switch calendar to light mode"
    );
  }
);


/* =========================================================
   MOBILE MENU
   ========================================================= */

const menuButton =
  document.querySelector(".menu-button");

const mainNav =
  document.querySelector(".main-nav");

menuButton?.addEventListener(
  "click",
  () => {
    const expanded =
      menuButton.getAttribute(
        "aria-expanded"
      ) === "true";

    menuButton.setAttribute(
      "aria-expanded",
      String(!expanded)
    );

    mainNav?.classList.toggle(
      "mobile-open"
    );
  }
);


/* =========================================================
   STACK CARD HOVER SUPPORT
   ========================================================= */

document.querySelectorAll(".stack-image")
  .forEach(card => {
    card.addEventListener(
      "mouseenter",
      () => card.classList.add("is-hovered")
    );

    card.addEventListener(
      "mouseleave",
      () => card.classList.remove("is-hovered")
    );
  });


/* =========================================================
   BULLETIN BOARD
   Edit this list to change what is pinned up.

   type:  "photo" | "note" | "word" | "stamp" | "sticker"
   src:   path to an image (leave "" to show a placeholder)
          e.g. src: "assets/images/board/flower.png"
   text:  words for notes + the big "word" card
   color: note / word card color (any CSS color)

   Desktop layout:  x, y = position (% of the board),
                    w = width (% of the board), r = tilt (deg)
   Narrow layout:   mx, my, mw, mr  (same idea, taller board)
   ========================================================= */

// Positions are in "board width" units (the board is 100 wide).
// x, y = top-left corner, w = width, r = tilt in degrees.
// `m: [x, y, w, r]` is the arrangement on narrow/phone screens;
// leave `m` out to hide that item on narrow screens.
const BOARD_ITEMS = [
  // --- left side
  { type: "pass",    src: "assets/images/boarding-pass-nyc-la.webp", alt: "Boarding pass, NYC to LA", x: 1, y: 2, w: 43, r: -4, m: [2, 8, 96, -3] },
  { type: "photo",   src: "assets/images/new york.webp", alt: "New York", x: 2, y: 18, w: 21, r: -3, m: [2, 84, 24, -3] },
  { type: "photo",   src: "assets/images/canyon.webp", alt: "Canyon", x: 16, y: 21, w: 21, r: 4, m: [49, 83, 24, 4] },
  { type: "loose",   src: "assets/images/on.gif", alt: "Bring it on", x: 16, y: 43, w: 21, r: -2, m: [3, 118, 37, -2] },
  { type: "sticker", src: "assets/images/petunia.webp", alt: "Petunia", ar: 1.1, x: 0, y: 37, w: 13.5, r: 5, m: [41, 175, 15, 5] },
  { type: "sticker", src: "assets/images/varsity-p-cropped.webp", alt: "Brown varsity P sticker", ar: 1.06, x: 3, y: 44.5, w: 20, r: -4, m: [2, 42, 20, -4] },

  // --- stamps overlapping the boarding pass
  { type: "stamp",   src: "assets/images/beach.webp", alt: "Beach at sunset", x: 35, y: 15, w: 9.5, r: 6, m: [27, 88, 20, 5] },
  { type: "stamp",   src: "assets/images/nyc.jpeg", alt: "Statue of Liberty", x: 42, y: 18, w: 9.5, r: -5, m: [75, 89, 20, -5] },

  // --- gap between the canyon polaroid and the dream catcher
  { type: "sticker", src: "assets/images/juice-cup.webp", alt: "Juice cup", ar: .55, x: 35.5, y: 29, w: 10.5, r: -8, m: [86, 134, 12, -8] },
  { type: "sticker", src: "assets/images/nyc-pizza-slice.webp", alt: "NYC pizza slice", ar: .824, x: 44, y: 28.5, w: 11, r: 8, m: [84, 160, 14, 8] },

  // --- top: sun + to-do note next to the boarding pass
  { type: "sticker", src: "assets/images/sun.webp", alt: "Sun", ar: 1, x: 42.5, y: 0.5, w: 13, r: -6, m: [78, 42, 20, -6] },
  { type: "note",    text: "to do:\nmake cool stuff", color: "#cdeccf", x: 47, y: 12.5, w: 8.5, r: -5, m: [61, 151, 18, -4] },

  // --- right side
  { type: "loose",   src: "assets/images/Scrabble-Style HUSTLE Tiles.webp", alt: "HUSTLE", shadow: true, x: 60.5, y: -2, w: 38.5, r: 0, m: [10, 62, 80, 0] },
  { type: "photo",   src: "assets/images/hike.jpeg", alt: "On a hike", x: 77, y: 17, w: 21, r: -3, m: [43, 117, 24, -3] },
  { type: "photo",   src: "assets/images/central park.jpeg", alt: "Central Park", x: 69, y: 10.5, w: 12.5, r: -4 },
  { type: "photo",   src: "assets/images/prince1.webp", alt: "Prince", x: 74, y: 37.5, w: 21, r: 3, m: [68, 119, 24, 3] },
  { type: "sticker", src: "assets/images/purple-verbena.webp", alt: "Purple verbena", ar: 1, x: 84.5, y: 7, w: 14.5, r: 8 },
  { type: "sticker", src: "assets/images/hedgehog-sticker.webp", alt: "Hedgehog", ar: 1.41, x: 64, y: 28.5, w: 19, r: -3 },
  { type: "sticker", src: "assets/images/utd.svg", alt: "UT Dallas", ar: 1, x: 87, y: 49, w: 12, r: 5, m: [81, 76, 17, 5] },

  // --- notes along the bottom
  { type: "word",    hand: true, text: "work until you don’t have to introduce yourself.", color: "#f6e6a8", ar: 1, x: 38, y: 47.5, w: 15, r: -2, m: [4, 151, 34, -2] },
  { type: "note",    text: "call mom back!!!", color: "#ffc99a", x: 52.5, y: 52, w: 10, r: 3, m: [40, 152, 19, 3] },

  // --- dream catcher sits above everything else
  { type: "sticker", src: "assets/images/bagel-sandwich.webp", alt: "Bagel sandwich", ar: 1.129, x: 44.5, y: 41, w: 9.5, r: -6 },
  { type: "sticker", src: "assets/images/wesleyan-sticker-cropped.png", alt: "Wesleyan University", ar: 1.615, x: 61, y: 53, w: 12, r: -9, m: [60, 174, 22, -4] },
  { type: "dream",   src: "assets/images/dream.webp", alt: "Dream catcher", x: 47, y: 0.5, w: 28, r: 0, m: [32, 0, 36, 0] }
];

(function renderBoard() {
  const board = document.getElementById("pinBoard");
  if (!board) return;

  const surface = document.createElement("div");
  surface.className = "pin-surface";
  board.appendChild(surface);

  BOARD_ITEMS.forEach((item, index) => {
    const el = document.createElement("div");
    el.className = `pin-item pin-${item.type}`;
    // desktop board is 100 x 62.5 units, so y converts to % of height
    el.style.setProperty("--x", item.x);
    el.style.setProperty("--y", item.y * 1.6);
    el.style.setProperty("--w", item.w);
    el.style.setProperty("--r", `${item.r}deg`);

    if (item.m) {
      const [mx, my, mw, mr] = item.m;
      el.style.setProperty("--mx", mx);
      el.style.setProperty("--my", my);
      el.style.setProperty("--mw", mw);
      el.style.setProperty("--mr", `${mr}deg`);
    } else {
      el.classList.add("is-hidden-narrow");
      el.style.setProperty("--mx", 0);
      el.style.setProperty("--my", 0);
      el.style.setProperty("--mw", item.w);
      el.style.setProperty("--mr", "0deg");
    }
    el.style.setProperty("--z", index + 1);
    if (item.ar) el.style.setProperty("--ar", item.ar);
    if (item.hand) el.classList.add("pin-hand");
    if (item.slot) el.classList.add("pin-slot");
    if (item.color) el.style.setProperty("--paper", item.color);

    if (item.type === "note" || item.type === "word") {
      const text = document.createElement("p");
      text.textContent = item.text || "";
      el.appendChild(text);
    } else if (item.src && !item.slot) {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.alt || "";
      img.draggable = false;
      el.appendChild(img);
    } else {
      const span = document.createElement("span");
      span.textContent = item.label || "image";
      el.appendChild(span);
    }

    surface.appendChild(el);
  });
})();


/* =========================================================
   INTRO VIDEO (calendar)
   ========================================================= */

(function initIntroVideo() {
  const card = document.querySelector(".calendar-video");
  if (!card) return;

  const video = card.querySelector("video");
  const button = card.querySelector(".video-play");
  const src = card.dataset.src;

  if (card.dataset.poster) video.poster = card.dataset.poster;
  if (!src) return;                       // placeholder until a video is set

  video.src = src;
  card.classList.add("has-video");

  button.addEventListener("click", () => {
    if (video.paused) {
      video.muted = false;
      video.play();
      card.classList.add("is-playing");
      button.setAttribute("aria-label", "Pause intro video");
    } else {
      video.pause();
      card.classList.remove("is-playing");
      button.setAttribute("aria-label", "Play intro video");
    }
  });
})();


/* =========================================================
   PAGE EVENTS
   ========================================================= */

drawHero();
updateHeroAnimation();

window.addEventListener("scroll", requestHeroAnimation, { passive: true });

window.addEventListener("resize", () => {
  updateHeroAnimation();
  drawHero();
});

window.addEventListener("load", () => {
  updateHeroAnimation();
  drawHero();
});
