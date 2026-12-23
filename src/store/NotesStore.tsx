import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BackupFile, Note, Tag } from '../types';
import { seedNotes, seedTags } from '../data/seed';
import { uid } from '../utils/format';

const NOTES_KEY = 'localNotes.notes.v1';
const TAGS_KEY = 'localNotes.tags.v1';

interface State {
  notes: Note[];
  tags: Tag[];
  hydrated: boolean;
  lastSavedAt: number | null;
}

type Action =
  | { type: 'hydrate'; notes: Note[]; tags: Tag[] }
  | { type: 'upsertNote'; note: Note }
  | { type: 'createNote'; note: Note }
  | { type: 'deleteNotes'; ids: string[] }
  | { type: 'restoreNotes'; ids: string[] }
  | { type: 'purgeNotes'; ids: string[] }
  | { type: 'emptyTrash' }
  | { type: 'togglePin'; id: string }
  | { type: 'setPinned'; ids: string[]; pinned: boolean }
  | { type: 'updateTags'; id: string; tags: string[] }
  | { type: 'addTag'; tag: Tag }
  | { type: 'renameTag'; old: string; name: string; color?: string }
  | { type: 'deleteTag'; name: string }
  | { type: 'import'; backup: BackupFile }
  | { type: 'markSaved' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return { ...state, notes: action.notes, tags: action.tags, hydrated: true };
    case 'createNote': {
      const rest = state.notes.filter((n) => n.id !== action.note.id);
      return { ...state, notes: [action.note, ...rest], lastSavedAt: Date.now() };
    }
    case 'upsertNote': {
      const exists = state.notes.some((n) => n.id === action.note.id);
      const notes = exists
        ? state.notes.map((n) => (n.id === action.note.id ? action.note : n))
        : [action.note, ...state.notes];
      return { ...state, notes, lastSavedAt: Date.now() };
    }
    case 'deleteNotes':
      return {
        ...state,
        notes: state.notes.map((n) =>
          action.ids.includes(n.id) && !n.deletedAt
            ? { ...n, deletedAt: Date.now() }
            : n
        ),
        lastSavedAt: Date.now(),
      };
    case 'restoreNotes':
      return {
        ...state,
        notes: state.notes.map((n) =>
          action.ids.includes(n.id) ? { ...n, deletedAt: undefined } : n
        ),
        lastSavedAt: Date.now(),
      };
    case 'purgeNotes':
      return { ...state, notes: state.notes.filter((n) => !action.ids.includes(n.id)), lastSavedAt: Date.now() };
    case 'emptyTrash':
      return { ...state, notes: state.notes.filter((n) => !n.deletedAt), lastSavedAt: Date.now() };
    case 'togglePin':
      return {
        ...state,
        notes: state.notes.map((n) => (n.id === action.id ? { ...n, pinned: !n.pinned } : n)),
        lastSavedAt: Date.now(),
      };
    case 'setPinned':
      return {
        ...state,
        notes: state.notes.map((n) =>
          action.ids.includes(n.id) ? { ...n, pinned: action.pinned } : n
        ),
        lastSavedAt: Date.now(),
      };
    case 'updateTags':
      return {
        ...state,
        notes: state.notes.map((n) => (n.id === action.id ? { ...n, tags: action.tags } : n)),
        lastSavedAt: Date.now(),
      };
    case 'addTag':
      if (state.tags.some((t) => t.name === action.tag.name)) return state;
      return { ...state, tags: [...state.tags, action.tag], lastSavedAt: Date.now() };
    case 'renameTag':
      return {
        ...state,
        tags: state.tags.map((t) =>
          t.name === action.old ? { ...t, name: action.name, color: action.color ?? t.color } : t
        ),
        notes: state.notes.map((n) =>
          n.tags.includes(action.old)
            ? { ...n, tags: n.tags.map((t) => (t === action.old ? action.name : t)) }
            : n
        ),
        lastSavedAt: Date.now(),
      };
    case 'deleteTag':
      return {
        ...state,
        tags: state.tags.filter((t) => t.name !== action.name),
        notes: state.notes.map((n) =>
          n.tags.includes(action.name)
            ? { ...n, tags: n.tags.filter((t) => t !== action.name) }
            : n
        ),
        lastSavedAt: Date.now(),
      };
    case 'import': {
      const seen = new Map<string, Note>();
      state.notes.forEach((n) => seen.set(n.id, n));
      if (action.backup.notes) {
        action.backup.notes.forEach((n) => {
          if (!seen.has(n.id)) seen.set(n.id, { ...n, updatedAt: Date.now() });
        });
      }
      const mergedTags = [...state.tags];
      if (action.backup.tags) {
        action.backup.tags.forEach((t) => {
          if (!mergedTags.some((mt) => mt.name === t.name)) mergedTags.push(t);
        });
      }
      return {
        ...state,
        notes: Array.from(seen.values()),
        tags: mergedTags,
        lastSavedAt: Date.now(),
      };
    }
    case 'markSaved':
      return { ...state, lastSavedAt: Date.now() };
    default:
      return state;
  }
}

