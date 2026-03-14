# File summaries

One-line overview of each source file: purpose and main functions.

---

## ✅ FILE: `src/index.ts`  
**📝 PURPOSE:** Application entry point. Checks for `.env` on startup; runs the setup wizard on first launch, then loads config, initializes the database, starts the admin server, and creates the Telegram bot.  
**🔧 KEY FUNCTIONS:**  
- `hasValidEnv()` — Returns whether `.env` exists and has BOT_TOKEN, OPENAI_API_KEY, ADMIN_ID  
- `main()` — Async bootstrap: setup wizard if needed, then init DB, admin server, bot  

---

## ✅ FILE: `src/setup.ts`  
**📝 PURPOSE:** First-run setup wizard. Prompts for BOT_TOKEN, OPENAI_API_KEY, ADMIN_ID, and admin password, then writes a `.env` file. Can be run standalone via `node dist/setup.js`.  
**🔧 KEY FUNCTIONS:**  
- `question(rl, prompt)` — Prompts user for input via readline  
- `writeEnv(env)` — Writes env key-value pairs to `.env`  
- `runSetup()` — If config missing/incomplete, runs interactive prompts and saves `.env`; returns `true` if it wrote the file, `false` if already configured  

---

## ✅ FILE: `src/config.ts`  
**📝 PURPOSE:** Loads and parses `.env` and exposes a single `config` object and `isConfigured()` for the rest of the app.  
**🔧 KEY FUNCTIONS:**  
- `getEnv(key, defaultValue?)` — Required env var (throws if missing)  
- `getEnvOptional(key, defaultValue)` — Optional env with default  
- `getEnvNumber(key, defaultValue)` — Numeric env (e.g. ADMIN_ID, COOLDOWN_SECONDS)  
- `config` — Object with botToken, openaiApiKey, adminId, adminPassword, systemPrompt, cooldownSeconds, rateLimitPerHour, bannedWords, adminPort  
- `isConfigured()` — True if BOT_TOKEN, OPENAI_API_KEY, and ADMIN_ID are set  

---

## ✅ FILE: `src/db/index.ts`  
**📝 PURPOSE:** Database singleton and async initialization. Exposes the shared DB instance after `initDbAsync()` is called.  
**🔧 KEY FUNCTIONS:**  
- `initDbAsync()` — Calls schema’s `initDb()`, stores result, returns the Db wrapper  
- `getDb()` — Returns the current Db; throws if not yet initialized  
- Re-exports from `./schema` (Db type, initDb, getDb from schema)  

---

## ✅ FILE: `src/db/schema.ts`  
**📝 PURPOSE:** SQLite setup using sql.js: loads or creates `data/bot.db`, creates tables and indexes, and exposes a small wrapper API (run/get/all) that persists to file after each write.  
**🔧 KEY FUNCTIONS:**  
- `save()` — Exports the in-memory DB to `data/bot.db`  
- `createWrapper(db)` — Builds a Db with `run(sql, ...params)`, `get(sql, ...params)`, `all(sql, ...params)` (each run triggers save)  
- `initDb()` — Async: loads sql.js, loads or creates DB file, runs CREATE TABLE/INDEX, returns the wrapper  
- `getDb()` — Returns the wrapper; throws if `initDb()` hasn’t been called  

---

## ✅ FILE: `src/db/queries.ts`  
**📝 PURPOSE:** All database access for the bot and admin panel. Uses the Db from `db/index` to run parameterized SQL.  
**🔧 KEY FUNCTIONS:**  
- `upsertUser(userId, username)` — Insert or update user and bump message_count  
- `addMessage(userId, chatId, role, content)` — Append one message row  
- `getRecentMessages(userId, chatId, limit)` — Last N messages for context  
- `clearUserHistory(userId, chatId)` — Delete messages for that user/chat  
- `isBanned(userId)` — Whether user is in banned_users  
- `banUser(userId, bannedBy?)`, `unbanUser(userId)` — Ban/unban  
- `getBannedUsers()` — List banned user_id and banned_at  
- `getConfig(key)`, `setConfig(key, value)` — Key-value config (e.g. system_prompt)  
- `getTotalUsers()`, `getMessagesToday()`, `getTotalMessages()` — Stats for admin  
- `getMessageCountSince(userId, sinceTimestamp)` — User message count in a time window (rate limit)  
- `getRecentConversations(limit)` — Recent user conversations for admin panel  

---

