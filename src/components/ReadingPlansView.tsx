import React, { useState, useEffect } from 'react';
import { READING_PLANS } from '../data/plansData';
import { ReadingPlan, Note } from '../types';
import { StorageService } from '../services/storageService';
import { CalendarCheck, CheckCircle2, Circle, FileEdit, Award } from 'lucide-react';

interface ReadingPlansViewProps {
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onNavigateToPassage: (bookId: string, chapterNumber: number) => void;
}

export const ReadingPlansView: React.FC<ReadingPlansViewProps> = ({ onAddNote, onNavigateToPassage }) => {
  const [plans, setPlans] = useState<ReadingPlan[]>(READING_PLANS);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('prov-31');

  useEffect(() => {
    setPlans(StorageService.getReadingPlans());
  }, []);

  const activePlan = plans.find(p => p.id === selectedPlanId) || plans[0];

  const handleToggleDay = (dayNumber: number) => {
    const updatedPlans = StorageService.togglePlanDay(activePlan.id, dayNumber);
    setPlans(updatedPlans);
  };

  const completedCount = activePlan.days.filter(d => d.completed).length;
  const progressPercent = Math.round((completedCount / activePlan.days.length) * 100);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">

      {/* Plan Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {plans.map((p) => {
          const planCompleted = p.days.filter(d => d.completed).length;
          const planPercent = Math.round((planCompleted / p.days.length) * 100);
          const isSelected = p.id === activePlan.id;

          return (
            <button
              key={p.id}
              onClick={() => setSelectedPlanId(p.id)}
              className={`p-4 rounded-sm text-left transition-all border ${
                isSelected
                  ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-xs'
                  : 'bg-white hover:bg-[#F4F1EA] text-[#2D2A26] border-[#DCD7CC]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[9px] font-bold uppercase tracking-[0.15em] px-2 py-0.5 rounded-xs ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-[#F4F1EA] text-[#5A5A40]'
                }`}>
                  {p.category}
                </span>
                <span className={`text-xs font-bold ${isSelected ? 'text-amber-200' : 'text-[#5A5A40]'}`}>
                  {planPercent}%
                </span>
              </div>

              <h3 className="font-serif italic font-bold text-base leading-snug line-clamp-1 mb-1">{p.title}</h3>
              <p className={`text-xs line-clamp-2 ${isSelected ? 'text-white/80' : 'text-[#4A4742]'}`}>
                {p.durationDays} dias de acompanhamento
              </p>

              {/* Mini Progress Bar */}
              <div className="w-full bg-[#DCD7CC]/40 rounded-full h-1 mt-3 overflow-hidden">
                <div
                  className="bg-amber-300 h-1 transition-all duration-500"
                  style={{ width: `${planPercent}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Plan Header & Progress Card */}
      <div className="bg-white rounded-sm p-6 sm:p-8 border border-[#DCD7CC] space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCD7CC] pb-6">
          <div>
            <div className="flex items-center space-x-2 text-[#5A5A40] font-bold text-[10px] uppercase tracking-[0.2em] mb-1">
              <CalendarCheck className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>Plano em Andamento • {activePlan.category}</span>
            </div>
            <h2 className="text-3xl font-serif italic text-[#2D2A26]">{activePlan.title}</h2>
            <p className="text-sm text-[#4A4742] mt-1 max-w-2xl font-serif">{activePlan.description}</p>
          </div>

          <div className="bg-[#F4F1EA] p-4 rounded-sm border border-[#DCD7CC] text-center min-w-[140px]">
            <div className="flex items-center justify-center space-x-1 text-[#2D2A26] text-2xl font-serif italic font-bold">
              <Award className="w-5 h-5 text-[#5A5A40]" />
              <span>{progressPercent}%</span>
            </div>
            <p className="text-[10px] uppercase tracking-wider text-[#5A5A40] font-bold mt-1">
              {completedCount} de {activePlan.days.length} Dias
            </p>
          </div>
        </div>

        {/* Big Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] uppercase tracking-wider font-bold text-[#5A5A40]">
            <span>Progresso Diário</span>
            <span>{completedCount} Concluídos</span>
          </div>
          <div className="w-full bg-[#F4F1EA] h-2 rounded-full overflow-hidden border border-[#DCD7CC]">
            <div
              className="bg-[#5A5A40] h-2 transition-all duration-500"
              style={{ width: `${Math.max(2, progressPercent)}%` }}
            />
          </div>
        </div>

        {/* Days Checklist */}
        <div className="pt-2 space-y-4">
          <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40]">
            Cronograma Diário de Leitura
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
            {activePlan.days.map((day) => (
              <div
                key={day.dayNumber}
                className={`p-4 rounded-sm border transition-all flex items-start justify-between gap-3 ${
                  day.completed
                    ? 'bg-[#F4F1EA] border-[#DCD7CC] text-[#2D2A26]'
                    : 'bg-white hover:bg-[#F4F1EA]/50 border-[#DCD7CC]'
                }`}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleToggleDay(day.dayNumber)}
                      className="text-[#5A5A40] hover:scale-110 transition-transform"
                    >
                      {day.completed ? (
                        <CheckCircle2 className="w-4 h-4 fill-[#5A5A40] text-white" />
                      ) : (
                        <Circle className="w-4 h-4 text-[#DCD7CC]" />
                      )}
                    </button>
                    <span className={`text-sm font-serif italic font-semibold ${day.completed ? 'line-through text-[#5A5A40]' : 'text-[#2D2A26]'}`}>
                      {day.title}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 pl-6">
                    {day.passages.map((pas, pIdx) => (
                      <span
                        key={pIdx}
                        className="bg-[#F4F1EA] text-[#2D2A26] border border-[#DCD7CC] px-2 py-0.5 rounded-sm text-[11px] font-serif font-bold"
                      >
                        {pas}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Day Action */}
                <button
                  onClick={() => {
                    onAddNote({
                      title: `Anotação: ${activePlan.title} - ${day.title}`,
                      content: `Leituras do dia: ${day.passages.join(', ')}\n\nMinhas anotações e aprendizados de hoje:\n`,
                      tags: ['Plano de Leitura', activePlan.title]
                    });
                  }}
                  className="p-1.5 text-[#5A5A40] hover:bg-[#EAE5D9] rounded-sm transition-colors"
                  title="Criar anotação privada deste dia"
                >
                  <FileEdit className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

