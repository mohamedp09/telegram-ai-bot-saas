# Telegram AI Bot — SaaS Template

A production-ready, plug-and-play Telegram bot powered by **OpenAI GPT-4o-mini**. Designed for communities, groups, and servers. Install in ~5 minutes with zero coding.

**Tech stack:** Node.js, TypeScript, SQLite, OpenAI API, simple HTML admin panel.

---

## Prerequisites

- **Node.js 18 or newer** — Required to run the bot.
  - Check your version: `node -v`
  - Download: [nodejs.org](https://nodejs.org/) (LTS recommended)
- **npm** — Comes with Node.js. Check: `npm -v`
- **Telegram account** — To create the bot and get your admin ID.
- **OpenAI account** — To get an API key for GPT-4o-mini.

---

## How to Get Your Telegram Bot Token

You get the bot token from **BotFather** on Telegram.

1. **Open Telegram** and search for **@BotFather** (official, with a blue checkmark).
2. **Start the chat** and send: `/newbot`
3. **Choose a display name** for your bot (e.g. "My Community AI"). This is what users see.
4. **Choose a username** for your bot. It must end in `bot` (e.g. `my_community_ai_bot`). BotFather will tell you if the name is taken.
5. **Copy the token** — BotFather will reply with a long string like:
   ```
   7123456789:AAHxYz...
   ```
   That is your **BOT_TOKEN**. Save it somewhere safe; you’ll paste it into the setup wizard or `.env`.

**Screenshot guide (what you’ll see):**

- **Step 1:** BotFather welcome message. Type `/newbot`.
- **Step 2:** “Alright, a new bot. How are we going to call it?” → Type the bot’s display name.
- **Step 3:** “Good. Now let’s choose a username…” → Type the username ending in `bot`.
- **Step 4:** BotFather sends “Done! Here is your token…” — the line starting with numbers and `:AAH...` is your **BOT_TOKEN**.

---

## How to Get Your OpenAI API Key

1. Go to [platform.openai.com](https://platform.openai.com) and sign in (or create an account).
2. Open **API keys**: in the sidebar click **API keys** (or go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)).
3. Click **“Create new secret key”**. Give it a name (e.g. “Telegram Bot”) and create it.
4. **Copy the key** immediately — it looks like `sk-proj-...` and is shown only once. That is your **OPENAI_API_KEY**.
5. Ensure you have **billing** set up (Settings → Billing) so the API can be used. Usage is charged per token (GPT-4o-mini is low cost).

---

## How to Get Your Telegram User ID (Admin ID)

You need your own Telegram user ID so the bot can recognize you as admin.

1. Open Telegram and search for **@userinfobot**.
2. Start the bot and send any message (e.g. `/start`).
3. The bot replies with your **Id** — a number like `123456789`. That is your **ADMIN_ID**.

---

## Installation

```bash
git clone <your-repo-url> telegram-ai-bot
cd telegram-ai-bot
npm install
npm run build
npm start
```

- **First launch:** If there is no `.env` (or required keys are missing), the **setup wizard** runs and will ask for:
  - **BOT_TOKEN** — from BotFather
  - **OPENAI_API_KEY** — from OpenAI
  - **ADMIN_ID** — from @userinfobot
  - **Admin panel password** — for the dashboard (optional; default: `changeme`)
- The wizard creates `.env` for you. When it finishes, run again:

```bash
npm start
```

The bot and the admin panel will start. Admin panel: **http://127.0.0.1:3000** (or the port set in `.env`).

---

## How to Add the Bot to a Group

1. **Create or open a Telegram group** where you are an admin.
2. Open the group → tap the group name at the top → **Add members** (or **Add users**).
3. **Search for your bot** by its username (e.g. `@my_community_ai_bot`) and add it.
4. **Grant permissions** (optional but recommended):
   - Group settings → **Administrators** → add your bot → enable **“Delete messages”** and **“Pin messages”** if you want it to manage spam; the bot works with default permissions too.
5. **Start using it:** Anyone can send messages or use `/ask [question]`. Use `/help` in the group to see all commands.

**Tip:** In groups, the bot replies in the same chat. For private chats, open the bot’s profile and tap **Start** first.

---

## Environment Variables (.env)

Copy `.env.example` to `.env` and fill in the values. All variables are explained below.

| Variable | Required | Description |
|----------|----------|-------------|
| **BOT_TOKEN** | Yes | Telegram bot token from [@BotFather](https://t.me/BotFather). Format: `123456789:AAH...` |
| **OPENAI_API_KEY** | Yes | OpenAI API key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys). Format: `sk-proj-...` |
| **ADMIN_ID** | Yes | Your Telegram user ID (numeric). Get it from [@userinfobot](https://t.me/userinfobot). Used for admin-only commands and access. |
| **ADMIN_PASSWORD** | No | Password for the web admin panel (http://127.0.0.1:3000). Default: `changeme` — change this in production. |
| **SYSTEM_PROMPT** | No | The “personality” or instructions for the AI (e.g. “You are a helpful assistant…”). You can also change this later in the admin panel or with `/setprompt`. |
| **COOLDOWN_SECONDS** | No | Minimum seconds between messages from the same user (reduces spam). Default: `10`. |
| **RATE_LIMIT_PER_HOUR** | No | Maximum number of messages per user per hour. Default: `30`. |
| **BANNED_WORDS** | No | Comma-separated list of words. Messages containing any of these are ignored. Example: `spam,scam,illegal`. Leave empty to allow all. |
| **ADMIN_PORT** | No | Port for the admin panel. Default: `3000`. |

---

## Commands

| Command | Description |
|--------|-------------|
| `/start` | Welcome message |
| `/help` | List all commands |
| `/ask [question]` | Ask the AI directly |
| `/clear` | Clear your conversation history |
| `/stats` | Usage stats (admin only) |
| `/setprompt [text]` | Change AI personality (admin only) |
| `/ban [user_id]` | Ban user from using the bot (admin only) |
| `/unban [user_id]` | Unban user (admin only) |

---

## Troubleshooting

- **“Missing required config” / “BOT_TOKEN, OPENAI_API_KEY, ADMIN_ID”**  
  Run the setup again: `node dist/setup.js`  
  Or create `.env` from `.env.example` and fill in all required variables.

- **Windows: native module build errors**  
  This project uses **sql.js** (pure JavaScript SQLite), so no Visual Studio or build tools are required. If you see errors about `node-gyp` or `better-sqlite3`, ensure you have the latest version of the template (it uses `sql.js`).

- **Bot doesn’t respond in a group**  
  Make sure the bot was added to the group and has not been removed. Try sending `/start` in the group. Check that the process is running (`npm start`) and that `BOT_TOKEN` in `.env` is correct.

- **“Invalid API key” or OpenAI errors**  
  Check `OPENAI_API_KEY` in `.env`. Ensure the key is active and you have billing enabled at [platform.openai.com](https://platform.openai.com).

- **Admin panel: “Unauthorized” or login doesn’t work**  
  Use the same password as in `ADMIN_PASSWORD` in `.env`. If you changed `.env`, restart the bot (`npm start`).

- **Port 3000 already in use**  
  Set another port in `.env`: `ADMIN_PORT=3001` (or any free port), then restart the bot.

---

## Project Structure

```
telegram-ai-bot/
├── src/
│   ├── index.ts          # Entry point, first-launch setup check
│   ├── setup.ts          # Setup wizard (interactive .env creation)
│   ├── config.ts        # Load and validate .env
│   ├── db/
│   ├── lib/
│   ├── bot/
│   └── admin/
├── data/                 # SQLite database (created at runtime)
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

---

## Scripts

| Script | Description |
|--------|-------------|
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the bot and admin panel |
| `npm run dev` | Run with ts-node (development) |
| `node dist/setup.js` | Run setup wizard only |

---

## License

MIT