## ✅ FILE: `src/lib/openai.ts`  
**📝 PURPOSE:** OpenAI GPT-4o-mini integration. Builds chat messages from system prompt + recent history + new user message, then calls the API and returns the assistant reply.  
**🔧 KEY FUNCTIONS:**  
- `buildMessages(systemPrompt, recentMessages, userMessage)` — Returns array of ChatCompletionMessageParam (system + reversed recent + user)  
- `chat(apiKey, systemPrompt, recentMessages, userMessage)` — Calls completions API, returns reply text or throws  
- `CONTEXT_MESSAGES_LIMIT` — Constant (10) for how many recent messages to include  

---

## ✅ FILE: `src/lib/cooldown.ts`  
**📝 PURPOSE:** Per-user cooldown so the same user can’t spam messages. In-memory only (resets on restart).  
**🔧 KEY FUNCTIONS:**  
- `checkCooldown(userId, cooldownSeconds)` — Returns `{ allowed, waitSeconds? }`  
- `setCooldown(userId)` — Records current time as last message time for that user  

---

## ✅ FILE: `src/bot/index.ts`  
**📝 PURPOSE:** Creates the Telegram bot instance, enables polling, and registers all command and message handlers.  
**🔧 KEY FUNCTIONS:**  
- `createBot()` — New TelegramBot with config.botToken, calls `registerCommands(bot)` and `registerChatHandler(bot)`, returns the bot  

---

## ✅ FILE: `src/bot/commands.ts`  
**📝 PURPOSE:** Registers all slash commands and their handlers: /start, /help, /ask, /clear, /stats, /setprompt, /ban, /unban. Enforces admin checks, bans, cooldown, rate limit, and banned-words filter for /ask.  
**🔧 KEY FUNCTIONS:**  
- `isAdmin(userId)` — Whether userId equals config.adminId  
- `hasBannedWord(text)` — Whether text contains any config.bannedWords  
- `getSystemPrompt()` — DB system_prompt or config.systemPrompt  
- `registerCommands(bot)` — bot.onText for each command; /ask calls OpenAI and saves messages  

---

## ✅ FILE: `src/bot/chatHandler.ts`  
**📝 PURPOSE:** Handles non-command messages: runs the same safety checks (banned, banned words, cooldown, rate limit), then sends the message to OpenAI and replies in the chat.  
**🔧 KEY FUNCTIONS:**  
- `getSystemPrompt()` — Same as in commands (DB or config)  
- `hasBannedWord(text)` — Same as in commands  
- `registerChatHandler(bot)` — bot.on('message', …): skip commands and bots; otherwise same flow as /ask (context, chat, save, edit/send reply)  

---

## ✅ FILE: `src/admin/server.ts`  
**📝 PURPOSE:** HTTP server for the admin panel (port from config). Serves login page, dashboard HTML, and JSON APIs for stats, banned users, prompt, and conversations. Auth via password (cookie, query token, or Bearer).  
**🔧 KEY FUNCTIONS:**  
- `parseBody(req)` — Parses application/x-www-form-urlencoded body into a key-value object  
- `requireAuth(req)` — (Unused name in code; auth is done inline via cookie/query/Bearer vs config.adminPassword)  
- `startAdminServer()` — createServer: GET/POST /login, auth check, GET/POST /api/stats, /api/banned, /api/prompt, /api/conversations, GET / → dashboard HTML; listen on ADMIN_PORT  

---

## ✅ FILE: `src/admin/html.ts`  
**📝 PURPOSE:** Returns the full HTML for the admin UI: login page (with optional “login failed” message) or dashboard page (stats, system prompt form, banned users table, recent conversations). Includes inline CSS and JS that call the admin API.  
**🔧 KEY FUNCTIONS:**  
- `getAdminHtml(opts)` — opts: loginRequired, loginFailed, token; returns either login HTML or dashboard HTML with embedded script (api(), loadStats, loadPrompt, loadBanned, loadConversations, prompt form submit, refresh interval)  

---

## ✅ FILE: `src/types/sql.js.d.ts`  
**📝 PURPOSE:** TypeScript declarations for the `sql.js` module so the DB layer type-checks without @types/sql.js.  
**🔧 KEY FUNCTIONS:**  
- Declares module `'sql.js'`: BindParams, Statement (bind, step, getAsObject, free), Database (constructor, run, exec, prepare, export, close), SqlJsStatic, default initSqlJs(config?)  

---

*Generated for the Telegram AI Bot SaaS template.*
