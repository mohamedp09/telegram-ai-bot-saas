import TelegramBot from 'node-telegram-bot-api';
import { config } from '../config';
import * as db from '../db/queries';
import { CONTEXT_MESSAGES_LIMIT } from '../lib/openai';
import { chat } from '../lib/openai';
import { checkCooldown, setCooldown } from '../lib/cooldown';

function getSystemPrompt(): string {
  const stored = db.getConfig('system_prompt');
  return stored ?? config.systemPrompt;
}

function hasBannedWord(text: string): boolean {
  const lower = text.toLowerCase();
  return config.bannedWords.some((word) => lower.includes(word));
}

export function registerChatHandler(bot: TelegramBot): void {
  bot.on('message', async (msg) => {
    const text = msg.text;
    const chatId = msg.chat.id;
    const userId = msg.from?.id;

    if (!text || !userId) return;

    // Ignore commands (handled by commands.ts)
    if (text.startsWith('/')) return;

    // Auto-ignore bots
    if (msg.from?.is_bot) return;

    if (db.isBanned(userId)) return;

    if (hasBannedWord(text)) {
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
      const reply = await chat(config.openaiApiKey, systemPrompt, recent, text);
      db.addMessage(userId, chatId, 'user', text);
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
}
