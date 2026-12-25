// HELLO 2027 — countdown, cosmic interactions, personalized experience, and sharing
// Midnight in India: 01 Jan 2027, 00:00:00 IST = 31 Dec 2026, 18:30:00 UTC.
const NEW_YEAR_IST = Date.UTC(2026, 11, 31, 18, 30, 0);

const BOX_META = {
  fortune: { label: "Fortune", glyph: "✧", headline: "A fortune for you,", context: "Carry this glimpse into your new beginning." },
  motivation: { label: "Motivation", glyph: "↗", headline: "A spark for you,", context: "Let this be the spark that starts your year." },
  surprise: { label: "Surprise", glyph: "✺", headline: "A surprise for you,", context: "The universe has a playful side." },
  challenge: { label: "Challenge", glyph: "◎", headline: "A challenge for you,", context: "A small mission, a new universe." },
  wishes: { label: "Special Wishes", glyph: "☾", headline: "A wish for you,", context: "A wish sent across the stars for you." }
};

const LOCAL_SURPRISES = {
  fortune: [
    "2027 will hand you a door you didn’t see coming — and this time, you’ll already know you’re ready to walk through it.",
    "A conversation you almost didn’t have will quietly change the shape of your year.",
    "Something you started without expecting much will become one of your favorite stories of 2027."
  ],
  motivation: [
    "You don’t need to see the whole galaxy to take one brave step tonight. Start there.",
    "Progress in 2027 doesn’t have to be loud. One honest step each day is a universe of change.",
    "The version of you entering this year is stronger than the one who doubted it. Trust that."
  ],
  surprise: [
    "Cosmic fact: the light from some stars visiting your sky tonight began its journey before you were born. You are standing in old starlight.",
    "Your 2027 surprise: a tiny, improbable joy is heading your way this week. Watch for the small things.",
    "You just unlocked a secret: the best surprises usually arrive disguised as ordinary Tuesdays."
  ],
  challenge: [
    "Your mission: on the first quiet day of 2027, write down three things you want to carry with you — and one thing you’re ready to leave behind.",
    "Your mission: do one small thing this week that future-you will thank you for. Five minutes counts.",
    "Your mission: send a message to someone who made last year lighter. You don’t need a reason."
  ],
  wishes: [
    "May 2027 give you softer mornings, braver afternoons, and nights full of quiet wonder.",
    "I wish you a year where the things that matter most finally get your time and your heart.",
    "May every wish you’ve tucked away quietly find its way into the light this year."
  ]
};

const screens = {
  countdown: document.getElementById("countdownScreen"),
  final: document.getElementById("finalScreen"),
  shift: document.getElementById("yearShiftScreen"),
  celebration: document.getElementById("celebrationScreen"),
  personal: document.getElementById("personalScreen"),
  journey: document.getElementById("journey"),
  surprise: document.getElementById("surpriseScreen")
};

const $ = (id) => document.getElementById(id);
let currentScreen = "";
let finalSequenceStarted = false;
let yearShiftStarted = false;
let celebrationStarted = false;
let countdownFinished = false;
let bypassCountdown = false;
let pendingName = "";

const state = {
  name: "Friend",
  greeting: "",
  greetingShared: false,
  boxType: "fortune",
  surprise: "",
  surpriseContext: "",
  surpriseShared: false,
  shareUrl: "",
  shareText: ""
};

function showScreen(name) {
  closeShareModal();
  Object.entries(screens).forEach(([key, element]) => {
    element.classList.toggle("active", key === name);
  });
  currentScreen = name;
}

function pad(value, length = 2) {
  return String(value).padStart(length, "0");
}

function setSlidingNumber(id, value) {
  const element = $(id);
  const next = String(value);
  if (element.textContent === next) return;
  element.textContent = next;
  element.classList.remove("slide-change");
  // Reflow allows the animation to replay on each changed value.
  void element.offsetWidth;
  element.classList.add("slide-change");
}

let lastCountdownSecond = null;

