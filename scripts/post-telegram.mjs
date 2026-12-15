// Posts today's word to your Telegram channel.
// Run by GitHub Actions every morning (see .github/workflows/daily-word.yml).
//
// Needs environment variables:
//   TELEGRAM_BOT_TOKEN  – from @BotFather
//   TELEGRAM_CHAT_ID    – your channel, e.g. "@solwords"
//   SITE_URL            – your website, e.g. "https://username.github.io/sol/"
// Without a token it just prints the message (dry run) so you can test locally:
//   node scripts/post-telegram.mjs

import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["config.js", "words.js"]) vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx);
const CFG = ctx.window.SITE_CONFIG;
const WORDS = ctx.window.WORDS;

// Same day logic as the website, using India time.
const istToday = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD
const dayNum = Math.round((Date.parse(istToday) - Date.parse(CFG.startDate)) / 86400000);
if (dayNum < 0) { console.log(`Series starts on ${CFG.startDate}. Nothing to post yet.`); process.exit(0); }
const idx = dayNum % WORDS.length;
const w = WORDS[idx];

const site = (process.env.SITE_URL || "").replace(/\/?$/, "/");
const link = `${site}#/word/${w.slug}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const text = [
  `📖 <b>Word of the day #${idx + 1}</b>`,
  ``,
  `<b>${esc(w.word.toUpperCase())}</b>  <i>(${esc(w.partOfSpeech)})</i>`,
  `🗣 /${esc(w.pronunciation)}/ · ${esc(w.tamilSound || "")}`,
  ``,
  `📝 ${esc(w.definition)}`,
  ``,
  `🇮🇳 <b>தமிழில்:</b> ${esc(w.tamil)}`,
  ``,
  `💬 <i>“${esc(w.example)}”</i>`,
  `${esc(w.exampleTamil || "")}`,
  ``,
  `📜 ${esc(w.origin || "")}`,
].join("\n");

const token = process.env.TELEGRAM_BOT_TOKEN;
const chat = process.env.TELEGRAM_CHAT_ID;
if (!token || !chat) {
  console.log("DRY RUN (no TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID set)\n");
  console.log(text, "\n\nButton →", link);
  process.exit(0);
}

const send = (body) =>
  fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, disable_web_page_preview: true, ...body }),
    signal: AbortSignal.timeout(20000),
  }).then((r) => r.json());

// Try up to 4 times (Telegram or the network can hiccup). If the fancy version is rejected,
// fall back to plain text so subscribers still get their word.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const button = site !== "/" ? { reply_markup: { inline_keyboard: [[{ text: "🔊 Open & listen", url: link }]] } } : {};
let last;
for (let attempt = 1; attempt <= 4; attempt++) {
  try {
    last = await send(attempt < 4 ? { text, parse_mode: "HTML", ...button } : { text: text.replace(/<[^>]+>/g, "") + `\n\n${link}` });
    if (last.ok) { console.log(`Posted "${w.word}" to ${chat} ✓ (attempt ${attempt})`); process.exit(0); }
    // Wrong token / chat / bot not admin → retrying won't help
    if ([400, 401, 403].includes(last.error_code) && !/parse|entit/i.test(last.description || "")) break;
    if (last.parameters?.retry_after) await sleep(last.parameters.retry_after * 1000);
  } catch (e) { last = { error: e.message }; }
  await sleep(attempt * 5000);
}
console.error("Telegram error:", last);
console.error("Check: is TELEGRAM_BOT_TOKEN correct? Is TELEGRAM_CHAT_ID like @yourchannel? Is the bot an admin of the channel?");
process.exit(1);
