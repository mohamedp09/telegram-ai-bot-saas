# Gumroad Product Listing

---

## PRODUCT NAME
**Telegram AI Bot SaaS Template — Plug & Play GPT-4 Bot**

---

## PRICE
**$19**

---

## DESCRIPTION

### Run a GPT-4 AI bot in your Telegram groups in under 5 minutes — no coding required.

Turn any Telegram group or channel into an AI-powered community. This template gives you a **production-ready bot** that answers questions, remembers context, and respects rate limits — with a **built-in admin panel** and a **setup wizard** that writes your config for you. Unzip, enter three keys, and you're live.

---

### What it does

- **Responds in groups and DMs** — Users send messages or use `/ask [question]` and get GPT-4o-mini replies.
- **Remembers context** — Last 10 messages per user so conversations stay coherent.
- **Custom personality** — Set a system prompt in the setup wizard or change it anytime in the admin panel or via Telegram.
- **Runs locally or on a VPS** — Node.js + SQLite. No cloud account except OpenAI. Your data stays in your control.

---

### Key features

**Bot commands**
- `/start` — Welcome message
- `/help` — List all commands
- `/ask [question]` — Ask the AI directly
- `/clear` — Clear your conversation history
- `/stats` — Usage stats (admin only)
- `/setprompt [text]` — Change AI personality (admin only)
- `/ban [user_id]` — Ban a user (admin only)
- `/unban [user_id]` — Unban a user (admin only)

**Admin panel (password-protected)**
- View total users, messages today, total messages
- See banned users and unban with one click
- Edit the system prompt live
- Browse recent conversations

**Safety & limits**
- **Rate limiting** — Max messages per user per hour (configurable)
- **Cooldown** — Minimum seconds between messages per user (configurable)
- **Banned words** — Comma-separated list; messages containing them are ignored
- **Ban/unban** — Admin-only moderation

**Setup wizard**
- On first launch, the bot asks for: Bot Token, OpenAI API Key, Admin ID, and optional admin password
- Writes your `.env` automatically — no manual file editing unless you want to

---

### Who it's for

- **Community admins** who want an AI assistant in their Telegram group without hiring a developer.
- **Developers** who want a clean, extendable codebase (TypeScript, SQLite, no lock-in) instead of building from scratch.
- **Indie makers** selling services or running paid groups and want to offer AI support or engagement.
- **Anyone** with Node.js 18+ who can copy three keys from Telegram and OpenAI — no coding required to go live.

---

### What's included

You get the full source and docs in a ZIP (no `node_modules` or `.env` — you run `npm install` once):

- **README.md** — Prerequisites, how to get Bot Token & OpenAI key, installation, all .env variables, troubleshooting, how to add the bot to a group.
- **.env.example** — Template with every variable explained.
- **FILE_SUMMARIES.md** — One-line purpose and main functions for every source file.
- **package.json, tsconfig.json, .gitignore**
- **src/** — TypeScript source:
  - `index.ts` — Entry point & first-launch setup check
  - `setup.ts` — Interactive setup wizard
  - `config.ts` — Env loading
  - **db/** — `index.ts`, `schema.ts`, `queries.ts` (SQLite via sql.js)
  - **lib/** — `openai.ts`, `cooldown.ts`
  - **bot/** — `index.ts`, `commands.ts`, `chatHandler.ts`
  - **admin/** — `server.ts`, `html.ts` (admin panel)
  - **types/** — `sql.js.d.ts`

**Setup time:** Under 5 minutes (install Node 18+, get Bot Token + OpenAI key + your Telegram ID, run `npm install` → `npm run build` → `npm start`, follow wizard).

---

### Requirements

- **Node.js 18+** (and npm, which comes with it)
- **Telegram Bot Token** — Free from [@BotFather](https://t.me/BotFather) on Telegram
- **OpenAI API Key** — From [platform.openai.com](https://platform.openai.com); billing enabled (GPT-4o-mini is low cost)
- **Your Telegram User ID** — Get it from [@userinfobot](https://t.me/userinfobot) (used as admin)

No database setup — SQLite runs out of the box. Works on Windows, macOS, and Linux (including VPS).

---

### License

MIT — use for personal or commercial projects, modify and resell as you like.

---

# ———————————————————————————
# SOCIAL POSTS
# ———————————————————————————

---

## 1. Tweet (X / Twitter)

**Option A (short):**
```
🤖 Launched: Telegram AI Bot SaaS Template — plug-and-play GPT-4 bot for groups.

✅ 8 commands + admin panel + rate limiting + setup wizard  
✅ Under 5 min setup, no coding  
✅ Node.js + TypeScript + SQLite  

$19 → [your-gumroad-link]
```

**Option B (punchy):**
```
Your Telegram group can have a GPT-4 bot in 5 minutes.

Template includes:
• AI chat with context
• Admin panel + ban/unban
• Rate limits + setup wizard
• Zero code to go live

$19. Link in bio. 👇
```

---

## 2. Reddit — r/SideProject

**Title:** Launched a Telegram AI Bot SaaS template — GPT-4 in your group in ~5 min (no code)

**Body:**

I built a **Telegram AI Bot SaaS template** you can run in under 5 minutes with no coding. It’s aimed at devs who want a clean codebase and at non-devs who just want to add an AI to their group.

**What it does:**
- GPT-4o-mini bot that replies in groups and DMs, with conversation context (last 10 messages per user).
- Commands: `/start`, `/help`, `/ask`, `/clear`, plus admin-only `/stats`, `/setprompt`, `/ban`, `/unban`.
- **Admin panel** (password-protected): stats, banned users with unban, edit system prompt, recent conversations.
- **Rate limiting** and cooldown so one user can’t spam.
- **Setup wizard** on first run: you enter Bot Token, OpenAI API key, and your Telegram ID — it writes `.env` for you.

**Stack:** Node.js 18+, TypeScript, SQLite (sql.js, no native deps), OpenAI API. No cloud DB — runs on your machine or any VPS.

**Requirements:** Node 18+, a Telegram bot token from BotFather, an OpenAI API key, and your Telegram user ID. That’s it. No coding to go live.

I’m selling it for **$19** on Gumroad as a one-time purchase (MIT license). If you want to see the repo structure or have questions, ask in the comments.

[Gumroad link]

---

## 3. Reddit — r/entrepreneur

**Title:** Selling a Telegram AI Bot template ($19) — add GPT-4 to any group in 5 minutes, no developer needed

**Body:**

I’ve been selling a **Telegram AI Bot SaaS template** for community owners and small SaaS founders who want an AI assistant in their Telegram group without hiring a dev.

**Why it sells:**
- **Fast setup** — Buyers get Bot Token (free from Telegram), OpenAI API key, and their Telegram ID. Run 3 commands, follow the setup wizard, bot is live. Under 5 minutes.
- **No coding** — The wizard creates the config file. Non-technical buyers can run it on a $5 VPS or their own computer.
- **Production-ready** — Rate limiting, cooldown, banned words, ban/unban, and a simple admin panel (stats, change AI personality, see recent chats). So it’s usable in real groups, not a toy.
- **Clear use cases** — Support bot for a community, engagement in paid groups, or a starter for a micro-SaaS around Telegram + AI.

**What they get:** Full TypeScript source (Node.js + SQLite), README with step-by-step setup and troubleshooting, .env template, and a file-by-file summary. One-time **$19**, MIT license so they can modify and resell.

If you’re in communities or small products and have thought about “we need a bot but don’t want to build it,” this is the kind of offer that fits. Happy to answer questions about positioning or tech in the comments.

[Gumroad link]
