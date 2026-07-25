import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import type { Kind, Note } from '../types';
import { loadAllNotes, replaceAllNotes } from '../db/notesRepo';
import { uid } from '../lib/id';
import { newObservation } from '../lib/observation';

const AUTOSAVE_DELAY_MS = 500;

type NotesContextValue = {
  notes: Note[];
  ready: boolean;
  saveFailed: boolean;
  createNote: (kind: Kind, title?: string) => Note;
  updateNote: (note: Note) => void;
  deleteNote: (id: string) => void;
};

const NotesContext = createContext<NotesContextValue | null>(null);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [notes, setNotes] = useState<Note[]>([]);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadAllNotes(db).then((loaded) => {
      if (cancelled) return;
      setNotes(loaded);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [db]);

  useEffect(() => {
    if (!ready) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      replaceAllNotes(db, notes)
        .then(() => setSaveFailed(false))
        .catch(() => setSaveFailed(true));
    }, AUTOSAVE_DELAY_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [notes, ready, db]);

  const createNote = useCallback((kind: Kind, title = ''): Note => {
    const now = Date.now();
    const note: Note = {
      id: uid(),
      kind,
      title,
      author: '',
      body: '',
      obs: kind === 'book' ? [newObservation()] : [],
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [...prev, note]);
    return note;
  }, []);

  const updateNote = useCallback((next: Note) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === next.id ? { ...next, updatedAt: Date.now() } : n))
    );
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <NotesContext.Provider value={{ notes, ready, saveFailed, createNote, updateNote, deleteNote }}>
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes(): NotesContextValue {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotes must be used within NotesProvider');
  return ctx;
}
