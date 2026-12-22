/* =====================================================
   CHANGE THESE: everything personal is in this block
   ===================================================== */

const FRIEND_NAME = "bestie";
const YOUR_NAME = "Your very sorry best friend";

// One flower grows for each line (7 looks best).
const BETTER_WORDS = [
  "Sorry. With no “but” after it.",
  "You had every right to be gussa.",
  "You didn’t deserve those words.",
  "I should have thought before I spoke.",
  "My phone is too quiet without you.",
  "You matter more than winning any argument.",
  "You’re still my favourite person to talk to.",
];

const LETTER = [
  `Dear ${FRIEND_NAME},`,
  "I said some words I shouldn’t have. They hurt you, and that is on me, not on you for feeling it.",
  "It’s okay if you are still angry. You can scold me. You can take your time. I will wait for you.",
  "Our friendship is much bigger than this one fight, and I don’t want to lose you.",
  "Sorry meri jaan 🥺 Maaf kar do na, pleaseee. Tumhare bina mera dimaag kaam nahi karta. Waise pehle bhi kam hi karta tha. 🙈💜",
  YOUR_NAME,
];

/* ===================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";
const $ = (id) => document.getElementById(id);
const scene = $("scene");
const garden = $("garden");
const letter = $("letter");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((done) => setTimeout(done, calm ? 0 : ms));

const GROUND = 450;

// On tall phones there is spare sky above the garden, so the flowers grow longer to fill it
const box = garden.getBoundingClientRect();
const roomAbove = (scene.clientHeight * 0.66) / (box.height / 440) - 440;
const EXTRA = Math.round(Math.max(0, Math.min(150, roomAbove)));
const TIE = { x: 210, y: 322 - EXTRA * 0.6, fromBase: 108 + EXTRA * 0.35 };
const PETALS = ["var(--petal-1)", "var(--petal-2)", "var(--petal-3)"];

function svg(tag, attrs = {}, parent) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  if (parent) parent.append(el);
  return el;
}

/* ---------- Copy and buttons ---------- */

function say(headline, subline, buttons = []) {
  $("headline").textContent = headline;
  $("subline").textContent = subline;
  $("actions").replaceChildren(...buttons);
  if (!calm) {
    $("headline").animate(
      [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
      { duration: 350, easing: "ease-out" }
    );
  }
}

function button(label, onClick, quiet = false) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = quiet ? "button button-quiet" : "button";
  el.textContent = label;
  if (!quiet) {
    // A pointing hand that nudges towards the words, so it's clear this can be tapped
    const hand = document.createElement("span");
    hand.className = "hand";
    hand.setAttribute("aria-hidden", "true");
    hand.textContent = "👉";
    el.prepend(hand);
  }
  el.addEventListener("click", onClick);
  return el;
}

/* ---------- Drawing ---------- */

function drawFieldRows() {
  for (let i = -9; i <= 9; i++) {
    const end = 720 + i * 150;
    svg("path", {
      d: `M${720 + i * 46} 130 Q ${720 + i * 80} 260 ${end} 440`,
      "stroke-width": 9,
      "stroke-dasharray": "2 13",
    }, $("rows"));
  }
}

// Loopy scribbles that look like words, but can't be read
const scribblePoints = [];
function drawScribbles() {
  const words = [
    [98, 134, 78], [196, 134, 48], [264, 134, 60],
    [98, 173, 46], [164, 173, 104], [288, 173, 34],
    [98, 212, 90], [208, 212, 56],
  ];
  for (const [x, y, width] of words) {
    const points = [];
    for (let t = 0; t <= width; t += 1.5) {
      const swing = 8 + 3 * Math.sin(t * 0.21 + x);
      points.push([x + t + 5 * Math.cos(t * 0.62), y + swing * Math.sin(t * 0.62)]);
    }
    svg("polyline", { points: points.map((p) => p.map((n) => n.toFixed(1)).join()).join(" ") }, $("scribbles"));
    scribblePoints.push(...points.filter((_, i) => i % 6 === 0).map(([px, py]) => [px, py - EXTRA * 0.7]));
  }
}

