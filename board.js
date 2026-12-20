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
