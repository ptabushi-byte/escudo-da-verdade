import { Note, Highlight, Bookmark, ReadingPlan, SearchHistoryItem, AiChatMessage } from '../types';
import { READING_PLANS } from '../data/plansData';

const NOTES_KEY = 'biblical_app_notes_v1';
const HIGHLIGHTS_KEY = 'biblical_app_highlights_v1';
const BOOKMARKS_KEY = 'biblical_app_bookmarks_v1';
const PLANS_KEY = 'biblical_app_plans_v1';
const SEARCH_HISTORY_KEY = 'biblical_app_search_history_v1';
const AI_CHAT_KEY = 'biblical_app_ai_chat_v1';
const DEVOTIONAL_VERSES_KEY = 'biblical_app_devotional_verses_v2';

export interface DevotionalVerseRef {
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
  devotionalTitle?: string;
  dateAdded?: string;
}

export class StorageService {
  // NOTES
  static getNotes(): Note[] {
    try {
      const data = localStorage.getItem(NOTES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error reading notes from storage', e);
      return [];
    }
  }

  static saveNote(note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Note {
    const notes = this.getNotes();
    const now = new Date().toISOString();

    if (note.id) {
      const index = notes.findIndex(n => n.id === note.id);
      if (index !== -1) {
        notes[index] = {
          ...notes[index],
          ...note,
          updatedAt: now
        };
        localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
        return notes[index];
      }
    }

    const newNote: Note = {
      id: note.id || `note_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title: note.title,
      content: note.content,
      bookId: note.bookId,
      bookName: note.bookName,
      chapterNumber: note.chapterNumber,
      verseNumber: note.verseNumber,
      tags: note.tags || ['Geral'],
      createdAt: now,
      updatedAt: now
    };

    notes.unshift(newNote);
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    return newNote;
  }

  static deleteNote(id: string): void {
    const notes = this.getNotes().filter(n => n.id !== id);
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }

  // HIGHLIGHTS
  static getHighlights(): Highlight[] {
    try {
      const data = localStorage.getItem(HIGHLIGHTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static toggleHighlight(bookId: string, chapterNumber: number, verseNumber: number, color: Highlight['color'] = 'yellow'): Highlight[] {
    const highlights = this.getHighlights();
    const existingIndex = highlights.findIndex(
      h => h.bookId === bookId && h.chapterNumber === chapterNumber && h.verseNumber === verseNumber
    );

    if (existingIndex !== -1) {
      if (highlights[existingIndex].color === color) {
        highlights.splice(existingIndex, 1);
      } else {
        highlights[existingIndex].color = color;
      }
    } else {
      highlights.push({
        id: `hl_${Date.now()}`,
        bookId,
        chapterNumber,
        verseNumber,
        color,
        createdAt: new Date().toISOString()
      });
    }

    localStorage.setItem(HIGHLIGHTS_KEY, JSON.stringify(highlights));
    return highlights;
  }

  // BOOKMARKS
  static getBookmarks(): Bookmark[] {
    try {
      const data = localStorage.getItem(BOOKMARKS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static toggleBookmark(bookId: string, bookName: string, chapterNumber: number, verseNumber?: number): Bookmark[] {
    const bookmarks = this.getBookmarks();
    const existingIndex = bookmarks.findIndex(
      b => b.bookId === bookId && b.chapterNumber === chapterNumber && b.verseNumber === verseNumber
    );

    if (existingIndex !== -1) {
      bookmarks.splice(existingIndex, 1);
    } else {
      bookmarks.unshift({
        id: `bm_${Date.now()}`,
        bookId,
        bookName,
        chapterNumber,
        verseNumber,
        createdAt: new Date().toISOString()
      });
    }

    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    return bookmarks;
  }

  // SEARCH HISTORY (Automatic Saving required)
  static getSearchHistory(): SearchHistoryItem[] {
    try {
      const data = localStorage.getItem(SEARCH_HISTORY_KEY);
      if (!data) return [
        { id: 'sh_1', term: 'amor', timestamp: new Date().toISOString(), resultsCount: 24 },
        { id: 'sh_2', term: 'fé', timestamp: new Date().toISOString(), resultsCount: 18 },
        { id: 'sh_3', term: 'graça', timestamp: new Date().toISOString(), resultsCount: 15 },
        { id: 'sh_4', term: 'paz', timestamp: new Date().toISOString(), resultsCount: 20 }
      ];
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static addSearchHistory(term: string, resultsCount: number): SearchHistoryItem[] {
    if (!term || term.trim().length < 2) return this.getSearchHistory();
    const cleanTerm = term.trim().toLowerCase();
    let history = this.getSearchHistory();

    // Remove duplicates
    history = history.filter(h => h.term.toLowerCase() !== cleanTerm);

    const newItem: SearchHistoryItem = {
      id: `sh_${Date.now()}`,
      term: cleanTerm,
      timestamp: new Date().toISOString(),
      resultsCount
    };

    history.unshift(newItem);
    // Keep top 30
    history = history.slice(0, 30);
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history));
    return history;
  }

  static clearSearchHistory(): void {
    localStorage.removeItem(SEARCH_HISTORY_KEY);
  }

  // READING PLANS PROGRESS
  static getReadingPlans(): ReadingPlan[] {
    try {
      const data = localStorage.getItem(PLANS_KEY);
      return data ? JSON.parse(data) : READING_PLANS;
    } catch {
      return READING_PLANS;
    }
  }

  static togglePlanDay(planId: string, dayNumber: number, noteContent?: string): ReadingPlan[] {
    const plans = this.getReadingPlans();
    const plan = plans.find(p => p.id === planId);
    if (!plan) return plans;

    const day = plan.days.find(d => d.dayNumber === dayNumber);
    if (day) {
      day.completed = !day.completed;
      day.completedAt = day.completed ? new Date().toISOString() : undefined;
      if (noteContent !== undefined) {
        day.notes = noteContent;
      }
      localStorage.setItem(PLANS_KEY, JSON.stringify(plans));
    }
    return plans;
  }

  // AI CHAT
  static getAiMessages(): AiChatMessage[] {
    try {
      const data = localStorage.getItem(AI_CHAT_KEY);
      if (!data) return [
        {
          id: 'welcome_1',
          role: 'assistant',
          content: 'Olá! Sou seu assistente de estudos bíblicos com IA Gemini. Como posso te ajudar hoje? Você pode tirar dúvidas teológicas, pedir explicações sobre o significado de palavras no grego/hebraico original ou pedir contextos históricos de passagens.',
          timestamp: new Date().toISOString(),
          suggestedFollowUps: [
            'O que significa "Metanoia" no Novo Testamento?',
            'Qual o contexto histórico do Sermão do Monte?',
            'Como aplicar Salmo 23 no meu dia a dia?'
          ]
        }
      ];
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static saveAiMessage(msg: AiChatMessage): AiChatMessage[] {
    const messages = this.getAiMessages();
    messages.push(msg);
    localStorage.setItem(AI_CHAT_KEY, JSON.stringify(messages));
    return messages;
  }

  static clearAiChat(): void {
    localStorage.removeItem(AI_CHAT_KEY);
  }

  // DEVOTIONAL VERSES (Automatic Blue Highlight)
  static getDevotionalVerses(): DevotionalVerseRef[] {
    try {
      const data = localStorage.getItem(DEVOTIONAL_VERSES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static registerDevotionalVerses(verses: { bookId: string; chapterNumber: number; verseNumber: number; devotionalTitle?: string }[]): DevotionalVerseRef[] {
    const list = this.getDevotionalVerses();
    const now = new Date().toISOString();

    verses.forEach(v => {
      const exists = list.some(item =>
        item.bookId === v.bookId &&
        item.chapterNumber === v.chapterNumber &&
        item.verseNumber === v.verseNumber
      );
      if (!exists) {
        list.push({
          bookId: v.bookId,
          chapterNumber: v.chapterNumber,
          verseNumber: v.verseNumber,
          devotionalTitle: v.devotionalTitle,
          dateAdded: now
        });
      }
    });

    localStorage.setItem(DEVOTIONAL_VERSES_KEY, JSON.stringify(list));
    return list;
  }

  static isDevotionalVerse(bookId: string, chapterNumber: number, verseNumber: number): DevotionalVerseRef | null {
    const list = this.getDevotionalVerses();
    const match = list.find(v =>
      v.bookId === bookId &&
      v.chapterNumber === chapterNumber &&
      v.verseNumber === verseNumber
    );
    return match || null;
  }
}
