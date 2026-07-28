import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, BookOpen, CalendarCheck, FileText, 
  Bot, Search, Sparkles, CheckCircle, Plus, Trash2, Heart 
} from 'lucide-react';

// ==========================================
// DADOS LOCAIS (DEVOCIONAIS, BÍBLIA E PLANOS)
// ==========================================
const DEVOTIONALS = [
  {
    id: "dev-today",
    title: "A Firmeza e a Renovação do Caráter",
    theme: "Liderança Espiritual & Integridade",
    passage: "1 Coríntios 16:13-14",
    verseText: "Vigiai, estai firmes na fé; portai-vos varonilmente, e fortalecei-vos. Todas as vossas coisas sejam feitas com amor.",
    teaching: "No epicentro de uma sociedade marcada pelo relativismo e pela distração moral, a Palavra dirige uma ordem direta: 'Vigiai, estai firmes na fé'. A verdadeira maturidade não se define por força física, mas por autodomínio, fidelidade e compromisso com o próximo.",
    reflection: [
      "Em quais áreas você tem sido tentado a baixar a guarda?",
      "Como você pode exercer liderança servidora em seu lar?",
      "Sua firmeza tem sido temperada com compaixão?"
    ],
    application: "Assuma a responsabilidade por uma decisão importante pendente. Ore com intencionalidade no início do dia.",
    prayer: "Senhor Deus, forja em meu coração um caráter íntegro. Dá-me vigilância espiritual e sabedoria para liderar e servir. Amém."
  },
  {
    id: "dev-ansiedade",
    title: "Domínio Próprio e Paz sob Pressão",
    theme: "Coragem & Saúde Mental",
    passage: "Filipenses 4:6-7",
    verseText: "Não estejais inquietos por coisa alguma; antes as vossas petições sejam em tudo conhecidas diante de Deus pela oração e súplica, com ação de graças.",
    teaching: "Trocar a ansiedade estéril pela oração estratégica é o pico da sabedoria bíblica. Entregar os fardos a Deus gera uma paz que excede o entendimento humano.",
    reflection: [
      "Que fardos você tem tentado carregar sozinho?",
      "Como a gratidão pode alterar sua perspectiva diária?"
    ],
    application: "Escreva sua maior preocupação atual em um papel e faça uma oração entregando-a a Deus.",
    prayer: "Pai celestial, entrego diante de Ti as minhas preocupações. Guarda a minha mente com a tua paz inabalável. Amém."
  }
];

const BIBLE_BOOKS = [
  { id: "pv", name: "Provérbios", chapters: 31 },
  { id: "sl", name: "Salmos", chapters: 150 },
  { id: "1co", name: "1 Coríntios", chapters: 16 },
  { id: "fp", name: "Filipenses", chapters: 4 }
];

const SAMPLE_VERSES = {
  "pv-1": [
    { num: 1, text: "Provérbios de Salomão, filho de Davi, rei de Israel;" },
    { num: 2, text: "Para se conhecer a sabedoria e a instrução; para se entenderem as palavras da prudência." },
    { num: 7, text: "O temor do Senhor é o princípio do conhecimento; os loucos desprezam a sabedoria e a instrução." }
  ],
  "1co-16": [
    { num: 13, text: "Vigiai, estai firmes na fé; portai-vos varonilmente, e fortalecei-vos." },
    { num: 14, text: "Todas as vossas coisas sejam feitas com amor." }
  ],
  "sl-23": [
    { num: 1, text: "O Senhor é o meu pastor, nada me faltará." },
    { num: 2, text: "Deitar-me faz em verdes pastos, guia-me mansamente a águas tranquilas." },
    { num: 4, text: "Ainda que eu andasse pelo vale da sombra da morte, não temeria mal algum, porque tu estás comigo." }
  ]
};

