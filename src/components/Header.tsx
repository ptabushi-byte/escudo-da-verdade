import React from 'react';
import { BookOpen, CalendarCheck, FileText, Bot, Search, Flame, Sparkles, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  activeTab: 'devotional' | 'bible' | 'plans' | 'notes' | 'ai';
  setActiveTab: (tab: 'devotional' | 'bible' | 'plans' | 'notes' | 'ai') => void;
  toggleSearchSidebar: () => void;
  notesCount: number;
  streakDays: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  toggleSearchSidebar,
  notesCount,
  streakDays
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F9F7F2]/90 backdrop-blur-md text-[#2D2A26] border-b border-[#DCD7CC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Branding */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('devotional')}>
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 bg-[#5A5A40] text-white rounded-sm shadow-2xs">
                <ShieldCheck className="w-5 h-5 text-amber-200" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-xl font-serif italic tracking-tight font-bold text-[#2D2A26]">Escudo da Verdade</span>
                <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] mt-0.5">
                  Devocional & Estudo
                </span>
              </div>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5">
            <button
              onClick={() => setActiveTab('devotional')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all border ${
                activeTab === 'devotional'
                  ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
                  : 'text-[#4A4742] hover:text-[#2D2A26] hover:bg-[#F4F1EA] border-transparent'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Devocional</span>
            </button>

            <button
              onClick={() => setActiveTab('bible')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all border ${
                activeTab === 'bible'
                  ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
                  : 'text-[#4A4742] hover:text-[#2D2A26] hover:bg-[#F4F1EA] border-transparent'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Bíblia</span>
            </button>

            <button
              onClick={() => setActiveTab('plans')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all border ${
                activeTab === 'plans'
                  ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
                  : 'text-[#4A4742] hover:text-[#2D2A26] hover:bg-[#F4F1EA] border-transparent'
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Planos de Leitura</span>
            </button>

            <button
              onClick={() => setActiveTab('notes')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all border ${
                activeTab === 'notes'
                  ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
                  : 'text-[#4A4742] hover:text-[#2D2A26] hover:bg-[#F4F1EA] border-transparent'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Anotações</span>
              {notesCount > 0 && (
                <span className="ml-0.5 bg-[#DCD7CC] text-[#2D2A26] text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {notesCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all border ${
                activeTab === 'ai'
                  ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
                  : 'text-[#4A4742] hover:text-[#2D2A26] hover:bg-[#F4F1EA] border-transparent'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>IA Dúvidas</span>
            </button>
          </nav>

          {/* Right Action Tools */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Streak Badge */}
            <div className="flex items-center space-x-1.5 bg-[#F4F1EA] text-[#2D2A26] px-3 py-1.5 rounded-sm border border-[#DCD7CC] text-xs font-bold uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5 text-[#5A5A40] fill-[#5A5A40]" />
              <span>{streakDays} {streakDays === 1 ? 'Dia' : 'Dias'}</span>
            </div>

            {/* Sidebar Search Button */}
            <button
              onClick={toggleSearchSidebar}
              className="flex items-center space-x-2 bg-white hover:bg-[#F4F1EA] text-[#2D2A26] px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider border border-[#DCD7CC] transition-all group"
              title="Pesquisar palavras específicas na Bíblia"
            >
              <Search className="w-3.5 h-3.5 text-[#5A5A40] group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Pesquisa</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Tabs Footer */}
      <div className="md:hidden flex items-center justify-around bg-[#F4F1EA] border-t border-[#DCD7CC] px-2 py-2">
        <button
          onClick={() => setActiveTab('devotional')}
          className={`flex flex-col items-center py-1 px-2 rounded-sm text-[10px] uppercase font-bold tracking-wider ${
            activeTab === 'devotional' ? 'text-[#5A5A40]' : 'text-[#4A4742]/70'
          }`}
        >
          <Sparkles className="w-4 h-4 mb-0.5" />
          <span>Devocional</span>
        </button>
        <button
          onClick={() => setActiveTab('bible')}
          className={`flex flex-col items-center py-1 px-2 rounded-sm text-[10px] uppercase font-bold tracking-wider ${
            activeTab === 'bible' ? 'text-[#5A5A40]' : 'text-[#4A4742]/70'
          }`}
        >
          <BookOpen className="w-4 h-4 mb-0.5" />
          <span>Bíblia</span>
        </button>
        <button
          onClick={() => setActiveTab('plans')}
          className={`flex flex-col items-center py-1 px-2 rounded-sm text-[10px] uppercase font-bold tracking-wider ${
            activeTab === 'plans' ? 'text-[#5A5A40]' : 'text-[#4A4742]/70'
          }`}
        >
          <CalendarCheck className="w-4 h-4 mb-0.5" />
          <span>Planos</span>
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex flex-col items-center py-1 px-2 rounded-sm text-[10px] uppercase font-bold tracking-wider ${
            activeTab === 'notes' ? 'text-[#5A5A40]' : 'text-[#4A4742]/70'
          }`}
        >
          <FileText className="w-4 h-4 mb-0.5" />
          <span>Anotações</span>
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex flex-col items-center py-1 px-2 rounded-sm text-[10px] uppercase font-bold tracking-wider ${
            activeTab === 'ai' ? 'text-[#5A5A40]' : 'text-[#4A4742]/70'
          }`}
        >
          <Bot className="w-4 h-4 mb-0.5" />
          <span>IA</span>
        </button>
      </div>
    </header>
  );
};