function updateCountdown() {
  const remaining = NEW_YEAR_IST - Date.now();

  if (remaining <= 0) {
    countdownFinished = true;
    if (!yearShiftStarted) startYearShift();
    return;
  }

  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  setSlidingNumber("days", pad(days, 3));
  setSlidingNumber("hours", pad(hours));
  setSlidingNumber("minutes", pad(minutes));
  setSlidingNumber("seconds", pad(seconds));

  if (lastCountdownSecond !== totalSeconds) {
    if (lastCountdownSecond !== null && !finalSequenceStarted) HELLO_AUDIO.play("tick", { gain: 0.65 });
    lastCountdownSecond = totalSeconds;
  }

  if (remaining <= 3000) {
    startFinalSequence(seconds);
  }
}

function startFinalSequence(secondsLeft, endTime = NEW_YEAR_IST) {
  if (finalSequenceStarted) return;
  finalSequenceStarted = true;
  showScreen("final");

  let lastShown = null;
  const tick = () => {
    const left = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    if (left > 0 && left !== lastShown) {
      $("finalNumber").textContent = left;
      $("finalNumber").animate(
        [{ transform: "scale(.72)", opacity: .35 }, { transform: "scale(1)", opacity: 1 }],
        { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" }
      );
      HELLO_AUDIO.play("final-tick", { rate: 1 + (3 - Math.min(3, left)) * 0.08 });
      lastShown = left;
    }
    if (Date.now() >= endTime) {
      startYearShift();
    } else {
      requestAnimationFrame(tick);
    }
  };
  tick();
}

function burstFromCenter(count = 140) {
  const colors = ["#ffffff", "#d8b5ff", "#91cfff", "#ffb5e8", "#7ff0e4", "#fff0b8"];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 8.5;
    fireworks.push({
      x: width * .5,
      y: height * .5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 2.6 + 1
    });
  }
  animateFireworks();
}

function startYearShift() {
  if (yearShiftStarted) return;
  yearShiftStarted = true;
  countdownFinished = true;
  showScreen("shift");
  HELLO_AUDIO.play("year-shift");
  HELLO_AUDIO.duckMusic(true);
  burstFromCenter(150);
  setTimeout(() => burstFromCenter(70), 480);
  launchFireworks();
  setTimeout(() => {
    HELLO_AUDIO.duckMusic(false);
    HELLO_AUDIO.setMusicMode("post");
    HELLO_AUDIO.play("celebration");
  }, 2300);
  setTimeout(transitionToNameEntry, 2300);
}

function transitionToNameEntry() {
  screens.shift.classList.add("page-exit");
  setTimeout(() => {
    screens.shift.classList.remove("page-exit");
    if (pendingName) {
      const name = pendingName;
      pendingName = "";
      requestGreeting(name);
    } else {
      startPersonalExperience();
    }
  }, 420);
}

function startCelebration() {
  if (celebrationStarted) return;
  celebrationStarted = true;
  HELLO_AUDIO.setMusicMode("post");
  showScreen("celebration");
  launchFireworks();
}

function startPersonalExperience() {
  HELLO_AUDIO.setMusicMode("post");
  showScreen("personal");
}

function showJourney(page = "wish", animate = false) {
  // The two-page journey is strictly gated until the countdown has ended.
  if (!countdownFinished && !bypassCountdown) return;
  HELLO_AUDIO.setMusicMode("post");
  $("wishName").textContent = state.name || "Friend";
  $("boxesName").textContent = state.name || "Friend";

  const journey = screens.journey;
  const alreadyActive = journey.classList.contains("active");
  showScreen("journey");

  if (animate) {
    journey.classList.remove("page-settled");
    journey.classList.add("page-enter");
    setTimeout(() => {
      journey.classList.remove("page-enter");
      journey.classList.add("page-settled");
    }, 820);
  }

  const target = page === "boxes" ? $("boxesPage") : $("wishPage");
  journey.scrollTo({ top: target.offsetTop, behavior: alreadyActive ? "smooth" : "auto" });
}