export default function App() {
  const [activeTab, setActiveTab] = useState('devotional');
  const [selectedDevotional, setSelectedDevotional] = useState(DEVOTIONALS[0]);
  
  // Leitura Bíblica
  const [selectedBook, setSelectedBook] = useState('1co');
  const [selectedChapter, setSelectedChapter] = useState(16);
  const [highlights, setHighlights] = useState(() => {
    const saved = localStorage.getItem('escudo_highlights');
    return saved ? JSON.parse(saved) : ['1co-16-13'];
  });

  // Anotações
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('escudo_notes');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'Reflexão sobre 1 Coríntios', passage: '1Co 16:13', content: 'Firmeza e vigilância diária no trabalho e na família.', date: new Date().toLocaleDateString('pt-BR') }
    ];
  });
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNotePassage, setNewNotePassage] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');

  // Assistente IA
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  // Persistência em LocalStorage
  useEffect(() => {
    localStorage.setItem('escudo_highlights', JSON.stringify(highlights));
  }, [highlights]);

  useEffect(() => {
    localStorage.setItem('escudo_notes', JSON.stringify(notes));
  }, [notes]);

  const toggleHighlight = (key) => {
    setHighlights(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNoteTitle || !newNoteContent) return;
    const note = {
      id: Date.now().toString(),
      title: newNoteTitle,
      passage: newNotePassage,
      content: newNoteContent,
      date: new Date().toLocaleDateString('pt-BR')
    };
    setNotes([note, ...notes]);
    setNewNoteTitle('');
    setNewNotePassage('');
    setNewNoteContent('');
  };

  const handleDeleteNote = (id) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  const handleAskAi = () => {
    if (!aiQuestion) return;
    setLoadingAi(true);
    setTimeout(() => {
      setAiAnswer(`A luz do texto de "${aiQuestion}", o contexto bíblico nos ensina que a sabedoria e a fé exortam o crente à constância moral, humildade e amor intencional.`);
      setLoadingAi(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2D2A26] font-sans antialiased flex flex-col">
      {/* CABEÇALHO */}
      <header className="bg-white border-b border-[#E6E1D5] shadow-xs sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 cursor-pointer" onClick={() => setActiveTab('devotional')}>
            <div className="p-1.5 bg-[#5A5A40] text-white rounded-sm shadow-xs">
              <ShieldCheck className="w-5 h-5 text-amber-200" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-xl font-serif italic font-bold text-[#2D2A26]">Escudo da Verdade</span>
              <span className="text-[9px] uppercase tracking-widest font-bold text-[#5A5A40] mt-0.5">
                Devocional & Estudo
              </span>
            </div>
          </div>

          {/* MENUS */}
          <nav className="flex space-x-1 sm:space-x-2">
            {[
              { id: 'devotional', label: 'Devocional', icon: BookOpen },
              { id: 'bible', label: 'Bíblia', icon: FileText },
              { id: 'notes', label: 'Anotações', icon: CalendarCheck },
              { id: 'ai', label: 'IA Teológica', icon: Bot },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive 
                      ? 'bg-[#5A5A40] text-white shadow-xs' 
                      : 'text-[#5A5A40] hover:bg-[#F4F1EA]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        
        {/* ABA: DEVOCIONAL */}
        {activeTab === 'devotional' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2 pb-2 border-b border-[#E6E1D5]">
              {DEVOTIONALS.map(dev => (
                <button
                  key={dev.id}
                  onClick={() => setSelectedDevotional(dev)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    selectedDevotional.id === dev.id
                      ? 'bg-[#5A5A40] text-white border-[#5A5A40]'
                      : 'bg-white text-[#5A5A40] border-[#E6E1D5] hover:bg-[#F4F1EA]'
                  }`}
                >
                  {dev.title}
                </button>
              ))}
            </div>

            <div className="bg-white border border-[#E6E1D5] rounded-xl p-6 shadow-xs space-y-6">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#5A5A40]">
                  {selectedDevotional.theme}
                </span>
                <h1 className="text-2xl font-serif font-bold text-[#2D2A26] mt-1">
                  {selectedDevotional.title}
                </h1>
              </div>

              <div className="bg-[#F4F1EA] border-l-4 border-[#8C857B] p-4 rounded-r-md italic text-[#383430]">
                "{selectedDevotional.verseText}"
                <div className="text-xs font-bold text-[#5A5A40] mt-2 not-italic">
                  — {selectedDevotional.passage}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#2D2A26] uppercase tracking-wider mb-2">Ensino & Reflexão</h3>
                <p className="text-stone-700 leading-relaxed">{selectedDevotional.teaching}</p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#2D2A26] uppercase tracking-wider mb-2">Perguntas Chave</h3>
                <ul className="list-disc list-inside text-stone-700 space-y-1 text-sm">
                  {selectedDevotional.reflection.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">⚡ Aplicação Prática</h4>
                <p className="text-sm text-amber-900">{selectedDevotional.application}</p>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg">
                <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1">🙏 Oração</h4>
                <p className="text-sm text-emerald-900">{selectedDevotional.prayer}</p>
              </div>
            </div>
          </div>
        )}

        {/* ABA: LEITURA BÍBLICA */}
        {activeTab === 'bible' && (
          <div className="bg-white border border-[#E6E1D5] rounded-xl p-6 shadow-xs space-y-6">
            <div className="flex gap-4 items-center pb-4 border-b border-[#E6E1D5]">
              <select
                value={selectedBook}
                onChange={e => setSelectedBook(e.target.value)}
                className="bg-[#FAF8F5] border border-[#E6E1D5] rounded-md px-3 py-1.5 text-sm font-medium text-[#2D2A26]"
              >
                {BIBLE_BOOKS.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>

              <span className="text-sm text-[#5A5A40]">Capítulo {selectedChapter}</span>
            </div>

            <div className="space-y-4">
              {(SAMPLE_VERSES[`${selectedBook}-${selectedChapter}`] || [
                { num: 1, text: "Versículo de exemplo do livro selecionado." },
                { num: 2, text: "Lâmpada para os meus pés é tua palavra, e luz para o meu caminho." }
              ]).map(v => {
                const key = `${selectedBook}-${selectedChapter}-${v.num}`;
                const isHL = highlights.includes(key);

                return (
                  <div key={v.num} className="flex items-start justify-between gap-4 p-2 hover:bg-[#FAF8F5] rounded-md">
                    <p className={`text-base leading-relaxed ${isHL ? 'bg-blue-100 text-blue-900 px-2 py-0.5 rounded border-l-2 border-blue-600 font-medium' : 'text-stone-800'}`}>
                      <strong className="text-xs text-[#5A5A40] mr-2">{v.num}</strong>
                      {v.text}
                    </p>
                    <button
                      onClick={() => toggleHighlight(key)}
                      className={`text-xs px-2.5 py-1 rounded border font-medium transition-colors ${
                        isHL 
                          ? 'bg-blue-600 text-white border-blue-600' 
                          : 'bg-white text-stone-600 border-stone-300 hover:bg-stone-100'
                      }`}
                    >
                      {isHL ? 'Grifado (Azul)' : 'Grifar'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ABA: ANOTAÇÕES */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <form onSubmit={handleAddNote} className="bg-white border border-[#E6E1D5] rounded-xl p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-[#2D2A26] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#5A5A40]" /> Nova Anotação / Estudo
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Título da anotação"
                  value={newNoteTitle}
                  onChange={e => setNewNoteTitle(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E1D5] rounded-md px-3 py-2 text-sm w-full"
                />
                <input
                  type="text"
                  placeholder="Referência Bíblica (ex: 1Co 16:13)"
                  value={newNotePassage}
                  onChange={e => setNewNotePassage(e.target.value)}
                  className="bg-[#FAF8F5] border border-[#E6E1D5] rounded-md px-3 py-2 text-sm w-full"
                />
              </div>
              <textarea
                placeholder="Escreva suas reflexões e aprendizados..."
                value={newNoteContent}
                onChange={e => setNewNoteContent(e.target.value)}
                rows={3}
                className="bg-[#FAF8F5] border border-[#E6E1D5] rounded-md px-3 py-2 text-sm w-full"
              />
              <button
                type="submit"
                className="bg-[#5A5A40] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#484833] transition-colors"
              >
                Salvar Anotação
              </button>
            </form>

            <div className="grid grid-cols-1 gap-4">
              {notes.map(note => (
                <div key={note.id} className="bg-white border border-[#E6E1D5] rounded-xl p-5 shadow-xs relative">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-[#2D2A26]">{note.title}</h3>
                      {note.passage && <span className="text-xs font-semibold text-[#5A5A40]">{note.passage}</span>}
                    </div>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-stone-400 hover:text-red-600 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-stone-700 whitespace-pre-wrap">{note.content}</p>
                  <span className="text-[10px] text-stone-400 block mt-3">{note.date}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA: IA TEOLÓGICA */}
        {activeTab === 'ai' && (
          <div className="bg-white border border-[#E6E1D5] rounded-xl p-6 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#2D2A26] flex items-center gap-2">
                <Bot className="w-5 h-5 text-[#5A5A40]" /> Assistente Teológico
              </h2>
              <p className="text-xs text-stone-500 mt-1">Tire dúvidas sobre passagens e contexto bíblico.</p>
            </div>

            <div className="space-y-3">
              <textarea
                placeholder="Digite sua dúvida bíblica (ex: Qual o contexto histórico de 1 Coríntios?)"
                value={aiQuestion}
                onChange={e => setAiQuestion(e.target.value)}
                rows={3}
                className="bg-[#FAF8F5] border border-[#E6E1D5] rounded-md px-3 py-2 text-sm w-full"
              />
              <button
                onClick={handleAskAi}
                disabled={loadingAi}
                className="bg-[#5A5A40] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#484833] transition-colors flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                {loadingAi ? 'Consultando...' : 'Perguntar'}
              </button>
            </div>

            {aiAnswer && (
              <div className="bg-[#FAF8F5] border border-[#E6E1D5] p-4 rounded-lg space-y-2">
                <h4 className="text-xs font-bold text-[#5A5A40] uppercase tracking-wider">Resposta:</h4>
                <p className="text-sm text-stone-800 leading-relaxed">{aiAnswer}</p>
              </div>
            )}
          </div>
        )}

      </main>

      {/* RODAPÉ */}
      <footer className="bg-stone-900 text-stone-400 border-t border-stone-800 py-6 text-center text-xs mt-auto">
        <p className="max-w-md mx-auto">
          Escudo da Verdade • Salmo 119:105: "Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho."
        </p>
      </footer>
    </div>
  );
}