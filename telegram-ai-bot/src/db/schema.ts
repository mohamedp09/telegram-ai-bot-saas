import path from 'path';
import fs from 'fs';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'bot.db');

export interface Db {
  run(sql: string, ...params: (string | number | null)[]): void;
  get<T = Record<string, unknown>>(sql: string, ...params: (string | number | null)[]): T | undefined;
  all<T = Record<string, unknown>>(sql: string, ...params: (string | number | null)[]): T[];
}

type SqlJsDatabase = import('sql.js').Database;

let dbInstance: SqlJsDatabase | null = null;

function save(): void {
  if (!dbInstance) return;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const data = dbInstance.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function createWrapper(db: SqlJsDatabase): Db {
  return {
    run(sql: string, ...params: (string | number | null)[]): void {
      db.run(sql, params as (number | string | null)[]);
      save();
    },
    get<T = Record<string, unknown>>(sql: string, ...params: (string | number | null)[]): T | undefined {
      const stmt = db.prepare(sql);
      try {
        stmt.bind(params);
        if (stmt.step()) {
          const row = stmt.getAsObject();
          return row as T;
        }
        return undefined;
      } finally {
        stmt.free();
      }
    },
    all<T = Record<string, unknown>>(sql: string, ...params: (string | number | null)[]): T[] {
      const stmt = db.prepare(sql);
      const results: T[] = [];
      try {
        stmt.bind(params);
        while (stmt.step()) {
          results.push(stmt.getAsObject() as T);
        }
        return results;
      } finally {
        stmt.free();
      }
    },
  };
}

let wrapper: Db | null = null;

export async function initDb(): Promise<Db> {
  if (wrapper) return wrapper;

  const sqlJsPath = path.join(process.cwd(), 'node_modules', 'sql.js');
  const initSqlJs = require('sql.js').default || require('sql.js');
  const SQL = await initSqlJs({
    locateFile: (file: string) => path.join(sqlJsPath, 'dist', file),
  });

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(new Uint8Array(buffer));
  } else {
    dbInstance = new SQL.Database();
  }
  const db = dbInstance as SqlJsDatabase;

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT,
      first_seen INTEGER NOT NULL,
      last_seen INTEGER NOT NULL,
      message_count INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      chat_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS banned_users (
      user_id INTEGER PRIMARY KEY,
      banned_at INTEGER NOT NULL,
      banned_by INTEGER
    );

    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);

  try {
    db.run('CREATE INDEX IF NOT EXISTS idx_messages_user_chat ON messages(user_id, chat_id)');
  } catch {
    /* index may already exist */
  }
  try {
    db.run('CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at DESC)');
  } catch {
    /* index may already exist */
  }
  try {
    db.run('CREATE INDEX IF NOT EXISTS idx_messages_chat ON messages(chat_id, created_at DESC)');
  } catch {
    /* index may already exist */
  }

  save();
  wrapper = createWrapper(db);
  return wrapper;
}

export function getDb(): Db {
  if (!wrapper) {
    throw new Error('Database not initialized. Call initDbAsync() first.');
  }
  return wrapper;
}
