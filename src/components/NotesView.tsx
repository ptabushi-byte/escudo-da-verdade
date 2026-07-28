import React, { useState } from 'react';
import { Note } from '../types';
import { StorageService } from '../services/storageService';
import { FileText, Plus, Search, Trash2, Download, Calendar, Save, X, Edit3 } from 'lucide-react';

interface NotesViewProps {
  notes: Note[];
  onRefreshNotes: () => void;
}

export const NotesView: React.FC<NotesViewProps> = ({ notes, onRefreshNotes }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsStr, setTagsStr] = useState('');

  const allTags = Array.from(
    new Set(notes.flatMap(n => n.tags || []))
  );

  const handleOpenCreate = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setTagsStr('Estudo Bíblico, Oração');
    setIsCreating(true);
  };

  const handleOpenEdit = (n: Note) => {
    setEditingNote(n);
    setTitle(n.title);
    setContent(n.content);
    setTagsStr(n.tags ? n.tags.join(', ') : 'Estudo');
    setIsCreating(true);
  };

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return;

    const tagsArr = tagsStr
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    StorageService.saveNote({
      id: editingNote?.id,
      title: title.trim(),
      content: content.trim(),
      tags: tagsArr.length > 0 ? tagsArr : ['Geral']
    });

    setIsCreating(false);
    onRefreshNotes();
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta anotação privada?')) {
      StorageService.deleteNote(id);
      onRefreshNotes();
    }
  };

  const handleExportTxt = () => {
    if (notes.length === 0) return;
    const txtContent = notes.map(n => 
      `========================================\n` +
      `TÍTULO: ${n.title}\n` +
      `DATA: ${new Date(n.createdAt).toLocaleString('pt-BR')}\n` +
      `TAGS: ${n.tags.join(', ')}\n` +
      `----------------------------------------\n` +
      `${n.content}\n\n`
    ).join('\n');

    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `minhas_anotacoes_biblicas_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
  };

  const filteredNotes = notes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          n.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = selectedTag === 'ALL' || (n.tags && n.tags.includes(selectedTag));
    return matchesSearch && matchesTag;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">

      {/* Header Bar */}
      <div className="bg-white p-6 rounded-sm border border-[#DCD7CC] shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[#5A5A40] font-bold text-[10px] uppercase tracking-[0.2em] mb-1">
            <FileText className="w-3.5 h-3.5" />
            <span>Caderno Espiritual Privado</span>
          </div>
          <h2 className="text-3xl font-serif italic text-[#2D2A26]">Anotações e Reflexões</h2>
          <p className="text-xs text-[#4A4742] mt-0.5">
            Suas anotações são salvas com privacidade e segurança para seu estudo pessoal.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportTxt}
            disabled={notes.length === 0}
            className="flex items-center space-x-1.5 bg-[#F4F1EA] hover:bg-[#EAE5D9] disabled:opacity-40 text-[#2D2A26] px-3.5 py-2 rounded-sm text-xs font-bold uppercase tracking-wider border border-[#DCD7CC] transition-colors"
            title="Exportar anotações em arquivo .TXT"
          >
            <Download className="w-3.5 h-3.5 text-[#5A5A40]" />
            <span>Exportar TXT</span>
          </button>

          <button
            onClick={handleOpenCreate}
            className="flex items-center space-x-1.5 bg-[#5A5A40] hover:bg-[#4A4A35] text-white px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Anotação</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F4F1EA] p-3 rounded-sm border border-[#DCD7CC]">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 w-3.5 h-3.5 text-[#5A5A40] top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar nas anotações..."
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#DCD7CC] rounded-sm text-xs text-[#2D2A26] focus:outline-none focus:border-[#5A5A40]"
          />
        </div>

        {/* Tags Filter */}
        <div className="flex flex-wrap gap-1 items-center">
          <button
            onClick={() => setSelectedTag('ALL')}
            className={`px-2.5 py-1 rounded-sm text-xs font-bold uppercase tracking-wider transition-colors border ${
              selectedTag === 'ALL' ? 'bg-[#5A5A40] text-white border-[#5A5A40]' : 'bg-white text-[#2D2A26] border-[#DCD7CC]'
            }`}
          >
            Todas ({notes.length})
          </button>

          {allTags.map(t => (
            <button
              key={t}
              onClick={() => setSelectedTag(t)}
              className={`px-2.5 py-1 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors border ${
                selectedTag === t ? 'bg-[#5A5A40] text-white border-[#5A5A40]' : 'bg-white text-[#2D2A26] border-[#DCD7CC]'
              }`}
            >
              #{t}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-sm border border-dashed border-[#DCD7CC] p-8">
          <FileText className="w-10 h-10 text-[#DCD7CC] mx-auto mb-2" />
          <h3 className="text-sm font-serif italic font-bold text-[#2D2A26]">Nenhuma anotação encontrada</h3>
          <p className="text-xs text-[#4A4742] mt-1">
            Clique em "Nova Anotação" acima ou faça anotações enquanto lê a Bíblia e os Devocionais!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((n) => (
            <div
              key={n.id}
              className="bg-white p-5 rounded-sm border border-[#DCD7CC] shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between space-y-3 group"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif italic font-bold text-[#2D2A26] text-lg leading-snug line-clamp-1">{n.title}</h3>
                  <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100">
                    <button
                      onClick={() => handleOpenEdit(n)}
                      className="p-1 text-[#5A5A40] hover:text-[#2D2A26] transition-colors"
                      title="Editar anotação"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(n.id)}
                      className="p-1 text-[#5A5A40] hover:text-rose-700 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-[10px] text-[#5A5A40] font-bold uppercase tracking-wider">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(n.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                </div>

                <p className="text-xs text-[#4A4742] font-serif leading-relaxed whitespace-pre-wrap line-clamp-6">
                  {n.content}
                </p>
              </div>

              {/* Tags footer */}
              {n.tags && n.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-2 border-t border-[#DCD7CC]">
                  {n.tags.map(tag => (
                    <span key={tag} className="bg-[#F4F1EA] text-[#2D2A26] text-[10px] font-bold px-2 py-0.5 rounded-sm border border-[#DCD7CC]">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Note Editor Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2A26]/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#F9F7F2] rounded-sm max-w-lg w-full p-6 shadow-2xl border border-[#DCD7CC] space-y-4">
            <div className="flex items-center justify-between border-b border-[#DCD7CC] pb-3">
              <h3 className="font-serif italic font-bold text-[#2D2A26] text-lg">
                {editingNote ? 'Editar Anotação Privada' : 'Nova Anotação Privada'}
              </h3>
              <button onClick={() => setIsCreating(false)} className="text-[#4A4742] hover:text-[#2D2A26]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] mb-1">Título:</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Reflexão sobre Salmo 23..."
                  className="w-full px-3.5 py-2 bg-white border border-[#DCD7CC] rounded-sm text-sm focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] mb-1">Conteúdo:</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Escreva seus pensamentos, orações e aprendizados..."
                  rows={6}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DCD7CC] rounded-sm text-sm font-serif focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-[#5A5A40] mb-1">Tags (separadas por vírgula):</label>
                <input
                  type="text"
                  value={tagsStr}
                  onChange={(e) => setTagsStr(e.target.value)}
                  placeholder="Ex: Salmos, Oração, Gratidão"
                  className="w-full px-3.5 py-2 bg-white border border-[#DCD7CC] rounded-sm text-sm focus:outline-none focus:border-[#5A5A40]"
                />
              </div>
            </div>

            <div className="pt-3 flex justify-end space-x-2 border-t border-[#DCD7CC]">
              <button
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider text-[#4A4742] hover:bg-[#F4F1EA]"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={!title.trim() || !content.trim()}
                className="flex items-center space-x-1.5 bg-[#5A5A40] hover:bg-[#4A4A35] text-white px-5 py-2 rounded-sm text-xs font-bold uppercase tracking-wider disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Salvar Anotação</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

