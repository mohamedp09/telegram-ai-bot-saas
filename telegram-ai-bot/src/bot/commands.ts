import TelegramBot from 'node-telegram-bot-api';
import { config } from '../config';
import * as db from '../db/queries';
import { CONTEXT_MESSAGES_LIMIT } from '../lib/openai';
import { chat } from '../lib/openai';
import { checkCooldown, setCooldown } from '../lib/cooldown';

const HELP_TEXT = `🤖 *Bot Commands*

/start - Welcome & get started
/help - Show this help
/ask [question] - Ask the AI directly
/clear - Clear your conversation history
/stats - Usage statistics (admin only)
/setprompt [text] - Change AI personality (admin only)
/ban [user_id] - Ban a user (admin only)
/unban [user_id] - Unban a user (admin only)`;

function isAdmin(userId: number): boolean {
  return userId === config.adminId;
}

function hasBannedWord(text: string): boolean {
  const lower = text.toLowerCase();
  return config.bannedWords.some((word) => lower.includes(word));
}

function getSystemPrompt(): string {
  const stored = db.getConfig('system_prompt');
  return stored ?? config.systemPrompt;
}

export function registerCommands(bot: TelegramBot): void {
  bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(
      chatId,
      `👋 Welcome! I'm your AI assistant powered by GPT-4.\n\n` +
        `• Send me any message and I'll respond.\n` +
        `• Use /ask [question] for a direct question.\n` +
        `• Use /help to see all commands.`,
      { parse_mode: 'Markdown' }
    );
  });

  bot.onText(/\/help/, (msg) => {
    bot.sendMessage(msg.chat.id, HELP_TEXT, { parse_mode: 'Markdown' });
  });

  bot.onText(/\/ask(?:\s+(.+))?/, async (msg, match) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;
    if (!userId) return;

    if (db.isBanned(userId)) {
      await bot.sendMessage(chatId, '⛔ You are not allowed to use this bot.');
      return;
    }

    const question = match?.[1]?.trim();
    if (!question) {
      await bot.sendMessage(chatId, 'Usage: /ask your question here');
      return;
    }

    if (hasBannedWord(question)) {
      await bot.sendMessage(chatId, 'Your message was not processed due to content policy.');
      return;
    }

    const cooldown = checkCooldown(userId, config.cooldownSeconds);
    if (!cooldown.allowed) {
      await bot.sendMessage(chatId, `Please wait ${cooldown.waitSeconds} seconds before sending another message.`);
      return;
    }

    const hourAgo = Math.floor(Date.now() / 1000) - 3600;
    if (db.getMessageCountSince(userId, hourAgo) >= config.rateLimitPerHour) {
      await bot.sendMessage(chatId, 'You have reached the hourly message limit. Try again later.');
      return;
    }

    db.upsertUser(userId, msg.from?.username ?? null);
    setCooldown(userId);

    const sent = await bot.sendMessage(chatId, '⏳ Thinking...');
    try {
      const recent = db.getRecentMessages(userId, chatId, CONTEXT_MESSAGES_LIMIT);
      const systemPrompt = getSystemPrompt();
      const reply = await chat(config.openaiApiKey, systemPrompt, recent, question);
      db.addMessage(userId, chatId, 'user', question);
      db.addMessage(userId, chatId, 'assistant', reply);
      await bot.editMessageText(reply, {
        chat_id: chatId,
        message_id: sent.message_id,
        parse_mode: 'Markdown',
      }).catch(() => bot.sendMessage(chatId, reply, { parse_mode: 'Markdown' }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      await bot.editMessageText(`❌ ${message}`, {
        chat_id: chatId,
        message_id: sent.message_id,
      }).catch(() => bot.sendMessage(chatId, `❌ ${message}`));
    }
  });

  bot.onText(/\/clear/, (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;
    if (!userId) return;
    db.clearUserHistory(userId, chatId);
    bot.sendMessage(chatId, '✅ Your conversation history has been cleared.');
  });

  bot.onText(/\/stats/, (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;
    if (!userId || !isAdmin(userId)) {
      bot.sendMessage(chatId, '⛔ Admin only.');
      return;
    }
    const totalUsers = db.getTotalUsers();
    const messagesToday = db.getMessagesToday();
    const totalMessages = db.getTotalMessages();
    bot.sendMessage(
      chatId,
      `📊 *Bot Stats*\n\n` +
        `👥 Total users: ${totalUsers}\n` +
        `📨 Messages today: ${messagesToday}\n` +
        `📬 Total messages: ${totalMessages}`,
      { parse_mode: 'Markdown' }
    );
  });

  bot.onText(/\/setprompt(?:\s+(.+))?/, async (msg, match) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;
    if (!userId || !isAdmin(userId)) {
      await bot.sendMessage(chatId, '⛔ Admin only.');
      return;
    }
    const text = match?.[1]?.trim();
    if (!text) {
      await bot.sendMessage(chatId, 'Usage: /setprompt Your new system prompt text');
      return;
    }
    db.setConfig('system_prompt', text);
    await bot.sendMessage(chatId, '✅ System prompt updated.');
  });

  bot.onText(/\/ban\s+(\d+)/, (msg, match) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;
    if (!userId || !isAdmin(userId)) {
      bot.sendMessage(chatId, '⛔ Admin only.');
      return;
    }
    const targetId = parseInt(match![1], 10);
    if (targetId === config.adminId) {
      bot.sendMessage(chatId, 'Cannot ban the admin.');
      return;
    }
    db.banUser(targetId, userId);
    bot.sendMessage(chatId, `✅ User ${targetId} has been banned.`);
  });

  bot.onText(/\/unban\s+(\d+)/, (msg, match) => {
    const chatId = msg.chat.id;
    const userId = msg.from?.id;
    if (!userId || !isAdmin(userId)) {
      bot.sendMessage(chatId, '⛔ Admin only.');
      return;
    }
    const targetId = parseInt(match![1], 10);
    db.unbanUser(targetId);
    bot.sendMessage(chatId, `✅ User ${targetId} has been unbanned.`);
  });
}