const stems = [];
function drawStems() {
  const count = BETTER_WORDS.length;
  const gap = 396 / count;

  BETTER_WORDS.forEach((line, i) => {
    const height = 268 + EXTRA + ((i * 47) % 80);
    const x = 12 + gap * (i + 0.5);
    const lean = (((i * 5) % 7) - 3) * 0.6;

    const stem = svg("g", {
      class: "stem", role: "button", tabindex: "-1",
      "aria-label": `Flower ${i + 1} of ${count}`,
    }, $("stems"));
    stem.style.transform = `translate(${x}px, ${GROUND}px) rotate(${lean}deg)`;

    const sway = svg("g", { class: "stem-sway" }, stem);
    sway.style.animationDelay = `${-i * 0.9}s`;
    const grow = svg("g", { class: "stem-grow" }, sway);
    grow.style.transitionDelay = `${i * 90}ms`;

    svg("path", { class: "stalk", d: `M0 0 Q ${i % 2 ? 5 : -5} ${-height / 2} 0 ${-height}` }, grow);
    const leaves = svg("g", { transform: `scale(${i % 2 ? -1 : 1} ${(0.8 + ((i * 3) % 5) * 0.13 + EXTRA / 400).toFixed(2)})` }, grow);
    svg("path", { class: "leaf", d: "M0 -26 C -8 -58 -24 -80 -27 -106 C -12 -90 0 -64 0 -26Z" }, leaves);
    svg("path", { class: "leaf", d: "M0 -48 C 7 -74 19 -96 23 -124 C 9 -106 -1 -82 0 -48Z" }, leaves);

    const whorls = 11;
    for (let w = 0; w < whorls; w++) {
      const up = w / (whorls - 1);
      const size = 1.35 - up * 0.65;
      const y = -height + 148 - up * 150 - (w === 0 ? -9 : 0);
      [-78, 78, -42, 42, 0].forEach((angle, p) => {
        const spot = svg("g", { transform: `translate(0 ${y.toFixed(1)}) rotate(${angle}) scale(${size.toFixed(2)})` }, grow);
        const petal = svg("ellipse", { class: "petal", cx: 0, cy: -7.5, rx: 4.2, ry: 8 }, spot);
        petal.style.setProperty("--c", PETALS[(w + p + i) % PETALS.length]);
        petal.style.transitionDelay = `${w * 45}ms`;
      });
    }

    svg("rect", { class: "hit", x: -gap / 2 + 2, y: -height - 22, width: gap - 4, height: height + 22, rx: 14 }, grow);

    stem.addEventListener("click", () => bloom(i));
    stem.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        bloom(i);
      }
    });
    stems.push({ el: stem, x, line, bloomed: false });
  });
}

/* ---------- 1. Take the words back ---------- */

async function takeBack() {
  scene.dataset.stage = "field";
  scene.classList.add("taken-back");
  say("I’m taking them back.", "And planting something better.");
  $("headline").focus({ preventScroll: true });

  if (!calm) {
    const falls = scribblePoints.map(([x, y], i) => {
      const seed = svg("circle", { class: "seed", r: 3 }, $("seeds"));
      const target = stems[i % stems.length].x;
      return seed.animate(
        [
          { transform: `translate(${x}px, ${y}px)` },
          { transform: `translate(${x + (target - x) * 0.3}px, ${y - 18}px)`, offset: 0.25, easing: "ease-in" },
          { transform: `translate(${target}px, ${GROUND}px)` },
        ],
        { duration: 1100, delay: (i * 37) % 500, fill: "both" }
      ).finished;
    });
    await Promise.all(falls);
    $("seeds").replaceChildren();
  }

  scene.classList.add("grown");
  await wait(1100);
  stems.forEach(({ el }) => el.setAttribute("tabindex", "0"));
  // Someone may already have touched a flower while they were growing
  if (!stems.some((s) => s.bloomed)) say("Now touch each flower 👇", "They’re the words I should have said.");
}

/* ---------- 2. Each flower says something better ---------- */

