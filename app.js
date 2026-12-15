(() => {
  const CFG = window.SITE_CONFIG;
  const WORDS = window.WORDS;
  const N = WORDS.length;
  const $ = (id) => document.getElementById(id);
  const DAY_MS = 86400000;

  // Creator preview (?preview in URL) unlocks future words — handy while testing.
  const PREVIEW = new URLSearchParams(location.search).has("preview");

  // ── Date helpers (user's local timezone) ──
  const startDate = (() => { const [y, m, d] = CFG.startDate.split("-").map(Number); return new Date(y, m - 1, d); })();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todayNum = Math.round((today - startDate) / DAY_MS);       // 0 = first day
  const todayIdx = ((todayNum % N) + N) % N;
  // Highest index visitors may see (everything is unlocked once the list has looped once).
  const maxIdx = PREVIEW || todayNum >= N - 1 ? N - 1 : Math.max(0, todayNum);
  const dateForIdx = (i) => new Date(startDate.getTime() + i * DAY_MS);
  const fmtDate = (d) => d.toLocaleDateString("en-IN", matchMedia("(max-width: 480px)").matches
    ? { weekday: "short", day: "numeric", month: "short" }
    : { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const highlight = (sentence, word) => {
    const stem = word.toLowerCase().slice(0, Math.max(4, word.length - 2));
    return esc(sentence).replace(new RegExp(`\\b(${stem}\\w*)`, "i"), "<b>$1</b>");
  };
  const linkFor = (w) => `${location.origin}${location.pathname}#/word/${w.slug}`;

  let current = todayIdx;
  let navDir = 0;           // -1 prev, 1 next → slide direction

  // ── Rendering ──
  function renderWord(i) {
    current = i;
    const w = WORDS[i];
    const isToday = i === todayIdx;
    $("dayLabel").textContent = isToday
      ? `${fmtDate(today)} · Word #${i + 1}`
      : `Word #${i + 1} of ${N}${todayNum < N ? " · " + fmtDate(dateForIdx(i)) : ""}`;
    $("pos").textContent = w.partOfSpeech;
    $("word").textContent = w.word;
    $("pron").textContent = `/ ${w.pronunciation} /`;
    $("tamilSound").textContent = w.tamilSound || "";
    $("definition").textContent = w.definition;
    $("tamil").textContent = w.tamil;
    $("example").innerHTML = `“${highlight(w.example, w.word)}”`;
    $("exampleTamil").textContent = w.exampleTamil || "";
    $("origin").textContent = w.origin || "";
    $("btnPrev").disabled = i <= 0;
    $("btnNext").disabled = i >= maxIdx;
    document.title = `${w.word} · Sol (சொல்) — word of the day`;

    const card = $("card");                 // replay entrance animation (slides when swiping)
    card.classList.remove("swipe-left", "swipe-right");
    card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
    if (navDir) card.classList.add(navDir > 0 ? "swipe-left" : "swipe-right");
    navDir = 0;
    show("word");
  }

  function renderArchive() {
    const visible = WORDS.map((w, i) => ({ w, i })).filter(({ i }) => i <= maxIdx);
    $("archiveNote").innerHTML = PREVIEW
      ? `Creator preview — showing all ${N} words.`
      : `${visible.length} of ${N} words revealed so far. A new one unlocks every day.`;
    $("archiveGrid").innerHTML = visible.map(({ w, i }) => `
      <a class="tile ${i === todayIdx ? "today" : ""} ${i > todayNum && todayNum < N ? "future" : ""}" href="#/word/${w.slug}">
        <div class="t-day">#${i + 1}${i === todayIdx ? " · today" : ""}</div>
        <div class="t-word">${esc(w.word)}</div>
        <div class="t-ta">${esc(w.tamil)}</div>
      </a>`).join("");
    show("archive");
  }

  function show(view) {
    $("view-word").classList.toggle("hidden", view !== "word");
    $("view-archive").classList.toggle("hidden", view !== "archive");
    document.body.classList.toggle("view-word-active", view === "word");
    document.querySelectorAll(".topbar nav a").forEach((a) =>
      a.classList.toggle("active", (view === "archive") === a.hash.includes("archive")));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ── Router: #/  |  #/archive  |  #/word/<slug> ──
  function route() {
    const h = location.hash;
    if (h.startsWith("#/archive")) return renderArchive();
    const m = h.match(/^#\/word\/([\w-]+)/);
    if (m) {
      const i = WORDS.findIndex((w) => w.slug === m[1]);
      if (i >= 0 && i <= maxIdx) {
        return renderWord(i);
      }
    }
    renderWord(todayIdx);
  }
  window.addEventListener("hashchange", route);

  // ── Speech (free, built into the browser) ──
  let voices = [];
  const loadVoices = () => (voices = speechSynthesis.getVoices());
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  const pickVoice = (lang) =>
    voices.find((v) => v.lang === lang) || voices.find((v) => v.lang.startsWith(lang.split("-")[0]));
  function say(text, lang = "en-IN") {
    if (!("speechSynthesis" in window)) return false;
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(lang) || (lang.startsWith("en") ? pickVoice("en-GB") || pickVoice("en-US") : null);
    if (!v && !lang.startsWith("en")) return false;        // no Tamil voice installed → skip silently
    if (v) u.voice = v;
    u.lang = lang; u.rate = 0.9;
    speechSynthesis.speak(u);
    return true;
  }
  function speakWord(w) {
    speechSynthesis.cancel();
    say(`${w.word}.`);
    say(w.definition);
    say(`For example: ${w.example}`);
    say(w.tamil, "ta-IN");
  }

  // ── Toast ──
  let toastT;
  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ── Buttons ──
  $("btnPrev").onclick = () => (navDir = navDir || -1, location.hash = `#/word/${WORDS[current - 1].slug}`);
  $("btnNext").onclick = () => (navDir = navDir || 1, location.hash = `#/word/${WORDS[current + 1].slug}`);
  $("btnSpeak").onclick = () => speakWord(WORDS[current]);
  $("btnShare").onclick = async () => {
    const w = WORDS[current];
    const text = `Today's word: ${w.word} — ${w.tamil}\n${w.definition}`;
    const url = linkFor(w);
    if (navigator.share) { try { await navigator.share({ title: w.word, text, url }); return; } catch (_) { return; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast("Link copied ✓"); }
    catch (_) { prompt("Copy this link:", url); }
  };

  // ── Keyboard (← →) and swipe (phones/tablets) ──
  const go = (step) => {
    const b = $(step < 0 ? "btnPrev" : "btnNext");
    if (!b.disabled && !$("view-word").classList.contains("hidden")) { navDir = step; b.click(); }
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") go(-1);
    if (e.key === "ArrowRight") go(1);
  });
  let tx = null, ty = null;
  $("card").addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  $("card").addEventListener("touchend", (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    tx = ty = null;
  }, { passive: true });

  // ── Subscribe buttons + footer ──
  const subs = [];
  if (CFG.telegramUrl) subs.push(`<a class="btn" href="${esc(CFG.telegramUrl)}" target="_blank" rel="noopener">✈️ Join on Telegram</a>`);
  if (CFG.whatsappUrl) subs.push(`<a class="btn" href="${esc(CFG.whatsappUrl)}" target="_blank" rel="noopener">💬 WhatsApp channel</a>`);
  subs.push(`<button id="btnInstall" class="hidden">📲 Add to home screen</button>`);
  if (!CFG.telegramUrl && !CFG.whatsappUrl) subs.unshift(`<span class="muted">Telegram channel coming soon ✨</span>`);
  $("subButtons").innerHTML = subs.join("");
  $("creator").innerHTML = CFG.instagramHandle
    ? `<a href="https://instagram.com/${esc(CFG.instagramHandle)}" target="_blank" rel="noopener">${esc(CFG.creatorName)}</a>`
    : esc(CFG.creatorName);

  // ── Install as app (PWA) ──
  let deferredPrompt;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferredPrompt = e;
    const b = $("btnInstall"); b.classList.remove("hidden");
    b.onclick = async () => { deferredPrompt.prompt(); deferredPrompt = null; b.classList.add("hidden"); };
  });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  route();
})();
