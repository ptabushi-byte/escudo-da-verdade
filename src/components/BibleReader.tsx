import React, { useState, useEffect } from 'react';
import { BIBLE_BOOKS, getChapterVerses } from '../data/bibleData';
import { Book, Verse, Highlight, Bookmark, Note } from '../types';
import { StorageService } from '../services/storageService';
import {
  ChevronLeft, ChevronRight, Bookmark as BookmarkIcon,
  FileEdit, Bot, Copy, Check, BookOpen, ShieldCheck
} from 'lucide-react';

interface BibleReaderProps {
  initialBookId?: string;
  initialChapter?: number;
  initialVerseNumber?: number;
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onAskAi: (question: string, contextPassage?: string) => void;
}

export const BibleReader: React.FC<BibleReaderProps> = ({
  initialBookId = 'sl',
  initialChapter = 23,
  initialVerseNumber,
  onAddNote,
  onAskAi
}) => {
  const [selectedBook, setSelectedBook] = useState<Book>(
    BIBLE_BOOKS.find(b => b.id === initialBookId) || BIBLE_BOOKS[0]
  );
  const [currentChapter, setCurrentChapter] = useState<number>(initialChapter);
  const [verses, setVerses] = useState<Verse[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [selectedVerse, setSelectedVerse] = useState<Verse | null>(null);
  const [activeTestamentFilter, setActiveTestamentFilter] = useState<'ALL' | 'VT' | 'NT'>('ALL');
  const [showBookSelector, setShowBookSelector] = useState(false);
  const [copiedVerseNum, setCopiedVerseNum] = useState<number | null>(null);

  // Load chapter text and saved user annotations
  useEffect(() => {
    const chapterVerses = getChapterVerses(selectedBook.id, currentChapter);
    setVerses(chapterVerses);
    setHighlights(StorageService.getHighlights());
    setBookmarks(StorageService.getBookmarks());
  }, [selectedBook, currentChapter]);

  const handleBookChange = (book: Book) => {
    setSelectedBook(book);
    setCurrentChapter(1);
    setShowBookSelector(false);
  };

  const handleToggleHighlight = (verseNumber: number, color: Highlight['color'] = 'yellow') => {
    const updated = StorageService.toggleHighlight(selectedBook.id, currentChapter, verseNumber, color);
    setHighlights(updated);
  };

  const handleToggleBookmark = () => {
    const updated = StorageService.toggleBookmark(selectedBook.id, selectedBook.name, currentChapter);
    setBookmarks(updated);
  };

  const isBookmarked = bookmarks.some(
    b => b.bookId === selectedBook.id && b.chapterNumber === currentChapter
  );

  const getVerseHighlightColor = (verseNumber: number) => {
    const hl = highlights.find(
      h => h.bookId === selectedBook.id && h.chapterNumber === currentChapter && h.verseNumber === verseNumber
    );
    return hl ? hl.color : null;
  };

  const handleCopyVerse = (v: Verse) => {
    const text = `"${v.text}" — ${selectedBook.name} ${currentChapter}:${v.number}`;
    navigator.clipboard.writeText(text);
    setCopiedVerseNum(v.number);
    setTimeout(() => setCopiedVerseNum(null), 2000);
  };

  const filteredBooks = BIBLE_BOOKS.filter(b => {
    if (activeTestamentFilter === 'VT') return b.testament === 'VT';
    if (activeTestamentFilter === 'NT') return b.testament === 'NT';
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">

      {/* Reader Control Header Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#DCD7CC] shadow-2xs flex flex-wrap items-center justify-between gap-4">
        {/* Book & Chapter Selector Button */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowBookSelector(!showBookSelector)}
            className="flex items-center space-x-2 bg-[#5A5A40] hover:bg-[#4A4A35] text-white px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all"
          >
            <BookOpen className="w-4 h-4 text-amber-200" />
            <span>{selectedBook.name} {currentChapter}</span>
            <span className="text-amber-200 text-xs">▼</span>
          </button>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setCurrentChapter(Math.max(1, currentChapter - 1))}
              disabled={currentChapter <= 1}
              className="p-2 bg-[#F4F1EA] hover:bg-[#EAE5D9] disabled:opacity-40 text-[#2D2A26] rounded-sm text-xs font-medium border border-[#DCD7CC] transition-colors"
              title="Capítulo Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-[#5A5A40] font-bold uppercase tracking-wider px-2">
              {currentChapter} de {selectedBook.chaptersCount}
            </span>
            <button
              onClick={() => setCurrentChapter(Math.min(selectedBook.chaptersCount, currentChapter + 1))}
              disabled={currentChapter >= selectedBook.chaptersCount}
              className="p-2 bg-[#F4F1EA] hover:bg-[#EAE5D9] disabled:opacity-40 text-[#2D2A26] rounded-sm text-xs font-medium border border-[#DCD7CC] transition-colors"
              title="Próximo Capítulo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Tools */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleToggleBookmark}
            className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all border ${
              isBookmarked
                ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                : 'bg-[#F4F1EA] hover:bg-[#EAE5D9] text-[#2D2A26] border-[#DCD7CC]'
            }`}
          >
            <BookmarkIcon className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-white' : ''}`} />
            <span>{isBookmarked ? 'Marcado' : 'Marcar Capítulo'}</span>
          </button>

          <button
            onClick={() => onAskAi(`Qual o contexto histórico e ensinamento de ${selectedBook.name} capítulo ${currentChapter}?`, `${selectedBook.name} capítulo ${currentChapter}`)}
            className="flex items-center space-x-1.5 bg-white hover:bg-[#F4F1EA] text-[#2D2A26] border border-[#DCD7CC] px-3.5 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all"
          >
            <Bot className="w-3.5 h-3.5 text-[#5A5A40]" />
            <span>Explicar com IA</span>
          </button>
        </div>
      </div>

      {/* Book & Chapter Selector Modal Grid */}
      {showBookSelector && (
        <div className="bg-[#F9F7F2] p-6 rounded-sm border border-[#DCD7CC] shadow-xl space-y-5 animate-fade-in">
          <div className="flex items-center justify-between border-b border-[#DCD7CC] pb-3">
            <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-[#5A5A40]">Selecione o Livro e Capítulo</h3>
            
            {/* Testament Filter */}
            <div className="flex items-center space-x-1 bg-[#F4F1EA] p-1 border border-[#DCD7CC] rounded-sm text-[10px] font-bold uppercase tracking-wider">
              <button
                onClick={() => setActiveTestamentFilter('ALL')}
                className={`px-2.5 py-1 rounded-sm transition-colors ${
                  activeTestamentFilter === 'ALL' ? 'bg-[#5A5A40] text-white' : 'text-[#4A4742] hover:text-[#2D2A26]'
                }`}
              >
                Todos (66)
              </button>
              <button
                onClick={() => setActiveTestamentFilter('VT')}
                className={`px-2.5 py-1 rounded-sm transition-colors ${
                  activeTestamentFilter === 'VT' ? 'bg-[#5A5A40] text-white' : 'text-[#4A4742] hover:text-[#2D2A26]'
                }`}
              >
                Antigo (39)
              </button>
              <button
                onClick={() => setActiveTestamentFilter('NT')}
                className={`px-2.5 py-1 rounded-sm transition-colors ${
                  activeTestamentFilter === 'NT' ? 'bg-[#5A5A40] text-white' : 'text-[#4A4742] hover:text-[#2D2A26]'
                }`}
              >
                Novo (27)
              </button>
            </div>
          </div>

          {/* Books Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-64 overflow-y-auto pr-1">
            {filteredBooks.map((b) => (
              <button
                key={b.id}
                onClick={() => handleBookChange(b)}
                className={`p-2.5 rounded-sm text-xs font-medium text-left transition-all border ${
                  selectedBook.id === b.id
                    ? 'bg-[#5A5A40] text-white border-[#5A5A40] font-bold'
                    : 'bg-white hover:bg-[#F4F1EA] text-[#2D2A26] border-[#DCD7CC]'
                }`}
              >
                <div className="truncate font-serif italic text-sm">{b.name}</div>
                <div className="text-[10px] uppercase tracking-wider opacity-60 font-sans">{b.chaptersCount} cap.</div>
              </button>
            ))}
          </div>

          {/* Chapters Grid for selected book */}
          <div className="border-t border-[#DCD7CC] pt-4 space-y-2">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40]">Capítulos de {selectedBook.name}:</span>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {Array.from({ length: selectedBook.chaptersCount }, (_, i) => i + 1).map((ch) => (
                <button
                  key={ch}
                  onClick={() => {
                    setCurrentChapter(ch);
                    setShowBookSelector(false);
                  }}
                  className={`w-9 h-9 rounded-sm text-xs font-bold transition-all border ${
                    currentChapter === ch
                      ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                      : 'bg-white hover:bg-[#F4F1EA] text-[#2D2A26] border-[#DCD7CC]'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Scripture Text View */}
      <div className="bg-white rounded-sm p-6 sm:p-12 border border-[#DCD7CC] shadow-2xs space-y-8">
        
        {/* Chapter Title */}
        <div className="text-center border-b border-[#DCD7CC] pb-6 space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#5A5A40]">
            {selectedBook.testament === 'VT' ? 'Antigo Testamento' : 'Novo Testamento'} • {selectedBook.category}
          </span>
          <h2 className="text-4xl sm:text-5xl font-serif italic text-[#2D2A26]">
            {selectedBook.name} <span className="not-italic text-[#5A5A40]">{currentChapter}</span>
          </h2>
        </div>

        {/* Verse List - Editorial Typography */}
        <div className="space-y-6 font-serif text-[#2D2A26] leading-relaxed text-xl sm:text-2xl text-justify">
          {verses.map((v) => {
            const color = getVerseHighlightColor(v.number);
            const devVerse = StorageService.isDevotionalVerse(selectedBook.id, currentChapter, v.number);
            const isSelected = selectedVerse?.number === v.number;

            // Auto-highlight devotional verses in blue if no custom highlight color is set, or if custom color is blue
            const effectiveColor = color || (devVerse ? 'blue' : null);

            let colorClasses = '';
            if (effectiveColor === 'yellow') colorClasses = 'bg-[#F4F1EA] text-[#2D2A26] border-l-4 border-[#5A5A40] px-3.5 py-2 rounded-sm shadow-2xs';
            if (effectiveColor === 'blue') colorClasses = 'bg-sky-50 text-sky-950 border-l-4 border-sky-600 px-3.5 py-2 rounded-sm shadow-2xs font-medium';
            if (effectiveColor === 'green') colorClasses = 'bg-emerald-50 text-emerald-950 border-l-4 border-emerald-600 px-3.5 py-2 rounded-sm shadow-2xs';
            if (effectiveColor === 'pink') colorClasses = 'bg-pink-50 text-pink-950 border-l-4 border-pink-600 px-3.5 py-2 rounded-sm shadow-2xs';
            if (effectiveColor === 'purple') colorClasses = 'bg-purple-50 text-purple-950 border-l-4 border-purple-600 px-3.5 py-2 rounded-sm shadow-2xs';

            return (
              <div
                key={v.number}
                onClick={() => setSelectedVerse(isSelected ? null : v)}
                className={`p-2.5 transition-all cursor-pointer group hover:bg-[#F4F1EA]/70 rounded-sm ${colorClasses} ${
                  isSelected ? 'ring-2 ring-[#5A5A40] bg-[#F4F1EA]' : ''
                }`}
              >
                <sup className="font-sans text-xs font-bold text-[#5A5A40] mr-2 select-none">
                  {v.number}
                </sup>
                <span className="font-serif leading-relaxed">
                  {v.text}
                </span>

                {/* Devotional Verse Badge */}
                {devVerse && (
                  <span className="inline-flex items-center space-x-1 ml-2 px-2 py-0.5 bg-sky-700 text-white rounded-xs text-[9px] font-bold uppercase tracking-wider select-none align-middle shadow-2xs">
                    <ShieldCheck className="w-3 h-3 text-sky-200" />
                    <span>Devocional</span>
                  </span>
                )}

                {/* Inline Verse Tool Bar when selected */}
                {isSelected && (
                  <div className="mt-4 pt-3 border-t border-[#DCD7CC] flex flex-wrap items-center justify-between gap-3 text-xs font-sans animate-fade-in" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center space-x-2">
                      <span className="text-[#5A5A40] text-[10px] uppercase tracking-wider font-bold mr-1">Destacar:</span>
                      <button
                        onClick={() => handleToggleHighlight(v.number, 'yellow')}
                        className="w-5 h-5 rounded-full bg-[#EAE5D9] hover:scale-110 border border-[#DCD7CC] transition-transform"
                        title="Palha Editorial"
                      />
                      <button
                        onClick={() => handleToggleHighlight(v.number, 'blue')}
                        className="w-5 h-5 rounded-full bg-sky-200 hover:scale-110 border border-sky-300 transition-transform"
                        title="Azul (Devocional)"
                      />
                      <button
                        onClick={() => handleToggleHighlight(v.number, 'green')}
                        className="w-5 h-5 rounded-full bg-emerald-200 hover:scale-110 border border-emerald-300 transition-transform"
                        title="Verde"
                      />
                      <button
                        onClick={() => handleToggleHighlight(v.number, 'pink')}
                        className="w-5 h-5 rounded-full bg-pink-200 hover:scale-110 border border-pink-300 transition-transform"
                        title="Rosa"
                      />
                      <button
                        onClick={() => handleToggleHighlight(v.number, 'purple')}
                        className="w-5 h-5 rounded-full bg-purple-200 hover:scale-110 border border-purple-300 transition-transform"
                        title="Roxo"
                      />

                      {devVerse && (
                        <span className="ml-2 px-2.5 py-1 bg-sky-100 text-sky-900 border border-sky-300 rounded-xs text-[10px] font-bold flex items-center space-x-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-sky-700" />
                          <span>Passou pelo Devocional: {devVerse.devotionalTitle || 'Leitura Diária'}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          onAddNote({
                            title: `Anotação: ${selectedBook.name} ${currentChapter}:${v.number}`,
                            content: `Versículo: "${v.text}"\n\nMinha anotação de estudo:\n`,
                            bookId: selectedBook.id,
                            bookName: selectedBook.name,
                            chapterNumber: currentChapter,
                            verseNumber: v.number,
                            tags: [selectedBook.name, 'Estudo Bíblico']
                          });
                        }}
                        className="flex items-center space-x-1 px-3 py-1 bg-[#5A5A40] text-white rounded-sm text-[10px] font-bold uppercase tracking-wider hover:bg-[#4A4A35] transition-colors"
                      >
                        <FileEdit className="w-3.5 h-3.5" />
                        <span>Anotar</span>
                      </button>

                      <button
                        onClick={() => {
                          onAskAi(
                            `O que significa e qual o contexto de ${selectedBook.name} ${currentChapter}:${v.number}?`,
                            `"${v.text}" (${selectedBook.name} ${currentChapter}:${v.number})`
                          );
                        }}
                        className="flex items-center space-x-1 px-3 py-1 bg-[#2D2A26] text-white rounded-sm text-[10px] font-bold uppercase tracking-wider hover:bg-[#1A1816] transition-colors"
                      >
                        <Bot className="w-3.5 h-3.5 text-amber-200" />
                        <span>Perguntar à IA</span>
                      </button>

                      <button
                        onClick={() => handleCopyVerse(v)}
                        className="flex items-center space-x-1 px-3 py-1 bg-[#F4F1EA] border border-[#DCD7CC] hover:bg-[#EAE5D9] text-[#2D2A26] rounded-sm text-[10px] font-bold uppercase tracking-wider transition-colors"
                      >
                        {copiedVerseNum === v.number ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedVerseNum === v.number ? 'Copiado!' : 'Copiar'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Pagination */}
        <div className="flex items-center justify-between border-t border-[#DCD7CC] pt-6">
          <button
            onClick={() => setCurrentChapter(Math.max(1, currentChapter - 1))}
            disabled={currentChapter <= 1}
            className="flex items-center space-x-1.5 px-4 py-2 bg-[#F4F1EA] hover:bg-[#EAE5D9] disabled:opacity-40 text-[#2D2A26] font-bold uppercase tracking-wider rounded-sm text-xs transition-colors border border-[#DCD7CC]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Capítulo Anterior</span>
          </button>

          <span className="text-xs font-bold uppercase tracking-widest text-[#5A5A40]">
            {selectedBook.name} {currentChapter} de {selectedBook.chaptersCount}
          </span>

          <button
            onClick={() => setCurrentChapter(Math.min(selectedBook.chaptersCount, currentChapter + 1))}
            disabled={currentChapter >= selectedBook.chaptersCount}
            className="flex items-center space-x-1.5 px-4 py-2 bg-[#5A5A40] hover:bg-[#4A4A35] disabled:opacity-40 text-white font-bold uppercase tracking-wider rounded-sm text-xs transition-colors"
          >
            <span>Próximo Capítulo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};

