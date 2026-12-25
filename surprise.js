const {
  BOX_TYPES,
  BOX_CONTEXT,
  BOX_CONTEXTS,
  send,
  readBody,
  sanitizeName,
  generateWithAI,
  fallbackSurprise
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
  const type = BOX_TYPES.has(body.type) ? body.type : "fortune";
  const nonce = typeof body.nonce === "string" ? body.nonce.slice(0, 40) : "";

  const prompt = `Create one short, personal surprise for ${name} from a cosmic mystery box called "${type}". ` +
    `${BOX_CONTEXT[type]} Make it feel unique, warm, and shareable — 1 to 2 short sentences, ` +
    `no headings, and no generic New Year clichés. Variation seed: ${nonce || Date.now()}.`;

  const aiText = await generateWithAI(prompt);
  return send(res, 200, {
    type,
    context: BOX_CONTEXTS[type],
    text: aiText || fallbackSurprise(name, type, nonce),
    source: aiText ? "ai" : "fallback"
  });
};
