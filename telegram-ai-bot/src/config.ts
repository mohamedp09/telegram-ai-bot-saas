import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required env: ${key}`);
  }
  return value;
}

function getEnvOptional(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue;
}

function getEnvNumber(key: string, defaultValue: number): number {
  const raw = process.env[key];
  if (raw === undefined || raw === '') return defaultValue;
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return defaultValue;
  return n;
}

export const config = {
  botToken: getEnvOptional('BOT_TOKEN', ''),
  openaiApiKey: getEnvOptional('OPENAI_API_KEY', ''),
  adminId: getEnvNumber('ADMIN_ID', 0),
  adminPassword: getEnvOptional('ADMIN_PASSWORD', 'changeme'),
  systemPrompt: getEnvOptional('SYSTEM_PROMPT', 'You are a helpful, friendly AI assistant in a Telegram group. Be concise and helpful.'),
  cooldownSeconds: getEnvNumber('COOLDOWN_SECONDS', 10),
  rateLimitPerHour: getEnvNumber('RATE_LIMIT_PER_HOUR', 30),
  bannedWords: getEnvOptional('BANNED_WORDS', '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
  adminPort: getEnvNumber('ADMIN_PORT', 3000),
};

export function isConfigured(): boolean {
  return !!(config.botToken && config.openaiApiKey && config.adminId);
}