function bloom(i) {
  if (scene.dataset.stage !== "field" || !scene.classList.contains("grown")) return;
  const stem = stems[i];
  stem.bloomed = true;
  stem.el.classList.add("bloomed");
  stem.el.setAttribute("aria-label", stem.line);

  const left = stems.filter((s) => !s.bloomed).length;
  document.documentElement.style.setProperty("--mood", 1 - left / stems.length);

  if (left) {
    say(stem.line, left === 1 ? "1 more flower" : `${left} more flowers`);
  } else {
    say(stem.line, "That’s all of them.", [button("Tie them together", tie)]);
  }
}

/* ---------- 3. The flowers become a bouquet ---------- */

function tie() {
  scene.dataset.stage = "bouquet";
  scene.classList.add("tied");
  const middle = (stems.length - 1) / 2;
  stems.forEach(({ el }, i) => {
    const angle = middle ? ((i - middle) / middle) * 29 : 0;
    const rad = (angle * Math.PI) / 180;
    const x = TIE.x - TIE.fromBase * Math.sin(rad);
    const y = TIE.y + TIE.fromBase * Math.cos(rad);
    el.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg)`;
    el.setAttribute("tabindex", "-1");
  });
  showBouquet();
}

function showBouquet() {
  say(`These are for you, ${FRIEND_NAME}.`, "There’s a letter with them.", [button("Read the letter 💌", openLetter)]);
  $("headline").focus({ preventScroll: true });
}

/* ---------- 4. The letter ---------- */

function openLetter() {
  letter.showModal();
  letter.scrollTop = 0;
}

/* ---------- 5. Their answer, whatever it is ---------- */

function forgiven() {
  letter.close();
  scene.dataset.stage = "end";
  say("Sorry meri jaan, love you! 🥺💜", "Uff, ab jaake saans aayi 😮‍💨 Ek kissi meri taraf se 😘 aur ab no more bad words. Pakka promise! 🤞", [
    button("See it again 🔁", () => location.reload(), true),
  ]);
  $("headline").focus({ preventScroll: true });
  petalShower();
}

function notYet() {
  letter.close();
  scene.dataset.stage = "end";
  say("Sorry na, meri jaan 🥺", "Koi baat nahi, take your time. Main yahin hoon, thoda pareshan 😭 but full of love 💜", [
    button("Okay, I forgive you", forgiven),
    button("Read the letter again 💌", openLetter, true),
  ]);
  $("headline").focus({ preventScroll: true });
}

function petalShower() {
  if (calm) return;
  for (let i = 0; i < 70; i++) {
    const petal = document.createElement("i");
    petal.className = "falling";
    petal.style.left = `${Math.random() * 100}%`;
    if (i % 5 === 0) {
      petal.classList.add("falling-emoji");
      petal.textContent = ["💜", "🥺", "🤗", "😘"][(i / 5) % 4];
    } else {
      petal.style.background = PETALS[i % PETALS.length];
    }
    scene.append(petal);
    const drift = (Math.random() - 0.5) * 220;
    const spin = (Math.random() - 0.5) * (i % 5 === 0 ? 90 : 900);
    petal.animate(
      [
        { transform: "translate(0, -30px) rotate(0deg)" },
        { transform: `translate(${drift}px, ${innerHeight + 60}px) rotate(${spin}deg)` },
      ],
      { duration: 3200 + Math.random() * 2800, delay: Math.random() * 1600, easing: "cubic-bezier(.3,.1,.7,1)", fill: "both" }
    ).finished.then(() => petal.remove(), () => petal.remove());
  }
}

/* ---------- Start ---------- */

LETTER.forEach((text) => {
  const p = document.createElement("p");
  p.textContent = text;
  $("letterBody").append(p);
});
$("forgive").addEventListener("click", forgiven);
$("notYet").addEventListener("click", notYet);

$("bubble").setAttribute("transform", `translate(0 ${-EXTRA * 0.7})`);
$("ribbonTie").setAttribute("transform", `translate(${TIE.x} ${TIE.y})`);
$("ribbon").style.transformOrigin = `${TIE.x}px ${TIE.y}px`;

drawFieldRows();
drawScribbles();
drawStems();
say("I said some words I shouldn’t have.", "I know they hurt you. I wish I’d never said them.", [
  button("Take those words back", takeBack),
]);
