import React, { useState, useEffect } from 'react';
import { X, Search, History, Trash2, BookOpen, ArrowRight, Sparkles } from 'lucide-react';
import { StorageService } from '../services/storageService';
import { SearchHistoryItem, SearchResult } from '../types';

interface SearchSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToPassage: (bookId: string, chapterNumber: number, verseNumber?: number) => void;
}

export const SearchSidebar: React.FC<SearchSidebarProps> = ({
  isOpen,
  onClose,
  onNavigateToPassage
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeQuery, setActiveQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setHistory(StorageService.getSearchHistory());
    }
  }, [isOpen]);

  const handleSearch = async (termToSearch?: string) => {
    const query = (termToSearch || searchTerm).trim();
    if (!query || query.length < 2) return;

    setIsSearching(true);
    setActiveQuery(query);

    try {
      const response = await fetch('/api/bible/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });

      if (!response.ok) throw new Error('Falha na busca.');

      const data = await response.json();
      setResults(data.results || []);

      // AUTOMATICALLY Save search to history for recurring study
      const updatedHistory = StorageService.addSearchHistory(query, data.totalCount || 0);
      setHistory(updatedHistory);

    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const clearHistory = () => {
    StorageService.clearSearchHistory();
    setHistory([]);
  };

  const selectHistoryTerm = (term: string) => {
    setSearchTerm(term);
    handleSearch(term);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#2D2A26]/50 backdrop-blur-xs transition-opacity animate-fade-in">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="pointer-events-auto w-screen max-w-md bg-[#F9F7F2] shadow-2xl flex flex-col border-l border-[#DCD7CC]">
          
          {/* Drawer Header */}
          <div className="bg-[#2D2A26] text-white px-6 py-5 flex items-center justify-between border-b border-[#2D2A26]">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-[#5A5A40] rounded-sm">
                <Search className="w-4 h-4 text-amber-200" />
              </div>
              <div>
                <h2 className="text-base font-serif italic text-white font-bold">Pesquisa de Palavras Bíblicas</h2>
                <p className="text-[10px] text-[#DCD7CC] uppercase tracking-wider">Busque no texto bíblico completo</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-sm text-[#DCD7CC] hover:text-white hover:bg-[#5A5A40] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Box */}
          <div className="p-4 bg-[#F4F1EA] border-b border-[#DCD7CC]">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 w-3.5 h-3.5 text-[#5A5A40]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ex: amor, fé, graça, oração, paz..."
                className="w-full pl-9 pr-24 py-2 bg-white border border-[#DCD7CC] rounded-sm text-xs font-serif text-[#2D2A26] focus:outline-none focus:border-[#5A5A40]"
              />
              <button
                onClick={() => handleSearch()}
                disabled={isSearching || !searchTerm.trim()}
                className="absolute right-1 px-3 py-1 bg-[#5A5A40] hover:bg-[#4A4A35] disabled:opacity-50 text-white rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all"
              >
                {isSearching ? 'Buscando...' : 'Pesquisar'}
              </button>
            </div>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">

            {/* AUTOMATIC SEARCH HISTORY SECTION */}
            {history.length > 0 && (
              <div className="bg-white p-4 rounded-sm border border-[#DCD7CC] shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2 text-[#5A5A40] font-bold text-[10px] uppercase tracking-[0.2em]">
                    <History className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Histórico de Pesquisas</span>
                  </div>
                  <button
                    onClick={clearHistory}
                    className="text-[#4A4742] hover:text-rose-700 text-[10px] uppercase font-bold tracking-wider flex items-center space-x-1 transition-colors"
                    title="Limpar histórico"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Limpar</span>
                  </button>
                </div>

                <p className="text-xs text-[#4A4742] mb-2.5 font-serif">
                  Termos pesquisados anteriormente para facilitar seus estudos recorrentes:
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => selectHistoryTerm(item.term)}
                      className={`px-2.5 py-1 rounded-sm text-xs font-serif transition-all flex items-center space-x-1.5 border ${
                        activeQuery.toLowerCase() === item.term.toLowerCase()
                          ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                          : 'bg-[#F4F1EA] hover:bg-[#EAE5D9] text-[#2D2A26] border-[#DCD7CC]'
                      }`}
                    >
                      <span>{item.term}</span>
                      <span className="opacity-60 text-[10px]">({item.resultsCount})</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SEARCH RESULTS */}
            {activeQuery && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40]">
                    Passagens Encontradas ({results.length})
                  </h3>
                  <span className="text-[10px] text-[#2D2A26] font-bold bg-[#F4F1EA] border border-[#DCD7CC] px-2 py-0.5 rounded-sm">
                    "{activeQuery}"
                  </span>
                </div>

                {results.length === 0 ? (
                  <div className="text-center py-8 bg-white rounded-sm border border-dashed border-[#DCD7CC] p-6">
                    <BookOpen className="w-8 h-8 text-[#DCD7CC] mx-auto mb-2" />
                    <p className="text-sm font-serif italic font-bold text-[#2D2A26]">Nenhuma passagem encontrada</p>
                    <p className="text-xs text-[#4A4742] mt-1">
                      Tente buscar por sinônimos ou palavras mais abrangentes como "amor", "luz" ou "fé".
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {results.map((res, idx) => (
                      <div
                        key={`${res.bookId}_${res.chapterNumber}_${res.verseNumber}_${idx}`}
                        className="bg-white p-4 rounded-sm border border-[#DCD7CC] hover:border-[#5A5A40] shadow-2xs transition-all group"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-[#2D2A26] bg-[#F4F1EA] px-2.5 py-1 rounded-sm border border-[#DCD7CC]">
                            {res.bookName} {res.chapterNumber}:{res.verseNumber}
                          </span>
                          <button
                            onClick={() => {
                              onNavigateToPassage(res.bookId, res.chapterNumber, res.verseNumber);
                              onClose();
                            }}
                            className="text-[10px] uppercase tracking-wider font-bold text-[#5A5A40] group-hover:text-[#2D2A26] flex items-center space-x-1 hover:underline"
                          >
                            <span>Ir para versículo</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-sm text-[#2D2A26] font-serif leading-relaxed italic border-l-2 border-[#5A5A40] pl-3 py-0.5 my-2">
                          "{res.text}"
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!activeQuery && history.length === 0 && (
              <div className="text-center py-12 px-4">
                <div className="w-10 h-10 bg-[#F4F1EA] border border-[#DCD7CC] rounded-sm flex items-center justify-center mx-auto mb-3 text-[#5A5A40]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-serif italic font-bold text-[#2D2A26]">Inicie seu Estudo Bíblico Recorrente</h4>
                <p className="text-xs text-[#4A4742] mt-1 max-w-xs mx-auto leading-relaxed">
                  Digite qualquer palavra-chave acima para encontrar passagens em toda a Bíblia. Cada pesquisa fica salva automaticamente no seu histórico lateral!
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

