export type Testament = 'VT' | 'NT';

export type BookCategory = 
  | 'Pentateuco'
  | 'Históricos'
  | 'Poéticos e Sabedoria'
  | 'Profetas Maiores'
  | 'Profetas Menores'
  | 'Evangelhos'
  | 'História da Igreja'
  | 'Cartas Paulinas'
  | 'Cartas Gerais'
  | 'Revelação';

export interface Book {
  id: string;
  name: string;
  abbrev: string;
  testament: Testament;
  category: BookCategory;
  chaptersCount: number;
}

export interface Verse {
  number: number;
  text: string;
}

export interface Chapter {
  bookId: string;
  bookName: string;
  chapterNumber: number;
  verses: Verse[];
}

export interface Highlight {
  id: string;
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  color: 'yellow' | 'blue' | 'green' | 'pink' | 'purple';
  createdAt: string;
}

export interface Bookmark {
  id: string;
  bookId: string;
  bookName: string;
  chapterNumber: number;
  verseNumber?: number;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  bookId?: string;
  bookName?: string;
  chapterNumber?: number;
  verseNumber?: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DailyDevotional {
  id: string;
  date: string;
  title: string;
  theme: string;
  keyVerse: {
    reference: string;
    text: string;
  };
  passageText?: string;
  teaching: string;
  reflectionPoints: string[];
  practicalApplication: string;
  prayer: string;
}

export interface ReadingDay {
  dayNumber: number;
  title: string;
  passages: string[]; // e.g. ["Gênesis 1-3", "Salmos 1"]
  completed: boolean;
  notes?: string;
  completedAt?: string;
}

export interface ReadingPlan {
  id: string;
  title: string;
  description: string;
  category: string;
  durationDays: number;
  iconName: string;
  color: string;
  days: ReadingDay[];
}

export interface SearchHistoryItem {
  id: string;
  term: string;
  timestamp: string;
  resultsCount: number;
}

export interface SearchResult {
  bookId: string;
  bookName: string;
  chapterNumber: number;
  verseNumber: number;
  text: string;
  matchSnippet: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: string[];
  suggestedFollowUps?: string[];
}
