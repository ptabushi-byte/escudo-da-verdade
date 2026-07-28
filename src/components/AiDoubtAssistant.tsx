import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles, User, RefreshCw, FileEdit, Trash2, CheckCircle2, BookOpen } from 'lucide-react';
import { AiChatMessage, Note } from '../types';
import { StorageService } from '../services/storageService';

interface AiDoubtAssistantProps {
  initialQuestion?: string;
  initialContextPassage?: string;
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const AiDoubtAssistant: React.FC<AiDoubtAssistantProps> = ({
  initialQuestion,
  initialContextPassage,
  onAddNote
}) => {
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [contextPassage, setContextPassage] = useState(initialContextPassage || '');
  const [isLoading, setIsLoading] = useState(false);
  const [savedNoteMsgId, setSavedNoteMsgId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedMsgs = StorageService.getAiMessages();
    setMessages(savedMsgs);

    if (initialQuestion) {
      handleAskQuestion(initialQuestion, initialContextPassage);
    }
  }, [initialQuestion, initialContextPassage]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleAskQuestion = async (qText?: string, context?: string) => {
    const query = (qText || inputText).trim();
    if (!query || isLoading) return;

    const userMsg: AiChatMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toISOString()
    };

    const updatedWithUser = [...messages, userMsg];
    setMessages(updatedWithUser);
    StorageService.saveAiMessage(userMsg);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          contextPassage: context || contextPassage,
          chatHistory: updatedWithUser.map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!response.ok) throw new Error('Erro na resposta do servidor.');

      const data = await response.json();