// Lightweight canvas galaxy: stars drift subtly and react to pointer movement.
const canvas = $("universe");
const ctx = canvas.getContext("2d");
let width = 0, height = 0, stars = [], pointer = { x: -1000, y: -1000 };

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = Math.min(220, Math.floor((width * height) / 5500));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.35 + .25,
    alpha: Math.random() * .65 + .2,
    speed: Math.random() * .22 + .04,
    phase: Math.random() * Math.PI * 2
  }));
}
window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
});
window.addEventListener("pointerleave", () => {
  pointer.x = -1000;
  pointer.y = -1000;
});

function drawGalaxy(time = 0) {
  ctx.clearRect(0, 0, width, height);
  const glow = ctx.createRadialGradient(width * .5, height * .48, 0, width * .5, height * .48, Math.max(width, height) * .72);
  glow.addColorStop(0, "rgba(56, 31, 105, .22)");
  glow.addColorStop(.55, "rgba(22, 22, 65, .12)");
  glow.addColorStop(1, "rgba(5, 4, 18, .05)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  for (const star of stars) {
    star.y -= star.speed * .12;
    if (star.y < -3) { star.y = height + 3; star.x = Math.random() * width; }
    const twinkle = .65 + Math.sin(time * .0015 + star.phase) * .3;
    const dx = pointer.x - star.x, dy = pointer.y - star.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const influence = Math.max(0, 1 - distance / 170);
    const x = star.x - dx * influence * .055;
    const y = star.y - dy * influence * .055;
    ctx.beginPath();
    ctx.arc(x, y, star.radius + influence * 1.1, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(218, 205, 255, ${Math.min(1, star.alpha * twinkle + influence * .35)})`;
    ctx.fill();
    if (influence > .65) {
      ctx.beginPath();
      ctx.moveTo(x - 5, y);
      ctx.lineTo(x + 5, y);
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x, y + 5);
      ctx.strokeStyle = `rgba(170, 145, 255, ${(influence - .65) * .8})`;
      ctx.lineWidth = .7;
      ctx.stroke();
    }
  }
  requestAnimationFrame(drawGalaxy);
}

// Celebration fireworks are decorative particle bursts, not external assets.
let fireworks = [];
let lastPopAt = 0;
function launchFireworks() {
  const colors = ["#d8b5ff", "#91cfff", "#ffb5e8", "#fff0b8", "#a9a0ff"];
  function burst() {
    if ((currentScreen === "shift" || currentScreen === "celebration") && Date.now() - lastPopAt > 420) {
      lastPopAt = Date.now();
      HELLO_AUDIO.play("firework-pop", { gain: 0.45 + Math.random() * 0.45, rate: 0.88 + Math.random() * 0.24 });
    }
    const x = Math.random() * width;
    const y = height * (.15 + Math.random() * .48);
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 65; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 4.2;
      fireworks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color, size: Math.random() * 2 + .8 });
    }
  }
  const interval = setInterval(burst, 520);
  setTimeout(() => clearInterval(interval), 12000);
  animateFireworks();
}
let fireworkFrameActive = false;
function animateFireworks() {
  if (fireworkFrameActive) return;
  fireworkFrameActive = true;
  const frame = () => {
    if (!fireworks.length) { fireworkFrameActive = false; return; }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const p = fireworks[i];
      p.x += p.vx; p.y += p.vy; p.vy += .035; p.vx *= .992; p.life -= .012;
      if (p.life <= 0) { fireworks.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Small cosmic ripple and spark burst wherever the visitor clicks/taps.
document.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  const ripple = document.createElement("span");
  ripple.className = "click-ripple";
  ripple.style.left = `${event.clientX}px`;
  ripple.style.top = `${event.clientY}px`;
  document.body.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });

  for (let i = 0; i < 7; i++) {
    const spark = document.createElement("span");
    const angle = (Math.PI * 2 * i) / 7 + Math.random() * .25;
    const distance = 18 + Math.random() * 28;
    spark.className = "click-spark";
    spark.style.left = `${event.clientX}px`;
    spark.style.top = `${event.clientY}px`;
    spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    spark.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    document.body.appendChild(spark);
    spark.addEventListener("animationend", () => spark.remove(), { once: true });
  }
});

// =========================================================
// Personalized wish, PNG gift boxes, surprise, sharing
// =========================================================

function setLoading(element, message) {
  element.classList.remove("revealed");
  element.classList.add("loading");
  element.textContent = "";
  const line = document.createElement("p");
  line.className = "loading-line";
  line.textContent = message;
  element.appendChild(line);
}

function setMessage(element, text, animate = true) {
  element.classList.remove("loading", "revealed");
  element.textContent = "";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  element.appendChild(paragraph);
  if (animate) {
    void element.offsetWidth;
    element.classList.add("revealed");
  }
}

function localGreeting(name) {
  const openings = [
    `The stars shifted quietly tonight, ${name}, just to make room for your 2027.`,
    `${name}, a new universe opens tonight — and it was waiting for you all along.`,
    `Somewhere beyond the nebulae, ${name}, a brand-new chapter has your name on it.`,
    `Welcome to 2027, ${name}. The sky is wide, and every possibility is still unwritten.`
  ];
  const closings = [
    "May this year bring you courage, wonder, and moments that feel like magic.",
    "Go gently, dream boldly, and let the light find you wherever you go.",
    "Here’s to quiet joys, brave beginnings, and skies you have yet to cross.",
    "Let this be the year you step into the version of you you’ve been becoming."
  ];
  return `${openings[Math.floor(Math.random() * openings.length)]} ${closings[Math.floor(Math.random() * closings.length)]}`;
}

function localSurprise(name, type) {
  const pool = LOCAL_SURPRISES[type] || LOCAL_SURPRISES.fortune;
  return pool[Math.floor(Math.random() * pool.length)];
}

async function postJSON(endpoint, payload, fallback) {
  // Local file:// previews have no serverless API, so use curated fallback content.
  if (window.location.protocol === "file:") return fallback;
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("API error");
    const data = await response.json();
    return typeof data.text === "string" && data.text.trim() ? data.text.trim().slice(0, 520) : fallback;
  } catch {
    return fallback;
  }
}

function applySharedWishUI(isShared) {
  state.greetingShared = isShared;
  $("wishSharedNote").hidden = !isShared;
  $("wishSharedName").textContent = state.name;
  $("makeOwnWishButton").hidden = !isShared;
}

async function requestGreeting(rawName) {
  const name = (rawName || "Friend").trim().slice(0, 32) || "Friend";
  state.name = name;
  state.greeting = "";
  applySharedWishUI(false);
  $("wishName").textContent = name;
  $("boxesName").textContent = name;
  $("shareWishButton").disabled = true;
  $("downloadWishButton").disabled = true;
  setLoading($("wishText"), "The universe is writing your 2027 wish…");
  showJourney("wish", true);

  state.greeting = await postJSON("/api/greeting", { name }, localGreeting(name));
  if (state.name !== name) return; // visitor started over while generating
  HELLO_AUDIO.play("reveal-chime", { gain: 0.65 });
  setMessage($("wishText"), state.greeting);
  $("shareWishButton").disabled = false;
  $("downloadWishButton").disabled = false;
}

function showSharedGreeting(payload) {
  state.name = payload.name;
  state.greeting = payload.text;
  $("wishName").textContent = state.name;
  $("boxesName").textContent = state.name;
  applySharedWishUI(true);
  setMessage($("wishText"), state.greeting, false);
  $("shareWishButton").disabled = false;
  $("downloadWishButton").disabled = false;
  showJourney("wish");
}

async function requestSurprise(type, animateReveal = true) {
  const boxType = BOX_META[type] ? type : "fortune";
  const meta = BOX_META[boxType];
  state.boxType = boxType;
  state.surprise = "";
  state.surpriseContext = meta.context;
  state.surpriseShared = false;
  $("surpriseSharedNote").hidden = true;
  $("makeOwnSurpriseButton").hidden = true;

  const card = $("surpriseCard");
  card.className = `surprise-card glass-card accent-${boxType}`;
  if (animateReveal) {
    void card.offsetWidth;
    card.classList.add("burst");
  }
  $("badgeGlyph").textContent = meta.glyph;
  $("badgeName").textContent = meta.label.toUpperCase();
  const title = $("surpriseTitle");
  title.textContent = "";
  title.appendChild(document.createTextNode(`${meta.headline} `));
  const nameSpan = document.createElement("span");
  nameSpan.textContent = state.name;
  title.appendChild(nameSpan);
  title.appendChild(document.createTextNode("."));
  $("surpriseContext").textContent = meta.context;
  $("anotherSameButton").textContent = `Get another ${meta.label} surprise`;
  $("shareSurpriseButton").disabled = true;
  $("downloadSurpriseButton").disabled = true;
  setLoading($("surpriseReveal"), "The universe is revealing your surprise…");
  showScreen("surprise");

  const nonce = `${Date.now()}-${Math.random()}`;
  state.surprise = await postJSON(
    "/api/surprise",
    { name: state.name, type: boxType, nonce },
    localSurprise(state.name, boxType)
  );
  HELLO_AUDIO.play("reveal-chime");
  setMessage($("surpriseReveal"), state.surprise);
  $("shareSurpriseButton").disabled = false;
  $("downloadSurpriseButton").disabled = false;
}

function showSharedSurprise(payload) {
  const boxType = BOX_META[payload.type] ? payload.type : "fortune";
  const meta = BOX_META[boxType];
  state.name = payload.name;
  state.boxType = boxType;
  state.surprise = payload.text;
  state.surpriseContext = typeof payload.context === "string" && payload.context.trim()
    ? payload.context.trim().slice(0, 120)
    : meta.context;
  state.surpriseShared = true;

  $("surpriseCard").className = `surprise-card glass-card accent-${boxType}`;
  $("badgeGlyph").textContent = meta.glyph;
  $("badgeName").textContent = meta.label.toUpperCase();
  const title = $("surpriseTitle");
  title.textContent = "";
  title.appendChild(document.createTextNode(`${meta.headline} `));
  const nameSpan = document.createElement("span");
  nameSpan.textContent = state.name;
  title.appendChild(nameSpan);
  title.appendChild(document.createTextNode("."));
  $("surpriseContext").textContent = state.surpriseContext;
  $("anotherSameButton").textContent = `Get another ${meta.label} surprise`;
  $("surpriseSharedNote").hidden = false;
  $("makeOwnSurpriseButton").hidden = false;
  $("shareSurpriseButton").disabled = false;
  $("downloadSurpriseButton").disabled = false;
  setMessage($("surpriseReveal"), state.surprise, false);
  HELLO_AUDIO.setMusicMode("post");
  showScreen("surprise");
}

// =========================================================
// PNG downloads: gift images and personalized keepsake cards
// =========================================================

function triggerDownload(href, filename) {
  HELLO_AUDIO.play("download");
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function downloadGiftImage(type) {
  const boxType = BOX_META[type] ? type : "fortune";
  triggerDownload(`assets/images/gift-${boxType}.png`, `HELLO-2027-${boxType}-gift.png`);
  showToast(`${BOX_META[boxType].label} gift PNG downloaded.`);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRectPath(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawWrapped(c, text, centerX, startY, maxWidth, lineHeight, maxLines = 7) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (c.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((row, index) => {
    let shown = row;
    if (index === maxLines - 1 && lines.length > maxLines) {
      while (shown.length > 1 && c.measureText(`${shown}…`).width > maxWidth) shown = shown.slice(0, -1);
      shown += "…";
    }
    c.fillText(shown, centerX, startY + index * lineHeight);
  });
}

async function downloadCardPng(kind) {
  const isWish = kind === "wish";
  const text = isWish ? state.greeting : state.surprise;
  if (!text) return;
  if (document.fonts?.ready) await document.fonts.ready;

  const W = 1080, H = 1350;
  const card = document.createElement("canvas");
  card.width = W; card.height = H;
  const c = card.getContext("2d");

  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#170a35");
  bg.addColorStop(.5, "#0c0926");
  bg.addColorStop(1, "#07041a");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  const glow = c.createRadialGradient(W / 2, H * .34, 30, W / 2, H * .34, 700);
  glow.addColorStop(0, "rgba(154, 96, 245, .38)");
  glow.addColorStop(.55, "rgba(62, 92, 205, .16)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  c.fillStyle = glow;
  c.fillRect(0, 0, W, H);

  // Deterministic scattered stars
  let seed = 2027;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 160; i++) {
    c.beginPath();
    c.arc(rand() * W, rand() * H, rand() * 2.1 + .4, 0, Math.PI * 2);
    c.fillStyle = `rgba(224, 210, 255, ${rand() * .65 + .2})`;
    c.fill();
  }

  c.strokeStyle = "rgba(196, 166, 255, .38)";
  c.lineWidth = 2;
  roundRectPath(c, 42, 42, W - 84, H - 84, 36);
  c.stroke();

  c.textAlign = "center";
  c.fillStyle = "#c4a8ff";
  c.font = "600 21px Orbitron, sans-serif";
  c.fillText("HELLO 2027  ✦  A NEW UNIVERSE", W / 2, 122);

  c.fillStyle = "#f8f4ff";
  c.font = "800 108px Orbitron, sans-serif";
  c.fillText("2027", W / 2, 250);

  const boxType = isWish ? "wishes" : state.boxType;
  c.fillStyle = "#d8c3ff";
  c.font = "700 30px Orbitron, sans-serif";
  c.fillText(isWish ? "HAPPY NEW YEAR" : `${BOX_META[boxType].label.toUpperCase()} SURPRISE`, W / 2, 310);

  if (window.location.protocol !== "file:") {
    try {
      const gift = await loadImage(`assets/images/gift-${boxType}.png`);
      c.drawImage(gift, W / 2 - 125, 345, 250, 250);
    } catch {
      // Keep the card even if the gift PNG cannot be embedded.
    }
  }

  c.fillStyle = "#f4eeff";
  c.font = "600 32px Orbitron, sans-serif";
  const heading = isWish ? `A 2027 wish for ${state.name}` : `${BOX_META[boxType].headline} ${state.name}`;
  c.fillText(heading.length > 34 ? heading.slice(0, 33) + "…" : heading, W / 2, 675);

  c.fillStyle = "rgba(255, 255, 255, .06)";
  roundRectPath(c, 90, 720, W - 180, 430, 24);
  c.fill();
  c.strokeStyle = "rgba(190, 155, 255, .3)";
  c.stroke();

  c.fillStyle = "#eee7ff";
  c.font = "400 34px 'DM Sans', sans-serif";
  drawWrapped(c, text, W / 2, 795, W - 260, 54, 6);

  c.fillStyle = "#a99ac9";
  c.font = "500 20px 'DM Sans', sans-serif";
  c.fillText("Made for your new beginning", W / 2, H - 108);

  card.toBlob((blob) => {
    if (!blob) { showToast("Couldn't create the PNG. Try again."); return; }
    const url = URL.createObjectURL(blob);
    triggerDownload(url, isWish ? `HELLO-2027-wish-${state.name}.png` : `HELLO-2027-${boxType}-surprise.png`);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast("PNG downloaded.");
  }, "image/png");
}

// UTF-8 safe base64url encoding for compact, shareable URLs.
function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded) {
  const clean = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(clean + "=".repeat((4 - clean.length % 4) % 4));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function decodePayload(encoded, kind) {
  try {
    if (!encoded || encoded.length > 1600) return null;
    const payload = JSON.parse(fromBase64Url(encoded));
    if (!payload || payload.v !== 1 || payload.k !== kind) return null;
    if (typeof payload.name !== "string" || !payload.name.trim() || payload.name.length > 32) return null;
    if (typeof payload.text !== "string" || !payload.text.trim() || payload.text.length > 520) return null;
    payload.name = payload.name.trim();
    payload.text = payload.text.trim();
    if (kind === "s" && !BOX_META[payload.type]) payload.type = "fortune";
    if (kind === "s" && typeof payload.context === "string") payload.context = payload.context.slice(0, 120);
    return payload;
  } catch {
    return null;
  }
}

function openShareModal(kind) {
  const isGreeting = kind === "greeting";
  const text = isGreeting ? state.greeting : state.surprise;
  if (!text) return;
  const payload = isGreeting
    ? { v: 1, k: "g", name: state.name, text }
    : { v: 1, k: "s", name: state.name, type: state.boxType, text, context: state.surpriseContext };

  const params = new URLSearchParams();
  params.set(isGreeting ? "g" : "s", toBase64Url(JSON.stringify(payload)));
  state.shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  state.shareText = text.length > 130 ? `${text.slice(0, 127).trimEnd()}…` : text;

  $("sharePreview").textContent = `${isGreeting ? "Personal wish" : `${BOX_META[state.boxType].label} surprise`} for ${state.name}: ${state.shareText}`;
  $("shareUrlField").hidden = true;
  $("copyLinkButton").innerHTML = 'Copy link <span>↗</span>';
  $("nativeShareButton").hidden = typeof navigator.share !== "function";
  $("shareModal").hidden = false;
  $("closeShareButton").focus();
}

function closeShareModal() {
  $("shareModal").hidden = true;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;";
  document.body.appendChild(field);
  field.select();
  const ok = document.execCommand("copy");
  field.remove();
  if (!ok) throw new Error("Copy unavailable");
}

// Event wiring
$("enterButton").addEventListener("click", startPersonalExperience);
$("fullscreenButton").addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch {
    showToast("Fullscreen isn't available in this browser.");
  }
});
$("soundButton").addEventListener("click", () => {
  HELLO_AUDIO.setEnabled(!HELLO_AUDIO.isEnabled());
});
document.addEventListener("pointerdown", (event) => {
  if (event.target.closest("button")) HELLO_AUDIO.play("ui-click", { gain: 0.5 });
});
HELLO_AUDIO.onStateChange(({ enabled }) => {
  $("soundButton").setAttribute("aria-label", enabled ? "Mute sound" : "Unmute sound");
  $("soundButton").setAttribute("title", enabled ? "Mute sound" : "Unmute sound");
  $("soundButton").setAttribute("aria-pressed", String(!enabled));
  $("soundButton").classList.toggle("muted", !enabled);
});
$("nameForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("visitorName").value.trim();
  if (!name) return;
  requestGreeting(name.slice(0, 32));
});

$("toBoxesButton").addEventListener("click", () => showJourney("boxes"));
$("toWishButton").addEventListener("click", () => showJourney("wish"));
$("shareWishButton").addEventListener("click", () => openShareModal("greeting"));
$("downloadWishButton").addEventListener("click", () => downloadCardPng("wish"));
$("makeOwnWishButton").addEventListener("click", () => {
  $("visitorName").value = "";
  startPersonalExperience();
  setTimeout(() => $("visitorName").focus(), 120);
});

$("boxesGrid").addEventListener("click", (event) => {
  const download = event.target.closest(".gift-download");
  if (download) {
    downloadGiftImage(download.dataset.downloadBox);
    return;
  }
  const box = event.target.closest(".mystery-box");
  if (!box || $("boxesGrid").classList.contains("opening")) return;
  HELLO_AUDIO.play("gift-open");
  $("boxesGrid").classList.add("opening");
  const item = box.closest(".gift-item");
  item.classList.add("selected");
  setTimeout(() => {
    $("boxesGrid").classList.remove("opening");
    item.classList.remove("selected");
    requestSurprise(box.dataset.box);
  }, 900);
});

$("closeSurpriseButton").addEventListener("click", () => showJourney("boxes"));
$("anotherBoxButton").addEventListener("click", () => showJourney("boxes"));
$("anotherSameButton").addEventListener("click", () => requestSurprise(state.boxType));
$("shareSurpriseButton").addEventListener("click", () => openShareModal("surprise"));
$("downloadSurpriseButton").addEventListener("click", () => downloadCardPng("surprise"));
$("saveGiftImageButton").addEventListener("click", () => downloadGiftImage(state.boxType));
$("makeOwnSurpriseButton").addEventListener("click", () => {
  $("visitorName").value = "";
  startPersonalExperience();
  setTimeout(() => $("visitorName").focus(), 120);
});

$("closeShareButton").addEventListener("click", closeShareModal);
$("shareModal").addEventListener("click", (event) => {
  if (event.target === $("shareModal")) closeShareModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("shareModal").hidden) closeShareModal();
});
$("copyLinkButton").addEventListener("click", async () => {
  try {
    await copyText(state.shareUrl);
    HELLO_AUDIO.play("ui-click", { gain: 0.9, rate: 1.15 });
    $("copyLinkButton").textContent = "Copied ✓";
    showToast("Link copied to clipboard.");
  } catch {
    const field = $("shareUrlField");
    field.value = state.shareUrl;
    field.hidden = false;
    field.focus();
    field.select();
    showToast("Select the link above to copy it.");
  }
});
$("whatsappButton").addEventListener("click", () => {
  const message = `HELLO 2027 ✦ ${state.shareText}\n${state.shareUrl}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});
$("xButton").addEventListener("click", () => {
  window.open(
    `https://twitter.com/intent/tweet?text=${encodeURIComponent("HELLO 2027 ✦ A New Universe. A New Beginning.")}&url=${encodeURIComponent(state.shareUrl)}`,
    "_blank",
    "noopener,noreferrer"
  );
});
$("nativeShareButton").addEventListener("click", async () => {
  try {
    await navigator.share({ title: "HELLO 2027", text: "A piece of my 2027 universe for you ✦", url: state.shareUrl });
  } catch {
    // User cancelled or sharing is unavailable; modal stays open.
  }
});

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

resizeCanvas();
requestAnimationFrame(drawGalaxy);

// Route on load: shared links open directly to the shared content;
// preview shortcuts support local design/testing.
const params = new URLSearchParams(window.location.search);
const preview = params.get("preview");
bypassCountdown = Boolean(preview);
const sharedGreeting = decodePayload(params.get("g"), "g");
const sharedSurprise = decodePayload(params.get("s"), "s");
const incomingName = params.get("name");

if (sharedGreeting) {
  bypassCountdown = true;
  showSharedGreeting(sharedGreeting);
} else if (sharedSurprise) {
  bypassCountdown = true;
  showSharedSurprise(sharedSurprise);
} else if (preview === "after" || preview === "final") {
  startFinalSequence(3, Date.now() + 3000);
} else if (preview === "shift") {
  startYearShift();
} else if (preview === "celebration") {
  startCelebration();
} else if (preview === "personal") {
  startPersonalExperience();
} else if (preview === "wish") {
  countdownFinished = true;
  requestGreeting(incomingName || "Friend");
} else if (preview === "boxes") {
  countdownFinished = true;
  state.name = (incomingName || "Friend").slice(0, 32);
  showJourney("boxes");
} else if (preview === "surprise") {
  countdownFinished = true;
  state.name = (incomingName || "Friend").slice(0, 32);
  const boxParam = params.get("box");
  requestSurprise(BOX_META[boxParam] ? boxParam : "fortune", false);
} else if (incomingName) {
  pendingName = incomingName.slice(0, 32);
  if (Date.now() >= NEW_YEAR_IST) {
    countdownFinished = true;
    requestGreeting(pendingName);
  } else {
    showScreen("countdown");
    updateCountdown();
    setInterval(updateCountdown, 200);
  }
} else if (Date.now() >= NEW_YEAR_IST) {
  countdownFinished = true;
  startPersonalExperience();
} else {
  showScreen("countdown");
  updateCountdown();
  setInterval(updateCountdown, 200);
}
