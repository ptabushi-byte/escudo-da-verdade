import React, { useState, useEffect } from 'react';
import { Sparkles, Volume2, VolumeX, BookOpen, Heart, FileEdit, Send, CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { DailyDevotional, Note } from '../types';
import { TODAY_DEVOTIONAL, CATEGORY_DEVOTIONALS } from '../data/devotionalsData';
import { StorageService } from '../services/storageService';
import { parseReferenceToLocations } from '../utils/verseParser';

interface DevotionalViewProps {
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onNavigateToPassage: (bookId: string, chapterNumber: number, verseNumber?: number) => void;
}

export const DevotionalView: React.FC<DevotionalViewProps> = ({ onAddNote, onNavigateToPassage }) => {
  const [devotional, setDevotional] = useState<DailyDevotional>(TODAY_DEVOTIONAL);
  const [selectedCategoryKey, setSelectedCategoryKey] = useState<string>('hoje');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [userPrayerReq, setUserPrayerReq] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [noteSavedSuccess, setNoteSavedSuccess] = useState(false);

  // Auto-register devotional verse to highlight in blue in Bible reader
  useEffect(() => {
    if (devotional && devotional.keyVerse && devotional.keyVerse.reference) {
      const locations = parseReferenceToLocations(devotional.keyVerse.reference);
      if (locations.length > 0) {
        StorageService.registerDevotionalVerses(
          locations.map(loc => ({
            bookId: loc.bookId,
            chapterNumber: loc.chapterNumber,
            verseNumber: loc.verseNumber,
            devotionalTitle: devotional.title
          }))
        );
      }
    }
  }, [devotional]);

  // Web Speech API synthesis for audio devotional
  const toggleAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert('Seu navegador não suporta reprodução de voz.');
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      const textToRead = `${devotional.title}. Versículo Chave: ${devotional.keyVerse.reference}. ${devotional.keyVerse.text}. Ensinamento: ${devotional.teaching}. Aplicação prática: ${devotional.practicalApplication}. Oração: ${devotional.prayer}`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.95;

      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  const generateAiDevotional = async () => {
    if (!customTopic.trim()) return;
    setIsGenerating(true);

    try {
      const response = await fetch('/api/ai/devotional', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: customTopic,
          userPrayerRequest: userPrayerReq
        })
      });

      if (!response.ok) throw new Error('Falha ao gerar devocional.');

      const newDevotional = await response.json();
      setDevotional(newDevotional);
      setShowAiModal(false);
      setCustomTopic('');
      setUserPrayerReq('');
    } catch (err) {
      console.error(err);
      alert('Não foi possível gerar o devocional no momento. Verifique sua conexão e tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveNoteFromDevotional = () => {
    onAddNote({
      title: `Reflexão: ${devotional.title}`,
      content: `Devocional de ${devotional.date}\nTema: ${devotional.theme}\nVersículo: ${devotional.keyVerse.reference} - "${devotional.keyVerse.text}"\n\nMinhas anotações e sentimentos de hoje:\n`,
      tags: ['Devocional', devotional.theme]
    });

    setNoteSavedSuccess(true);
    setTimeout(() => setNoteSavedSuccess(false), 3000);
  };

  const handleOpenInBible = () => {
    const locs = parseReferenceToLocations(devotional.keyVerse.reference);
    if (locs.length > 0) {
      onNavigateToPassage(locs[0].bookId, locs[0].chapterNumber, locs[0].verseNumber);
    } else {
      onNavigateToPassage('1co', 16, 13);
    }
  };

  const categories = [
    { key: 'hoje', label: 'Devocional de Hoje', dev: TODAY_DEVOTIONAL },
    { key: 'coragem', label: 'Liderança & Coragem', dev: CATEGORY_DEVOTIONALS.coragem },
    { key: 'ansiedade', label: 'Paz & Saúde Mental', dev: CATEGORY_DEVOTIONALS.ansiedade },
    { key: 'guerra_espiritual', label: 'Armadura do Guerreiro', dev: CATEGORY_DEVOTIONALS.guerra_espiritual },
    { key: 'sabedoria', label: 'Trabalho & Sabedoria', dev: CATEGORY_DEVOTIONALS.sabedoria },
    { key: 'fraternidade', label: 'Fraternidade & Honra', dev: CATEGORY_DEVOTIONALS.fraternidade },
  ];

  const handleSelectCategory = (key: string, dev: DailyDevotional) => {
    setSelectedCategoryKey(key);
    setDevotional(dev);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">

      {/* Masculine Principle Topic Selector Bar */}
      <div className="bg-[#F4F1EA] p-3 border border-[#DCD7CC] rounded-sm space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#5A5A40]" />
            <span>Princípios & Temas de Estudo</span>
          </span>
          <span className="text-[10px] text-[#5A5A40] font-semibold hidden sm:inline">
            Clique para alternar o estudo
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {categories.map((c) => {
            const isActive = selectedCategoryKey === c.key;
            return (
              <button
                key={c.key}
                onClick={() => handleSelectCategory(c.key, c.dev)}
                className={`px-3 py-1.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all border ${
                  isActive
                    ? 'bg-[#2D2A26] text-white border-[#2D2A26] shadow-xs'
                    : 'bg-white hover:bg-[#F9F7F2] text-[#4A4742] border-[#DCD7CC]'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Header Section */}
      <header className="border-b border-[#DCD7CC] pb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] uppercase tracking-[0.3em] text-[#5A5A40] font-bold flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-[#5A5A40]" />
            <span>Leitura & Princípio Diário • {devotional.date}</span>
          </span>

          <div className="flex items-center space-x-2">
            <button
              onClick={toggleAudio}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all border ${
                isPlayingAudio
                  ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-xs'
                  : 'bg-white hover:bg-[#F4F1EA] text-[#2D2A26] border-[#DCD7CC]'
              }`}
            >
              {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isPlayingAudio ? 'Parar Áudio' : 'Ouvir Devocional'}</span>
            </button>

            <button
              onClick={() => setShowAiModal(true)}
              className="flex items-center space-x-2 bg-[#5A5A40] hover:bg-[#4A4A35] text-white px-3.5 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all border border-[#5A5A40]"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              <span>Gerar com IA</span>
            </button>
          </div>
        </div>

        <h1 className="text-4xl sm:text-5xl font-serif italic text-[#2D2A26] leading-tight">
          {devotional.title}
        </h1>

        <p className="text-xs uppercase tracking-widest text-[#5A5A40] font-semibold">
          Tema: <span className="normal-case italic text-[#2D2A26] text-sm font-serif font-semibold">{devotional.theme}</span>
        </p>
      </header>

      {/* Key Verse Highlight Editorial Card */}
      <div className="bg-[#F4F1EA] p-6 sm:p-8 border border-[#DCD7CC] rounded-sm space-y-4 relative">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCD7CC] pb-3">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40]">
              Versículo Chave
            </span>
            <span className="px-2 py-0.5 bg-sky-700 text-white text-[9px] font-bold uppercase tracking-wider rounded-xs flex items-center space-x-1">
              <ShieldCheck className="w-2.5 h-2.5 text-sky-200" />
              <span>Grifado em Azul na Bíblia</span>
            </span>
          </div>

          <button
            onClick={handleOpenInBible}
            className="flex items-center space-x-1.5 text-xs font-serif italic font-bold text-[#2D2A26] hover:text-[#5A5A40] underline underline-offset-4 transition-colors"
            title="Abrir este versículo grifado em azul no leitor bíblico"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#5A5A40]" />
            <span>{devotional.keyVerse.reference} (Estudar na Bíblia)</span>
          </button>
        </div>

        <blockquote className="text-xl sm:text-2xl font-serif italic text-[#2D2A26] leading-relaxed pl-4 border-l-4 border-sky-600">
          "{devotional.keyVerse.text}"
        </blockquote>
      </div>

      {/* Main Teaching Editorial Body */}
      <div className="bg-white p-6 sm:p-10 border border-[#DCD7CC] rounded-sm space-y-8">
        <div className="space-y-4">
          <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] border-b border-[#DCD7CC] pb-2">
            Ensinamento e Contexto Teológico
          </h2>
          <div className="text-[#4A4742] leading-relaxed space-y-4 text-base sm:text-lg font-serif text-justify">
            {devotional.teaching.split('\n\n').map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* Reflection Questions */}
        {devotional.reflectionPoints && devotional.reflectionPoints.length > 0 && (
          <div className="bg-[#F4F1EA] p-6 border border-[#DCD7CC] rounded-sm space-y-3">
            <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40]">
              Pontos para Reflexão Pessoal
            </h3>
            <ul className="space-y-2.5">
              {devotional.reflectionPoints.map((point, idx) => (
                <li key={idx} className="flex items-start space-x-3 text-sm text-[#2D2A26] font-serif italic">
                  <span className="w-1.5 h-1.5 bg-[#5A5A40] rounded-full mt-2 flex-shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Practical Application */}
        <div className="bg-[#F9F7F2] p-6 border-l-4 border-[#5A5A40] border-y border-r border-[#DCD7CC] rounded-sm space-y-2">
          <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] flex items-center space-x-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#5A5A40]" />
            <span>Aplicação Prática para Hoje</span>
          </h3>
          <p className="text-sm sm:text-base text-[#2D2A26] leading-relaxed font-sans">
            {devotional.practicalApplication}
          </p>
        </div>

        {/* Guided Prayer */}
        <div className="p-6 bg-[#F4F1EA]/60 border border-[#DCD7CC] rounded-sm space-y-2">
          <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] flex items-center space-x-1.5">
            <Heart className="w-3.5 h-3.5 text-[#5A5A40] fill-[#5A5A40]" />
            <span>Oração Guiada</span>
          </h3>
          <p className="text-base sm:text-lg font-serif italic text-[#2D2A26] leading-relaxed">
            "{devotional.prayer}"
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCD7CC]">
          <button
            onClick={handleSaveNoteFromDevotional}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition-all border ${
              noteSavedSuccess
                ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                : 'bg-[#2D2A26] hover:bg-[#1A1816] text-white border-[#2D2A26]'
            }`}
          >
            {noteSavedSuccess ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <FileEdit className="w-4 h-4" />}
            <span>{noteSavedSuccess ? 'Anotação Salva no Caderno!' : 'Criar Anotação Privada'}</span>
          </button>

          <button
            onClick={handleOpenInBible}
            className="flex items-center space-x-2 px-5 py-2.5 bg-sky-800 hover:bg-sky-900 text-white rounded-sm text-xs font-bold uppercase tracking-wider transition-all border border-sky-800 shadow-2xs"
          >
            <BookOpen className="w-4 h-4 text-sky-200" />
            <span>Ver Versículo Grifado em Azul na Bíblia</span>
          </button>
        </div>
      </div>

      {/* AI Devotional Generator Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2A26]/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#F9F7F2] rounded-sm max-w-lg w-full p-6 shadow-2xl border border-[#DCD7CC] space-y-5">
            <div className="flex items-center justify-between border-b border-[#DCD7CC] pb-3">
              <div className="flex items-center space-x-2 text-[#2D2A26] font-bold text-base">
                <Sparkles className="w-4 h-4 text-[#5A5A40]" />
                <span className="font-serif italic text-lg">Gerar Devocional Personalizado</span>
              </div>
              <button
                onClick={() => setShowAiModal(false)}
                className="text-[#4A4742] hover:text-[#2D2A26] text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#4A4742]">
              Escolha um tema ou insira sua necessidade de oração para a IA formular um devocional teológico com versículos e aplicação prática.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] mb-1.5">
                  Qual tema deseja estudar hoje?
                </label>
                <input
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="Ex: Superando a Ansiedade, Perdão no Casamento..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DCD7CC] rounded-sm text-sm focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] mb-1.5">
                  Pedido ou momento pessoal (opcional):
                </label>
                <textarea
                  value={userPrayerReq}
                  onChange={(e) => setUserPrayerReq(e.target.value)}
                  placeholder="Ex: Estou passando por transição de carreira e preciso de sabedoria..."
                  rows={3}
                  className="w-full px-3.5 py-2 bg-white border border-[#DCD7CC] rounded-sm text-sm focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              {/* Quick suggestions */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['Ansiedade', 'Gratidão', 'Esperança', 'Família', 'Trabalho', 'Sabedoria'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCustomTopic(t)}
                    className="px-2.5 py-1 bg-white hover:bg-[#F4F1EA] text-[#2D2A26] rounded-sm text-xs font-semibold border border-[#DCD7CC] transition-colors"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex justify-end space-x-2 border-t border-[#DCD7CC]">
              <button
                onClick={() => setShowAiModal(false)}
                className="px-4 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider text-[#4A4742] hover:bg-[#F4F1EA]"
              >
                Cancelar
              </button>

              <button
                onClick={generateAiDevotional}
                disabled={isGenerating || !customTopic.trim()}
                className="flex items-center space-x-2 bg-[#5A5A40] hover:bg-[#4A4A35] text-white px-5 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Gerando...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Gerar Devocional</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

