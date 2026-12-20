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
const heroFoot = document.querySelector(".hero-foot");
const heroIntro = document.querySelector(".hero-intro");
const heroCta = document.querySelector(".hero-cta");

let heroTarget = 0;   // where scroll says we should be (0..1)
let heroCurrent = 0;  // eased value actually drawn
let heroRunning = false;

const clamp01 = value => Math.min(1, Math.max(0, value));
const smooth = t => t * t * (3 - 2 * t);

/* Layout-only measurements (unaffected by our own transforms).
   On scroll the illustration drops into the footer row, centred in the space
   between the intro text and "See my work", and shrinks to fit that space
   while staying inside the hero. */
function measureHero() {
  const still = { dx: 0, drop: 0, scale: 1 };
  if (!heroFoot || !heroIntro || !heroCta) return still;

  const heroRect = hero.getBoundingClientRect();
  const stageRect = heroStage.getBoundingClientRect();
  const footRect = heroFoot.getBoundingClientRect();
  const introRect = heroIntro.getBoundingClientRect();
  const ctaRect = heroCta.getBoundingClientRect();

  // portrait's un-scaled rendered size (offsetWidth ignores transforms)
  const baseWidth = portrait.offsetWidth || 1;
  const baseHeight = portrait.offsetHeight || baseWidth;

  const gap = ctaRect.left - introRect.right;

  // phones (text and link stacked below the illustration) and narrow gaps:
  // the illustration stays in its own area and only settles a little smaller
  if (gap < 220) return { dx: 0, drop: 0, scale: 0.82 };

  const wanted = Math.min(gap * 0.9, footRect.height * 4.6);
  const scale = Math.min(1, Math.max(0.2, wanted / baseWidth));

  const stageCenterX = stageRect.left + stageRect.width / 2;
  const stageCenterY = stageRect.top + stageRect.height / 2;
  const gapCenterX = (introRect.right + ctaRect.left) / 2;

  // bottom edge sits just inside the bottom of the hero
  const landedCenterY = heroRect.bottom - 10 - (baseHeight * scale) / 2;

  return {
    dx: gapCenterX - stageCenterX,
    drop: landedCenterY - stageCenterY,
    scale
  };
}

function drawHero() {
  const { dx, drop, scale } = measureHero();
  const p = smooth(heroCurrent);

  const drift = Math.min(window.innerWidth * 0.03, 44);

  root.style.setProperty("--hero-left", `${-p * drift}px`);
  root.style.setProperty("--hero-right", `${p * drift}px`);

  portrait.style.transform =
    `translate(calc(-50% + ${p * dx}px), calc(-50% + ${p * drop}px)) scale(${1 - p * (1 - scale)})`;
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
  if (!hero || !portrait || reduceMotion) return;

  // Lands between the intro text and the link once ~65% of the hero has scrolled by.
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
   CALENDAR: let the work block grow
   The project cards can make the 8 AM–12 PM block taller than four hours.
   Measure how much taller and hand it to CSS as --ws: the 8–11 AM rows
   stretch by that much and everything after 12 PM moves down with them.
   ========================================================= */

(function fitWorkBlock() {
  const dayCalendar = document.querySelector(".day-calendar");
  const workBlock = dayCalendar?.querySelector(".work-event");
  const hourRow = dayCalendar?.querySelector(".time-row:not(.time-row-work)");
  if (!workBlock || !hourRow) return;

  const span = parseFloat(workBlock.style.getPropertyValue("--span")) || 4;

  function fit() {
    const hour = hourRow.offsetHeight;
    workBlock.style.minHeight = "0px";
    const natural = workBlock.offsetHeight;   // height the content actually needs
    workBlock.style.minHeight = "";

    const extra = Math.max(0, Math.ceil(natural - (span * hour - 14)));
    dayCalendar.style.setProperty("--ws", `${extra}px`);
  }

  fit();
  window.addEventListener("resize", fit);
  window.addEventListener("load", fit);
  document.fonts?.ready.then(fit);
  if ("ResizeObserver" in window) {
    new ResizeObserver(fit).observe(workBlock.querySelector(".work-projects") || workBlock);
  }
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
