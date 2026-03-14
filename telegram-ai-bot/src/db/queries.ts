import { getDb } from './index';

export interface User {
  id: number;
  username: string | null;
  first_seen: number;
  last_seen: number;
  message_count: number;
}

export interface MessageRow {
  id: number;
  user_id: number;
  chat_id: number;
  role: string;
  content: string;
  created_at: number;
}

export function upsertUser(userId: number, username: string | null): void {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  db.run(
    `INSERT INTO users (id, username, first_seen, last_seen, message_count)
    VALUES (?, ?, ?, ?, 1)
    ON CONFLICT(id) DO UPDATE SET
      username = excluded.username,
      last_seen = excluded.last_seen,
      message_count = message_count + 1`,
    userId,
    username ?? null,
    now,
    now
  );
}

export function addMessage(userId: number, chatId: number, role: 'user' | 'assistant' | 'system', content: string): void {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  db.run(
    `INSERT INTO messages (user_id, chat_id, role, content, created_at)
    VALUES (?, ?, ?, ?, ?)`,
    userId,
    chatId,
    role,
    content,
    now
  );
}

export function getRecentMessages(userId: number, chatId: number, limit: number = 10): MessageRow[] {
  const db = getDb();
  return db.all<MessageRow>(
    `SELECT id, user_id, chat_id, role, content, created_at
    FROM messages
    WHERE user_id = ? AND chat_id = ?
    ORDER BY created_at DESC
    LIMIT ?`,
    userId,
    chatId,
    limit
  );
}

export function clearUserHistory(userId: number, chatId: number): void {
  const db = getDb();
  db.run('DELETE FROM messages WHERE user_id = ? AND chat_id = ?', userId, chatId);
}

export function isBanned(userId: number): boolean {
  const db = getDb();
  const row = db.get<{ '1': number }>('SELECT 1 FROM banned_users WHERE user_id = ?', userId);
  return !!row;
}

export function banUser(userId: number, bannedBy?: number): void {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  db.run('INSERT OR REPLACE INTO banned_users (user_id, banned_at, banned_by) VALUES (?, ?, ?)', userId, now, bannedBy ?? null);
}

export function unbanUser(userId: number): void {
  const db = getDb();
  db.run('DELETE FROM banned_users WHERE user_id = ?', userId);
}

export function getBannedUsers(): { user_id: number; banned_at: number }[] {
  const db = getDb();
  return db.all<{ user_id: number; banned_at: number }>('SELECT user_id, banned_at FROM banned_users ORDER BY banned_at DESC');
}

export function getConfig(key: string): string | null {
  const db = getDb();
  const row = db.get<{ value: string }>('SELECT value FROM config WHERE key = ?', key);
  return row?.value ?? null;
}

export function setConfig(key: string, value: string): void {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  db.run(
    `INSERT INTO config (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    key,
    value,
    now
  );
}

export function getTotalUsers(): number {
  const db = getDb();
  const row = db.get<{ count: number }>('SELECT COUNT(*) as count FROM users');
  return row?.count ?? 0;
}

export function getMessagesToday(): number {
  const db = getDb();
  const startOfDay = Math.floor(new Date().setHours(0, 0, 0, 0) / 1000);
  const row = db.get<{ count: number }>('SELECT COUNT(*) as count FROM messages WHERE created_at >= ?', startOfDay);
  return row?.count ?? 0;
}

export function getTotalMessages(): number {
  const db = getDb();
  const row = db.get<{ count: number }>('SELECT COUNT(*) as count FROM messages');
  return row?.count ?? 0;
}

export function getMessageCountSince(userId: number, sinceTimestamp: number): number {
  const db = getDb();
  const row = db.get<{ count: number }>(
    'SELECT COUNT(*) as count FROM messages WHERE user_id = ? AND role = ? AND created_at >= ?',
    userId,
    'user',
    sinceTimestamp
  );
  return row?.count ?? 0;
}

export function getRecentConversations(limit: number = 20): { user_id: number; username: string | null; last_message: string; created_at: number }[] {
  const db = getDb();
  return db.all(
    `SELECT m.user_id, u.username, m.content as last_message, m.created_at
    FROM messages m
    JOIN users u ON u.id = m.user_id
    WHERE m.role = 'user' AND m.id = (
      SELECT id FROM messages WHERE user_id = m.user_id AND role = 'user' ORDER BY created_at DESC LIMIT 1
    )
    ORDER BY m.created_at DESC
    LIMIT ?`,
    limit
  );
}