interface NotesContextValue {
  notes: Note[];
  tags: Tag[];
  hydrated: boolean;
  lastSavedAt: number | null;
  dispatch: React.Dispatch<Action>;
  createNote: (partial?: Partial<Note>) => Note;
  duplicateNote: (id: string) => void;
}

const NotesContext = createContext<NotesContextValue | undefined>(undefined);

export function NotesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    notes: [],
    tags: [],
    hydrated: false,
    lastSavedAt: null,
  });

  useEffect(() => {
    (async () => {
      try {
        const [notesRaw, tagsRaw] = await Promise.all([
          AsyncStorage.getItem(NOTES_KEY),
          AsyncStorage.getItem(TAGS_KEY),
        ]);
        const notes = notesRaw ? (JSON.parse(notesRaw) as Note[]) : seedNotes;
        const tags = tagsRaw ? (JSON.parse(tagsRaw) as Tag[]) : seedTags;
        dispatch({ type: 'hydrate', notes, tags });
      } catch {
        dispatch({ type: 'hydrate', notes: seedNotes, tags: seedTags });
      }
    })();
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const debounce = setTimeout(() => {
      AsyncStorage.setItem(NOTES_KEY, JSON.stringify(state.notes)).catch(() => {});
      AsyncStorage.setItem(TAGS_KEY, JSON.stringify(state.tags)).catch(() => {});
    }, 250);
    return () => clearTimeout(debounce);
  }, [state.notes, state.tags, state.hydrated]);

  const value = useMemo<NotesContextValue>(() => {
    const createNote: NotesContextValue['createNote'] = (partial) => {
      const ts = Date.now();
      const note: Note = {
        id: uid(),
        title: '',
        blocks: [{ id: uid(), type: 'paragraph', text: '' }],
        tags: [],
        pinned: false,
        images: [],
        voiceTranscript: '',
        createdAt: ts,
        updatedAt: ts,
        ...partial,
      };
      dispatch({ type: 'createNote', note });
      return note;
    };
    const duplicateNote = (id: string) => {
      const src = state.notes.find((n) => n.id === id);
      if (!src) return;
      const ts = Date.now();
      const copy: Note = {
        ...src,
        id: uid(),
        title: src.title ? `${src.title} Copy` : src.title,
        pinned: false,
        deletedAt: undefined,
        createdAt: ts,
        updatedAt: ts,
        blocks: src.blocks.map((b) => ({ ...b, id: uid() })),
      };
      dispatch({ type: 'createNote', note: copy });
    };
    return { ...state, dispatch, createNote, duplicateNote };
  }, [state]);

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes(): NotesContextValue {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotes must be used within NotesProvider');
  return ctx;
}

export function buildBackup(notes: Note[], tags: Tag[]): BackupFile {
  return {
    app: 'local-notes',
    version: 1,
    exportedAt: Date.now(),
    notes,
    tags,
  };
}