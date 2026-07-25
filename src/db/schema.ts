import { type SQLiteDatabase } from 'expo-sqlite';

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY NOT NULL,
      kind TEXT NOT NULL,
      title TEXT NOT NULL DEFAULT '',
      author TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS observations (
      id TEXT PRIMARY KEY NOT NULL,
      note_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      position INTEGER NOT NULL,
      situation TEXT NOT NULL DEFAULT '',
      who TEXT NOT NULL DEFAULT '',
      mode TEXT NOT NULL DEFAULT 'quote',
      what TEXT NOT NULL DEFAULT '',
      page TEXT NOT NULL DEFAULT '',
      impact TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS idx_observations_note_id ON observations(note_id);
  `);
}
