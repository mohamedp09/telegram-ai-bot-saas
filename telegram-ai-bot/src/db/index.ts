import { initDb, getDb as getDbSchema, Db } from './schema';

let db: Db | null = null;

export async function initDbAsync(): Promise<Db> {
  db = await initDb();
  return db;
}

export function getDb(): Db {
  if (!db) {
    throw new Error('Database not initialized. Call initDbAsync() first.');
  }
  return db;
}

export * from './schema';
