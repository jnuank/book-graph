import { type SQLiteDatabase } from 'expo-sqlite';
import type { Kind, Note, Observation } from '../types';

type NoteRow = {
  id: string;
  kind: string;
  title: string;
  author: string;
  body: string;
  created_at: number;
  updated_at: number;
};

type ObsRow = {
  id: string;
  note_id: string;
  position: number;
  situation: string;
  who: string;
  mode: string;
  what: string;
  page: string;
  impact: string;
};

export async function loadAllNotes(db: SQLiteDatabase): Promise<Note[]> {
  const noteRows = await db.getAllAsync<NoteRow>('SELECT * FROM notes ORDER BY created_at ASC');
  const obsRows = await db.getAllAsync<ObsRow>(
    'SELECT * FROM observations ORDER BY note_id ASC, position ASC'
  );
  const obsByNote = new Map<string, Observation[]>();
  for (const r of obsRows) {
    const list = obsByNote.get(r.note_id) ?? [];
    list.push({
      id: r.id,
      situation: r.situation,
      who: r.who,
      mode: r.mode === 'paraphrase' ? 'paraphrase' : 'quote',
      what: r.what,
      page: r.page,
      impact: r.impact,
    });
    obsByNote.set(r.note_id, list);
  }
  return noteRows.map((r) => ({
    id: r.id,
    kind: r.kind === 'concept' ? ('concept' as Kind) : ('book' as Kind),
    title: r.title,
    author: r.author,
    body: r.body,
    obs: obsByNote.get(r.id) ?? [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

/**
 * The note array is the single source of truth (mirrors the in-memory model),
 * so persisting is a full replace rather than a diff — cheap at personal-library scale.
 */
export async function replaceAllNotes(db: SQLiteDatabase, notes: Note[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM observations');
    await db.runAsync('DELETE FROM notes');
    for (const n of notes) {
      await db.runAsync(
        'INSERT INTO notes (id, kind, title, author, body, created_at, updated_at) VALUES (?,?,?,?,?,?,?)',
        n.id,
        n.kind,
        n.title,
        n.author,
        n.body,
        n.createdAt,
        n.updatedAt
      );
      for (let i = 0; i < n.obs.length; i++) {
        const o = n.obs[i];
        await db.runAsync(
          `INSERT INTO observations
            (id, note_id, position, situation, who, mode, what, page, impact)
           VALUES (?,?,?,?,?,?,?,?,?)`,
          o.id,
          n.id,
          i,
          o.situation,
          o.who,
          o.mode,
          o.what,
          o.page,
          o.impact
        );
      }
    }
  });
}
