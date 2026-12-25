const {
  send,
  readBody,
  sanitizeName,
  generateWithAI,
  fallbackGreeting
} = require("./_lib");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return send(res, 405, { error: "Method not allowed" });
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    return send(res, 400, { error: "Invalid request body" });
  }

  const name = sanitizeName(body.name);
  const nonce = typeof body.nonce === "string" ? body.nonce.slice(0, 40) : "";

  const prompt = `Write a personal, warm, cinematic New Year 2027 greeting addressed to ${name}. ` +
    `Theme: "A New Universe. A New Beginning." Mention new beginnings, stars or the universe in a fresh way. ` +
    `Keep it to 2 short sentences, hopeful and specific to the idea of a new year, without clichés.`;

  const aiText = await generateWithAI(prompt);
  return send(res, 200, { text: aiText || fallbackGreeting(name, nonce), source: aiText ? "ai" : "fallback" });
};
