// Safety check: makes sure config.js and words.js are valid before anything goes live.
// Runs automatically on every push (check.yml) and before every Telegram post.
// Run locally:  node scripts/validate.mjs

import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const ctx = { window: {} };
vm.createContext(ctx);

for (const f of ["config.js", "words.js"]) {
  try { vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f }); }
  catch (e) { errors.push(`${f} has a syntax error: ${e.message} (look for a missing comma, quote or bracket)`); }
}
const CFG = ctx.window.SITE_CONFIG;
const WORDS = ctx.window.WORDS;

if (!CFG) errors.push("config.js must define window.SITE_CONFIG");
else {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(CFG.startDate || "") || isNaN(Date.parse(CFG.startDate)))
    errors.push(`config.js startDate must look like "2026-12-15" (got "${CFG.startDate}")`);
  for (const k of ["telegramUrl", "whatsappUrl"])
    if (CFG[k] && !/^https:\/\//.test(CFG[k])) errors.push(`config.js ${k} must start with https:// (got "${CFG[k]}")`);
}

if (!Array.isArray(WORDS) || WORDS.length === 0) errors.push("words.js must define a non-empty window.WORDS list");
else {
  const required = ["word", "slug", "pronunciation", "partOfSpeech", "definition", "tamil", "example"];
  const seen = new Set();
  WORDS.forEach((w, i) => {
    const where = `words.js entry #${i + 1} (${w && w.word ? w.word : "?"})`;
    if (!w || typeof w !== "object") return errors.push(`${where} is not an object`);
    for (const k of required) if (!w[k] || typeof w[k] !== "string") errors.push(`${where} is missing "${k}"`);
    if (w.slug && !/^[a-z0-9-]+$/.test(w.slug)) errors.push(`${where} slug must be lowercase letters/numbers/dashes`);
    if (w.slug && seen.has(w.slug)) errors.push(`${where} slug "${w.slug}" is used twice`);
    seen.add(w.slug);
  });
}

if (errors.length) {
  console.error("❌ Problems found:\n - " + errors.join("\n - "));
  process.exit(1);
}
console.log(`✅ All good: ${WORDS.length} words, series starts ${CFG.startDate}.`);
