# Sol · சொல் — A beautiful word every day

A tiny website that shows one rare, beautiful English word per day, with its meaning in Tamil,
an example sentence, its history and a 🔊 listen button.
One app that adapts to every screen: phone (app-style bottom bar + swipe), tablet, laptop and large monitors.

No server, no database, no cost. Plain HTML/CSS/JS, hosted free on GitHub Pages.

## Files

| File | What it is | Do you edit it? |
|---|---|---|
| `config.js` | Your name, Instagram handle, start date, Telegram link | ✅ Yes |
| `words.js` | The 30 words (one per day, loops after the last) | ✅ To add/fix words |
| `index.html`, `style.css`, `app.js` | The app itself | Only if you want to change design |
| `manifest.json`, `sw.js`, `icon.svg` | Makes it installable as a phone app | No |

---

## Step 1 — Try it on your laptop (2 minutes)

1. Open the folder `C:\veeva\Test\test02\word-of-the-day`
2. Double-click `index.html`. It opens in your browser. That's today's word.
3. Try:
   - **Archive** (top right): words revealed so far
   - Add `?preview` before the `#` to see **all 30** (creator mode), e.g.
     `index.html?preview#/archive`
   - Use **← →** arrow keys on a laptop, or **swipe** the card on a phone, to move between words
   - Resize the browser window (or press F12 → device toolbar) to see the phone/tablet layouts

## Step 2 — Personalise

Open `config.js` in any editor (VS Code / Notepad) and change:

```js
startDate: "2026-12-15",        // the day your series starts (word #1)
creatorName: "Your Name",
instagramHandle: "your.handle",
```

Open `words.js` and **read the Tamil lines** (`tamil`, `exampleTamil`, `tamilSound`).
They were written by AI; fix anything that doesn't sound natural. You can also reorder words:
the order in the file is the order of the days.

## Step 3 — Put it online for free (GitHub Pages, ~10 minutes)

1. Go to <https://github.com/new> and create a **public** repository named e.g. `sol` (no README).
2. Upload the files: on the new repo page click **"uploading an existing file"**,
   drag in **all files from this folder** (not the folder itself), click **Commit changes**.

   *Or with git, from this folder:*
   ```bash
   git init
   git add .
   git commit -m "Sol: word of the day"
   git branch -M main
   git remote add origin https://github.com/<your-username>/sol.git
   git push -u origin main
   ```
3. In the repo: **Settings → Pages → Build and deployment → Source: "Deploy from a branch"
   → Branch: `main` / `(root)` → Save**.
4. Wait ~1 minute. Your site is live at:
   **`https://<your-username>.github.io/sol/`**

Put that link in your Instagram bio. 🎉

## Step 4 — A link for each word

Every word has its own permanent link, perfect for a story or a reel caption:

```
https://<your-username>.github.io/sol/#/word/serendipity
https://<your-username>.github.io/sol/#/word/petrichor
```

The 🔊 Tamil voice only plays if the device has a Tamil voice installed
(Windows: Settings → Time & language → Speech → Add voices → Tamil). English always works.

## Step 5 — Telegram channel that posts by itself every morning (free)

**A. Create the channel (phone, 2 min)**
1. Telegram → ✏️ → **New Channel** → name: `Sol · சொல்` → **Public** → link e.g. `t.me/solwords`.

**B. Create a bot that posts for you (2 min)**
1. In Telegram, search **@BotFather** → send `/newbot` → give it a name and a username ending in `bot`.
2. BotFather replies with a **token** like `123456:ABC-xyz...`. Keep it secret; never put it in the code.
3. Open your channel → ⋮ → **Administrators → Add Admin** → search your bot → allow **Post messages**.

**C. Connect it to GitHub (3 min)**
1. Your repo → **Settings → Secrets and variables → Actions → New repository secret**:
   - `TELEGRAM_BOT_TOKEN` = the token from BotFather
   - `TELEGRAM_CHAT_ID` = `@solwords` (your channel's @name)
2. Make sure the `.github` and `scripts` folders were uploaded too.
3. Repo → **Actions** tab → enable workflows if asked → **Daily word → Telegram → Run workflow**.
   Check your channel: the word should appear within a minute. 🎉

From now on it posts automatically **every day at 7:00 AM India time**.
(To change the time, edit `.github/workflows/daily-word.yml`. It's in UTC, which is India time minus 5:30.)

**D. Show the Join button on the site**
In `config.js` set `telegramUrl: "https://t.me/solwords"` and upload again.
The "coming soon" text is replaced by **✈️ Join on Telegram**.

**WhatsApp Channel too?** WhatsApp → Updates → Channels → + → create it, then paste its link into
`whatsappUrl` in `config.js`. WhatsApp has no free auto-posting, so forward the Telegram message there yourself.

Preview the message any time: `node scripts/post-telegram.mjs` (prints it, doesn't post).

Visitors can also tap **📲 Add to home screen** (Android/Chrome) or **Share → Add to Home Screen** (iPhone)
to install it like an app.

## Adding more words

Copy any `{ ... }` block in `words.js`, paste it at the end, edit the fields, upload again.
The site picks them up automatically. The day number is simply the position in the list.
