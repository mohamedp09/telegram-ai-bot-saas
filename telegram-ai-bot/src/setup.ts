import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';

const ENV_PATH = path.join(process.cwd(), '.env');

function question(rl: readline.Interface, prompt: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => resolve((answer || '').trim()));
  });
}

function writeEnv(env: Record<string, string>): void {
  const lines = Object.entries(env)
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
  fs.writeFileSync(ENV_PATH, lines + '\n', 'utf8');
}

export async function runSetup(): Promise<boolean> {
  if (fs.existsSync(ENV_PATH)) {
    const content = fs.readFileSync(ENV_PATH, 'utf8');
    const hasToken = /BOT_TOKEN=.+/.test(content) && !/BOT_TOKEN=\s*$/.test(content);
    const hasOpenAI = /OPENAI_API_KEY=.+/.test(content) && !/OPENAI_API_KEY=\s*$/.test(content);
    const hasAdminId = /ADMIN_ID=\d+/.test(content);
    if (hasToken && hasOpenAI && hasAdminId) {
      return false; // Already configured
    }
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.log('\n🤖 Telegram AI Bot — Setup Wizard\n');
  console.log('You will need:');
  console.log('  1. Telegram Bot Token — from @BotFather on Telegram');
  console.log('  2. OpenAI API Key — from platform.openai.com');
  console.log('  3. Your Telegram User ID — send /start to @userinfobot on Telegram\n');

  const botToken = await question(rl, 'Enter your BOT_TOKEN: ');
  const openaiKey = await question(rl, 'Enter your OPENAI_API_KEY: ');
  const adminId = await question(rl, 'Enter your ADMIN_ID (Telegram user ID): ');
  const adminPassword = await question(rl, 'Admin panel password (default: changeme): ') || 'changeme';

  rl.close();

  if (!botToken || !openaiKey || !adminId) {
    console.error('\n❌ BOT_TOKEN, OPENAI_API_KEY, and ADMIN_ID are required.');
    process.exit(1);
  }

  const env: Record<string, string> = {
    BOT_TOKEN: botToken,
    OPENAI_API_KEY: openaiKey,
    ADMIN_ID: adminId,
    ADMIN_PASSWORD: adminPassword,
    SYSTEM_PROMPT: 'You are a helpful, friendly AI assistant in a Telegram group. Be concise and helpful.',
    COOLDOWN_SECONDS: '10',
    RATE_LIMIT_PER_HOUR: '30',
    BANNED_WORDS: '',
    ADMIN_PORT: '3000',
  };

  writeEnv(env);
  console.log('\n✅ Configuration saved to .env');
  return true;
}

if (require.main === module) {
  runSetup()
    .then((ran) => {
      if (ran) console.log('\nStart the bot with: npm start');
      else console.log('\nAlready configured. Run: npm start');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
