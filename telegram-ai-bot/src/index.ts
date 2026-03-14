import * as path from 'path';
import * as fs from 'fs';
import { runSetup } from './setup';

function hasValidEnv(): boolean {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return false;
  const content = fs.readFileSync(envPath, 'utf8');
  const hasToken = /BOT_TOKEN=.+/.test(content) && !/BOT_TOKEN=\s*$/.test(content);
  const hasOpenAI = /OPENAI_API_KEY=.+/.test(content) && !/OPENAI_API_KEY=\s*$/.test(content);
  const hasAdminId = /ADMIN_ID=\d+/.test(content);
  return hasToken && hasOpenAI && hasAdminId;
}

async function main(): Promise<void> {
  if (!hasValidEnv()) {
    console.log('First launch: running setup wizard...\n');
    const ran = await runSetup();
    if (ran) {
      console.log('\n✅ Done! Start the bot with: npm start');
      process.exit(0);
    }
  }

  const { config, isConfigured } = await import('./config');
  const { initDbAsync } = await import('./db');
  const { createBot } = await import('./bot');
  const { startAdminServer } = await import('./admin/server');

  if (!isConfigured()) {
    console.log('Missing required config in .env: BOT_TOKEN, OPENAI_API_KEY, ADMIN_ID');
    console.log('Run: npm run build && node dist/setup.js');
    process.exit(1);
  }

  await initDbAsync();
  startAdminServer();
  createBot();

  console.log('Bot is running. Press Ctrl+C to stop.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
