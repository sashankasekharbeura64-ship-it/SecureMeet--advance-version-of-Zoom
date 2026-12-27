const crypto = require("crypto");
const key = () => Buffer.from(process.env.FACE_KEY, "hex");

async function embed(image) {
  const r = await fetch(process.env.FACE_URL + "/embed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image })
  });
  const data = await r.json();
  if (!r.ok) throw Object.assign(new Error(data.error), { status: 400 });
  return data.embedding;
}

function encrypt(vector) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(JSON.stringify(vector)), c.final()]);
  return [iv, c.getAuthTag(), body].map(b => b.toString("base64")).join(".");
}

function decrypt(text) {
  const [iv, tag, body] = text.split(".").map(s => Buffer.from(s, "base64"));
  const d = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return JSON.parse(Buffer.concat([d.update(body), d.final()]));
}

// both vectors are unit length, so the dot product is the cosine similarity
const matches = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0) >= 0.363;

module.exports = { embed, encrypt, decrypt, matches };
