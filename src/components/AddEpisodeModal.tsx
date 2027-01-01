import React, { useState, useEffect } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';
import { Episode } from '../types';

interface AddEpisodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEpisode: (episode: Episode) => void;
  nextChapterSuggestion: number;
}

export const AddEpisodeModal: React.FC<AddEpisodeModalProps> = ({
  isOpen,
  onClose,
  onAddEpisode,
  nextChapterSuggestion
}) => {
  const [chapterNumber, setChapterNumber] = useState<number>(nextChapterSuggestion);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [streamUrl, setStreamUrl] = useState<string>('');
  const [synopsis, setSynopsis] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setChapterNumber(nextChapterSuggestion);
      setError('');
    }
  }, [isOpen, nextChapterSuggestion]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!streamUrl.trim()) {
      setError('Por favor, informe a URL do player ou transmissão.');
      return;
    }

    if (!streamUrl.startsWith('http://') && !streamUrl.startsWith('https://')) {
      setError('A URL deve começar com https:// ou http://');
      return;
    }

    // Try to extract slug
    let slug = `CAP-${chapterNumber}`;
    try {
      const parsed = new URL(streamUrl);
      const urlSlug = parsed.searchParams.get('slug');
      if (urlSlug) slug = urlSlug;
    } catch {
      // Use fallback slug
    }

    // Format date in PT-BR
    let formattedDate = date;
    try {
      const parts = date.split('-');
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        formattedDate = d.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        });
      }
    } catch {
      formattedDate = date;
    }

    const newEpisode: Episode = {
      id: `custom-${Date.now()}`,
      chapterNumber: Number(chapterNumber),
      title: `Capítulo ${chapterNumber}`,
      airDate: formattedDate,
      rawDate: date,
      streamUrl: streamUrl.trim(),
      slug,
      synopsis: synopsis.trim() || `Transmissão adicionada manualmente para o Capítulo ${chapterNumber}.`,
      isCustom: true
    };

    onAddEpisode(newEpisode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md rounded-2xl bg-[#0e131f] border border-slate-800 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-base font-bold text-white mb-1">
          Adicionar Novo Capítulo
        </h3>
        <p className="text-xs text-slate-400 mb-5">
          Insira o link do player do servidor para disponibilizar o episódio na sua central.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Número do Capítulo
            </label>
            <input
              type="number"
              value={chapterNumber}
              onChange={(e) => setChapterNumber(parseInt(e.target.value) || 0)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Data de Exibição
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Link do Player do Servidor (URL Completa)
            </label>
            <input
              type="url"
              placeholder="https://img.vdkix.com:9001/?5520261231&x"
              value={streamUrl}
              onChange={(e) => {
                setStreamUrl(e.target.value);
                if (error) setError('');
              }}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Sinopse ou Observações (Opcional)
            </label>
            <textarea
              placeholder="Resumo dos acontecimentos do capítulo..."
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              rows={2}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar ao Catálogo</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
