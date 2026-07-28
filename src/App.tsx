import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DevotionalView } from './components/DevotionalView';
import { BibleReader } from './components/BibleReader';
import { ReadingPlansView } from './components/ReadingPlansView';
import { NotesView } from './components/NotesView';
import { AiDoubtAssistant } from './components/AiDoubtAssistant';
import { SearchSidebar } from './components/SearchSidebar';
import { StorageService } from './services/storageService';
import { TODAY_DEVOTIONAL, CATEGORY_DEVOTIONALS } from './data/devotionalsData';
import { parseReferenceToLocations } from './utils/verseParser';
import { Note } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'devotional' | 'bible' | 'plans' | 'notes' | 'ai'>('devotional');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);

  // Navigation targets for Bible Reader
  const [targetBookId, setTargetBookId] = useState<string>('sl');
  const [targetChapter, setTargetChapter] = useState<number>(23);
  const [targetVerse, setTargetVerse] = useState<number | undefined>(undefined);

  // AI Assistant Context targets
  const [aiQuestion, setAiQuestion] = useState<string | undefined>(undefined);
  const [aiContext, setAiContext] = useState<string | undefined>(undefined);

  useEffect(() => {
    refreshNotes();

    // Register initial default devotional verses in storage for blue highlight
    const allDevs = [TODAY_DEVOTIONAL, ...Object.values(CATEGORY_DEVOTIONALS)];
    allDevs.forEach(dev => {
      const locations = parseReferenceToLocations(dev.keyVerse.reference);
      if (locations.length > 0) {
        StorageService.registerDevotionalVerses(
          locations.map(loc => ({
            bookId: loc.bookId,
            chapterNumber: loc.chapterNumber,
            verseNumber: loc.verseNumber,
            devotionalTitle: dev.title
          }))
        );
      }
    });
  }, []);

  const refreshNotes = () => {
    const loadedNotes = StorageService.getNotes();
    setNotes(loadedNotes);
  };

  const handleAddNote = (newNote: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    StorageService.saveNote(newNote);
    refreshNotes();
  };

  const handleNavigateToPassage = (bookId: string, chapterNumber: number, verseNumber?: number) => {
    setTargetBookId(bookId);
    setTargetChapter(chapterNumber);
    setTargetVerse(verseNumber);
    setActiveTab('bible');
  };

  const handleAskAiAboutPassage = (question: string, contextPassage?: string) => {
    setAiQuestion(question);
    setAiContext(contextPassage);
    setActiveTab('ai');
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 font-sans flex flex-col antialiased selection:bg-amber-200 selection:text-amber-950">
      
      {/* App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        toggleSearchSidebar={() => setIsSearchOpen(true)}
        notesCount={notes.length}
        streakDays={5}
      />

      {/* Lateral Search Sidebar */}
      <SearchSidebar
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigateToPassage={handleNavigateToPassage}
      />

      {/* Main Tab Content Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'devotional' && (
          <DevotionalView
            onAddNote={handleAddNote}
            onNavigateToPassage={handleNavigateToPassage}
          />
        )}

        {activeTab === 'bible' && (
          <BibleReader
            initialBookId={targetBookId}
            initialChapter={targetChapter}
            initialVerseNumber={targetVerse}
            onAddNote={handleAddNote}
            onAskAi={handleAskAiAboutPassage}
          />
        )}

        {activeTab === 'plans' && (
          <ReadingPlansView
            onAddNote={handleAddNote}
            onNavigateToPassage={handleNavigateToPassage}
          />
        )}

        {activeTab === 'notes' && (
          <NotesView
            notes={notes}
            onRefreshNotes={refreshNotes}
          />
        )}

        {activeTab === 'ai' && (
          <AiDoubtAssistant
            initialQuestion={aiQuestion}
            initialContextPassage={aiContext}
            onAddNote={handleAddNote}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 border-t border-stone-800 py-6 text-center text-xs">
        <p className="max-w-md mx-auto leading-relaxed">
          Devocional e Estudo Bíblico • Salmo 119:105: "Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho."
        </p>
      </footer>

    </div>
  );
}
