import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { getAiChatMessages, saveAiChatMessage, clearAiChatMessages, AiChatMessage } from '../services/storageService';

export const AiDoubtAssistant: React.FC = () => {
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = getAiChatMessages();
    setMessages(saved);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleAskQuestion = async () => {
    if (!inputText.trim() || loading) return;

    const userText = inputText.trim();
    setInputText('');

    const userMsg: AiChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      content: userText,
      timestamp: new Date().toISOString()
    };

    const updatedWithUser = [...messages, userMsg];
    setMessages(updatedWithUser);
    saveAiChatMessage(userMsg);

    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

      if (!apiKey) {
        throw new Error('Chave de API VITE_GEMINI_API_KEY não configurada.');
      }

      const ai = new GoogleGenAI({ apiKey });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: userText,
        config: {
          systemInstruction: 'Você é um assistente de estudos bíblicos e teologia cristã, focado em edificação, contexto histórico, grego/hebraico e clareza teológica.'
        }
      });

      const aiResponseText = response.text || 'Não foi possível obter uma resposta no momento.';

      const aiMsg: AiChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        content: aiResponseText,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiMsg]);
      saveAiChatMessage(aiMsg);
    } catch (error) {
      console.error('Erro na chamada do Gemini:', error);
      const errorMsg: AiChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        content: 'Desculpe, ocorreu um problema ao consultar a IA Gemini. Verifique a chave de API nas configurações do Vercel.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
      saveAiChatMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    clearAiChatMessages();
    setMessages([]);
  };

  return (
    <div className="flex flex-col h-full bg-[#FAF8F5] p-4 border border-[#DCD7CC] rounded-lg shadow-sm">
      <div className="flex justify-between items-center pb-3 mb-3 border-b border-[#DCD7CC]">
        <h2 className="text-xl font-serif italic text-[#2D2A26] font-bold">Assistente Teológico Gemini</h2>
        <button
          onClick={handleClear}
          className="text-xs text-[#8C8275] hover:text-[#2D2A26] underline"
        >
          Limpar Conversa
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-lg p-3 text-sm leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-[#2D2A26] text-[#FAF8F5]'
                  : 'bg-[#F4F1EA] text-[#2D2A26] border border-[#DCD7CC]'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-[#F4F1EA] text-[#8C8275] border border-[#DCD7CC] rounded-lg p-3 text-sm italic">
              Consultando o Gemini...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex space-x-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
          placeholder="Digite sua dúvida teológica..."
          className="flex-1 bg-white border border-[#DCD7CC] rounded px-3 py-2 text-sm focus:outline-none focus:border-[#2D2A26]"
        />
        <button
          onClick={handleAskQuestion}
          disabled={loading}
          className="bg-[#2D2A26] text-white px-4 py-2 rounded text-sm hover:bg-[#403C37] transition disabled:opacity-50"
        >
          Enviar
        </button>
      </div>
    </div>
  );
};