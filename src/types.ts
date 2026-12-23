export type BlockType =
  | 'paragraph'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bullet'
  | 'number'
  | 'checklist'
  | 'quote'
  | 'divider'
  | 'image'
  | 'voice';

export interface Block {
  id: string;
  type: BlockType;
  text: string;
  checked?: boolean;
  format?: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strike?: boolean;
  };
}

export interface Tag {
  name: string;
  color?: string;
  createdAt: number;
}

export interface Note {
  id: string;
  title: string;
  blocks: Block[];
  tags: string[];
  pinned: boolean;
  images: string[];
  voiceTranscript: string;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
}

export type ThemePreference = 'system' | 'light' | 'dark';
export type TextStylePref = 'small' | 'default' | 'large' | 'xlarge';

export interface Settings {
  theme: ThemePreference;
  textSize: TextStylePref;
  voiceLanguage: string;
  voiceLanguageLabel: string;
  viewedWelcome: boolean;
}

export interface BackupFile {
  app: string;
  version: number;
  exportedAt: number;
  notes: Note[];
  tags: Tag[];
}

export type NoteSort =
  | 'updated'
  | 'created'
  | 'title'
  | 'pinned';

export type NoteFilter = {
  type: 'all' | 'pinned' | 'images' | 'voice' | 'tag' | 'date';
  tag?: string;
  date?: 'today' | 'week' | 'month' | 'custom';
  from?: number;
  to?: number;
};