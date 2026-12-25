// Shared helpers for HELLO 2027 serverless functions.
// AI generation is optional: if no provider key is configured, the curated
// fallback content keeps every greeting and surprise working.

const BOX_TYPES = new Set(["fortune", "motivation", "surprise", "challenge", "wishes"]);

const BOX_CONTEXT = {
  fortune: "Write a hopeful, poetic 2027 fortune or glimpse of what the year could hold for them.",
  motivation: "Write an uplifting, grounded push of motivation for the year ahead — warm, not preachy.",
  surprise: "Write a playful, unexpected, delightful cosmic message (a charming little reveal they would not predict).",
  challenge: "Write one small, fun, doable 2027 mission or challenge that feels exciting and kind.",
  wishes: "Write a heartfelt, intimate New Year wish made just for them."
};

const BOX_CONTEXTS = {
  fortune: "Carry this glimpse into your new beginning.",
  motivation: "Let this be the spark that starts your year.",
  surprise: "The universe has a playful side.",
  challenge: "A small mission, a new universe.",
  wishes: "A wish sent across the stars for you."
};

function send(res, status, payload) {
  res.status(status);
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.send(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === "object") return resolve(req.body);
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 4096) reject(new Error("Body too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function sanitizeName(value) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, 32) || "Friend";
}

function sanitizeText(value, max = 520) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function pick(list, seed) {
  return list[Math.abs(seed) % list.length];
}

function hashString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffleSeeded(list, seed) {
  const copy = [...list];
  let state = seed || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function generateWithAI(prompt) {
  const safety = "Return only the message text. No quotes, no markdown, no heading, no emojis, no explanation. 1 to 3 short sentences.";
  const fullPrompt = `${prompt}\n\n${safety}`;

  if (process.env.OPENAI_API_KEY) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.95,
          max_tokens: 160,
          messages: [
            { role: "system", content: "You craft brief, luminous New Year messages for a cosmic-themed website." },
            { role: "user", content: fullPrompt }
          ]
        }),
        signal: AbortSignal.timeout(9000)
      });
      if (!response.ok) return null;
      const data = await response.json();
      return sanitizeText(data?.choices?.[0]?.message?.content || "");
    } catch {
      return null;
    }
  }

  if (process.env.GEMINI_API_KEY) {
    try {
      const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: fullPrompt }] }] }),
          signal: AbortSignal.timeout(9000)
        }
      );
      if (!response.ok) return null;
      const data = await response.json();
      return sanitizeText(data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "");
    } catch {
      return null;
    }
  }

  return null;
}

function fallbackGreeting(name, nonce = "") {
  const openings = [
    `The stars shifted quietly tonight, ${name}, just to make room for your 2027.`,
    `${name}, a new universe opens tonight — and it was waiting for you all along.`,
    `Somewhere beyond the nebulae, ${name}, a brand-new chapter has your name on it.`,
    `Welcome to 2027, ${name}. The sky is wide, and every possibility is still unwritten.`,
    `${name}, the old year fades into stardust and leaves you a whole constellation of chances.`
  ];
  const closings = [
    "May this year bring you courage, wonder, and moments that feel like magic.",
    "Go gently, dream boldly, and let the light find you wherever you go.",
    "Here’s to quiet joys, brave beginnings, and skies you have yet to cross.",
    "Let this be the year you step into the version of you you’ve been becoming.",
    "May every small beginning grow into something beautifully unexpected."
  ];
  const seed = hashString(`${name}|${nonce}|${Date.now()}`);
  return `${pick(openings, seed)} ${pick(closings, Math.floor(seed / openings.length))}`;
}

const FALLBACK_SURPRISES = {
  fortune: [
    "2027 will hand you a door you didn’t see coming — and this time, you’ll already know you’re ready to walk through it.",
    "A conversation you almost didn’t have will quietly change the shape of your year.",
    "Something you started without expecting much will become one of your favorite stories of 2027.",
    "An unexpected detour will lead you to exactly the right place at the right time.",
    "This year, the thing you’ve been waiting for arrives in a form you never imagined."
  ],
  motivation: [
    "You don’t need to see the whole galaxy to take one brave step tonight. Start there.",
    "Progress in 2027 doesn’t have to be loud. One honest step each day is a universe of change.",
    "The version of you entering this year is stronger than the one who doubted it. Trust that.",
    "Some doors only open after you knock. Keep going — your effort is already rewriting the stars.",
    "Let 2027 be the year you stop waiting for the perfect moment and make an ordinary one glow."
  ],
  surprise: [
    "Cosmic fact: the light from some stars visiting your sky tonight began its journey before you were born. You are literally standing in old starlight.",
    "Your 2027 surprise: a tiny, improbable joy is heading your way this week. Watch for the small things.",
    "The universe is mostly empty space — and yet it still makes room for you, exactly as you are. That’s the real surprise.",
    "Somewhere right now, a star is being born with your name written in its dust. Consider that your official 2027 invitation.",
    "You just unlocked a secret: the best surprises usually arrive disguised as ordinary Tuesdays."
  ],
  challenge: [
    "Your mission: on the first quiet day of 2027, write down three things you want to carry with you — and one thing you’re ready to leave behind.",
    "Your mission: do one small thing this week that future-you will thank you for. Five minutes counts.",
    "Your mission: send a message to someone who made last year lighter. You don’t need a reason.",
    "Your mission: say yes to one new experience in 2027 that makes you slightly nervous and very curious.",
    "Your mission: take a moment this month to look up at the actual night sky and make a wish without rushing."
  ],
  wishes: [
    "May 2027 give you softer mornings, braver afternoons, and nights full of quiet wonder.",
    "I wish you a year where the things that matter most finally get your time and your heart.",
    "May you find people who feel like home and moments that feel like the universe winked at you.",
    "Wishing you a 2027 full of small miracles, good sleep, and the courage to begin again as often as you need.",
    "May every wish you’ve tucked away quietly find its way into the light this year."
  ]
};

const POSTSCRIPTS = [
  (name) => ` Keep your eyes open, ${name} — the stars have a way of keeping their promises.`,
  (name) => ` Something in 2027 is already quietly rooting for you, ${name}.`,
  (name) => ` Carry this with you into the year ahead, ${name}.`,
  (name) => ` Here’s to you, ${name} — may this year feel like your own universe.`,
  (name) => ` Remember this moment, ${name}, whenever 2027 asks you to be brave.`
];

function fallbackSurprise(name, type, nonce = "") {
  const seed = hashString(`${name}|${type}|${nonce}|${Date.now()}|${Math.random()}`);
  const pool = shuffleSeeded(FALLBACK_SURPRISES[type] || FALLBACK_SURPRISES.fortune, seed);
  const postscript = pick(POSTSCRIPTS, Math.floor(seed / 7))(name);
  return `${pool[0]}${postscript}`;
}

module.exports = {
  BOX_TYPES,
  BOX_CONTEXT,
  BOX_CONTEXTS,
  send,
  readBody,
  sanitizeName,
  sanitizeText,
  generateWithAI,
  fallbackGreeting,
  fallbackSurprise
};
