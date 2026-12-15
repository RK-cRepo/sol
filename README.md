<div align="center">

# சொ &nbsp;Sol · சொல்

### One beautiful English word a day, with its meaning in Tamil.

*Rare. Positive. Old. Words that sound as good as they mean.*

![HTML](https://img.shields.io/badge/built%20with-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-c9a14a?style=flat-square)
![No framework](https://img.shields.io/badge/framework-none-2a2118?style=flat-square)
![Cost](https://img.shields.io/badge/cost-%E2%82%B90-c9a14a?style=flat-square)
![Hosting](https://img.shields.io/badge/hosted%20on-GitHub%20Pages-2a2118?style=flat-square)

</div>

---

## ✨ What it is

**Sol** (சொல், Tamil for *"word"*) is a tiny word-of-the-day app. Every day it reveals one
rare, beautiful English word, and explains it for Tamil speakers:

| | |
|---|---|
| 🔤 **The word** | with pronunciation in English *and* Tamil script (e.g. செரன்டிபிட்டி) |
| 📝 **Definition** | simple, clear English |
| 🇮🇳 **தமிழில்** | the meaning in Tamil |
| 💬 **In a sentence** | an example in English, with its Tamil translation |
| 📜 **Origin** | the story behind the word |
| 🔊 **Listen** | reads it aloud using the browser's built-in voice |

> **Today's word might be:** **Petrichor** — *மண் வாசனை*
> "The pleasant, earthy smell that comes when rain falls on dry ground."

## 📱 Works on every screen

| Phone | Tablet | Laptop / Desktop |
|---|---|---|
| App-style bottom bar, **swipe** between words | Centred card | Two-column card, **← →** keys |

It can also be **installed like an app**: *Add to Home Screen* on Android or iPhone.
Works offline after the first visit.

## 📚 The words

30 hand-picked words, each positive, a little old-fashioned, and lovely to say:

> Serendipity · Apricity · Halcyon · Mellifluous · Magnanimous · Petrichor · Munificent ·
> Ineffable · Aubade · Equanimity · Eunoia · Resplendent · Philomath · Sanguine ·
> Quintessence · Lambent · Felicity · Zenith · Elysian · Gossamer · Ebullient ·
> Sempiternal · Vivacious · Panacea · Redolent · Ethereal · Fortitude · Comity ·
> Eudaimonia · Benison

Many connect to Tamil life and history, for example:
- **Munificent**: Vallal Pari, who gave his chariot to a jasmine creeper
- **Ebullient**: from Latin *"to boil over"*, just like பொங்கல்
- **Serendipity**: born from *Serendip*, the old name of Sri Lanka

## ⚙️ How it works

```
                ┌───────────────────────────── GitHub ─────────────────────────────┐
  you edit      │                                                                  │
  words.js ───► │  push ──► ✅ Check & publish ──► passes? ──► 🌐 GitHub Pages     │──► visitors
                │              (validate words,     │                (website)     │
                │               check JS)           └─ fails? → site keeps the     │
                │                                     last good version + email    │
                │                                                                  │
                │  ⏰ every day 7:00 AM IST ──► 📨 Daily word → Telegram ──────────│──► subscribers
                └──────────────────────────────────────────────────────────────────┘
```

- **No server, no database.** The site is plain HTML/CSS/JS. Each visitor's browser works out
  *"how many days since the start date?"*, and that number picks the word from `words.js`.
  After the last word it loops back to the first.
- **Words unlock one per day.** Future words stay hidden until their day.
  (Add `?preview` to the URL to see them all.)
- **Every word has its own link**, e.g. `…/#/word/serendipity`, so it's easy to share.

### 🛡️ Built not to break

| Risk | What protects it |
|---|---|
| A typo in `words.js` or `config.js` | Every push is **validated first**. If it fails, the live site is **not** updated and GitHub emails you. |
| Telegram or the network hiccups | The poster **retries up to 4 times**, then falls back to a plain-text message. |
| GitHub pausing scheduled jobs after 60 idle days | The daily job **re-enables itself** every run. |
| Two posts running at once | A **concurrency lock** allows only one at a time. |
| Telegram isn't set up yet | The daily job does a **dry run** and stays green. Nothing fails. |
| Visitor is offline | A **service worker** serves the last cached version. |

## 🗂️ Project structure

```
├── index.html                 the page
├── style.css                  design + responsive layout
├── app.js                     picks today's word, navigation, listen, share
├── words.js                   ✏️ the word list (edit this to add words)
├── config.js                  ✏️ start date, Telegram / WhatsApp links
├── manifest.json, sw.js       installable app + offline support
├── icon.svg                   app icon
├── scripts/
│   ├── validate.mjs           checks words.js & config.js
│   └── post-telegram.mjs      posts today's word to Telegram
└── .github/workflows/
    ├── deploy.yml             check → publish the website
    └── daily-word.yml         7:00 AM IST → Telegram
```

## 🚀 Run it yourself

**Locally:** just double-click `index.html`. No install needed.

**Online (free):**
1. Fork or clone this repo.
2. **Settings → Pages → Source: GitHub Actions**.
3. Push any change. Your site appears at `https://<username>.github.io/<repo>/`.

## ✏️ Adding a word

Copy any block in [`words.js`](words.js), paste it at the end, and edit it:

```js
{
  word: "Serendipity",
  slug: "serendipity",                     // used in the link: #/word/serendipity
  pronunciation: "ser-uhn-DIP-i-tee",
  tamilSound: "செரன்டிபிட்டி",
  partOfSpeech: "noun",
  definition: "The happy accident of finding something good without looking for it.",
  tamil: "எதிர்பாராமல் கிடைக்கும் நல்வாய்ப்பு",
  example: "Finding my favourite old book at a roadside stall was pure serendipity.",
  exampleTamil: "சாலையோரக் கடையில் ...",
  origin: "Coined in 1754 by Horace Walpole ..."
},
```

Check it before pushing: `node scripts/validate.mjs`

## 📨 Daily Telegram posts (optional)

1. Create a **public Telegram channel**.
2. Message **@BotFather** → `/newbot` → copy the token. Add the bot to your channel as an **admin** with *Post messages*.
3. In the repo: **Settings → Secrets and variables → Actions** → add
   - `TELEGRAM_BOT_TOKEN`: the token
   - `TELEGRAM_CHAT_ID`: your channel's `@name`
4. **Actions → Daily word → Telegram → Run workflow** to test.
5. Put the channel link in `config.js` → `telegramUrl`. A **Join on Telegram** button appears on the site.

Posts go out every day at **7:00 AM India time** (`cron: "30 1 * * *"` in UTC).
Preview the message locally: `node scripts/post-telegram.mjs`

## 🔊 About the Tamil voice

The *Listen* button uses voices already on the visitor's device. English always works.
Tamil is read aloud only if a Tamil voice is installed
(Windows: *Settings → Time & language → Speech → Add voices → Tamil*; most Android phones have one).

---

<div align="center">

*Made with ☕ & code · for everyone who loves words*

**கற்றது கைம்மண் அளவு, கல்லாதது உலகளவு**
<br><sub>What we have learned is a handful of sand; what we have yet to learn is the size of the world.</sub>

</div>