      const assistantMsg: AiChatMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        timestamp: new Date().toISOString(),
        citations: data.citations
      };

      const updatedWithAi = [...updatedWithUser, assistantMsg];
      setMessages(updatedWithAi);
      StorageService.saveAiMessage(assistantMsg);

    } catch (err: any) {
      console.error(err);
      const errorMsg: AiChatMessage = {
        id: `msg_err_${Date.now()}`,
        role: 'assistant',
        content: 'Desculpe, ocorreu um problema ao consultar a IA Gemini. Por favor, tente novamente em instantes.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    if (confirm('Deseja limpar o histórico do chat de dúvidas com IA?')) {
      StorageService.clearAiChat();
      setMessages([]);
    }
  };

  const handleSaveToNotes = (msg: AiChatMessage) => {
    onAddNote({
      title: `Estudo IA: Resposta sobre Dúvida Bíblica`,
      content: `Resposta do Mestre Bíblico IA:\n\n${msg.content}`,
      tags: ['Dúvida IA', 'Estudo Bíblico']
    });

    setSavedNoteMsgId(msg.id);
    setTimeout(() => setSavedNoteMsgId(null), 3000);
  };

  const sampleQuestions = [
    'O que significa a palavra "Metanoia" no Novo Testamento?',
    'Qual o contexto histórico do Sermão do Monte?',
    'Qual a diferença entre a Antiga e a Nova Aliança?',
    'O que Jesus ensinou sobre a ansiedade em Mateus 6?'
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">

      {/* Header */}
      <div className="bg-[#2D2A26] text-white p-6 rounded-sm border border-[#2D2A26] shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 bg-[#5A5A40] rounded-sm border border-[#5A5A40] flex items-center justify-center text-amber-200">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-serif italic text-white font-bold">Assistente Teológico Gemini</h2>
              <span className="bg-[#5A5A40] text-amber-200 text-[9px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider">
                IA Teológica
              </span>
            </div>
            <p className="text-xs text-[#DCD7CC] mt-0.5 font-serif">
              Esclareça significados no grego/hebraico, contextos de versículos e aplicações práticas.
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="flex items-center space-x-1.5 text-[#DCD7CC] hover:text-rose-300 text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-sm border border-[#5A5A40] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Limpar Conversa</span>
          </button>
        )}
      </div>

      {/* Optional Context Passage Indicator */}
      {contextPassage && (
        <div className="bg-[#F4F1EA] border border-[#DCD7CC] p-3 rounded-sm flex items-center justify-between text-xs text-[#2D2A26]">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-4 h-4 text-[#5A5A40]" />
            <span>Passagem de contexto ativa: <strong className="font-serif italic font-bold">"{contextPassage}"</strong></span>
          </div>
          <button onClick={() => setContextPassage('')} className="text-[#5A5A40] font-bold uppercase tracking-wider text-[10px] hover:underline">
            Remover Contexto
          </button>
        </div>
      )}

      {/* Messages Feed */}
      <div className="bg-white rounded-sm p-4 sm:p-6 border border-[#DCD7CC] min-h-[420px] max-h-[600px] overflow-y-auto space-y-5">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={m.id}
              className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-sm flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                  isUser ? 'bg-[#5A5A40] text-white' : 'bg-[#2D2A26] text-amber-200'
                }`}
              >
                {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`max-w-[85%] rounded-sm p-4 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-[#5A5A40] text-white'
                    : 'bg-[#F9F7F2] text-[#2D2A26] border border-[#DCD7CC]'
                }`}
              >
                <p className="whitespace-pre-wrap font-serif text-base">{m.content}</p>

                {/* Citations badges if present */}
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-[#DCD7CC] flex flex-wrap gap-1 items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A5A40]">Referências:</span>
                    {m.citations.map((c, i) => (
                      <span key={i} className="bg-[#F4F1EA] text-[#2D2A26] text-[10px] font-bold px-2 py-0.5 rounded-sm border border-[#DCD7CC]">
                        {c}
                      </span>
                    ))}
                  </div>
                )}

                {/* Save AI Answer to Notes */}
                {!isUser && (
                  <div className="mt-3 pt-2 border-t border-[#DCD7CC] flex justify-end">
                    <button
                      onClick={() => handleSaveToNotes(m)}
                      className={`flex items-center space-x-1 text-[10px] uppercase font-bold tracking-wider px-3 py-1 rounded-sm transition-all border ${
                        savedNoteMsgId === m.id
                          ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                          : 'text-[#2D2A26] bg-[#F4F1EA] hover:bg-[#EAE5D9] border-[#DCD7CC]'
                      }`}
                    >
                      {savedNoteMsgId === m.id ? <CheckCircle2 className="w-3 h-3 text-emerald-300" /> : <FileEdit className="w-3 h-3" />}
                      <span>{savedNoteMsgId === m.id ? 'Salvo!' : 'Salvar Anotação'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center space-x-3 text-[#5A5A40] text-xs font-serif italic bg-[#F4F1EA] p-3.5 rounded-sm border border-[#DCD7CC] max-w-xs animate-pulse">
            <RefreshCw className="w-4 h-4 text-[#5A5A40] animate-spin" />
            <span>Consultando fontes e gerando resposta teológica...</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Questions Chips */}
      {messages.length < 3 && (
        <div className="space-y-2">
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40]">Sugestões de Estudo:</span>
          <div className="flex flex-wrap gap-1.5">
            {sampleQuestions.map((sq, idx) => (
              <button
                key={idx}
                onClick={() => handleAskQuestion(sq)}
                className="bg-white hover:bg-[#F4F1EA] text-[#2D2A26] border border-[#DCD7CC] rounded-sm px-3 py-1.5 text-xs font-serif italic transition-all flex items-center space-x-1.5"
              >
                <Sparkles className="w-3 h-3 text-[#5A5A40]" />
                <span>{sq}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Box */}
      <div className="bg-white p-2 rounded-sm border border-[#DCD7CC]">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
            placeholder="Digite sua dúvida bíblica ou teológica..."
            className="flex-1 px-4 py-2.5 text-sm text-[#2D2A26] placeholder-[#5A5A40]/50 focus:outline-none font-serif"
          />
          <button
            onClick={() => handleAskQuestion()}
            disabled={isLoading || !inputText.trim()}
            className="bg-[#5A5A40] hover:bg-[#4A4A35] disabled:opacity-40 text-white px-5 py-2.5 rounded-sm transition-all text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Enviar</span>
          </button>
        </div>
      </div>

    </div>
  );
};

