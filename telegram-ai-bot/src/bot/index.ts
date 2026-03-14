import TelegramBot from 'node-telegram-bot-api';
import { config } from '../config';
import { registerCommands } from './commands';
import { registerChatHandler } from './chatHandler';

export function createBot(): TelegramBot {
  const bot = new TelegramBot(config.botToken, { polling: true });
  registerCommands(bot);
  registerChatHandler(bot);
  return bot;
}
