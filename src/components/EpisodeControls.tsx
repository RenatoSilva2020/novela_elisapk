import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Check, Play, Shuffle } from 'lucide-react';
import { Episode } from '../types';

interface EpisodeControlsProps {
  currentEpisode: Episode;
  episodes: Episode[];
  onSelectEpisode: (episode: Episode) => void;
  autoAdvance: boolean;
  onToggleAutoAdvance: () => void;
}

export const EpisodeControls: React.FC<EpisodeControlsProps> = ({
  currentEpisode,
  episodes,
  onSelectEpisode,
  autoAdvance,
  onToggleAutoAdvance
}) => {
  const [copied, setCopied] = useState(false);

  const currentIndex = episodes.findIndex((ep) => ep.id === currentEpisode.id);
  const prevEpisode = currentIndex > 0 ? episodes[currentIndex - 1] : null;
  const nextEpisode = currentIndex < episodes.length - 1 ? episodes[currentIndex + 1] : null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentEpisode.streamUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleRandomEpisode = () => {
    if (episodes.length <= 1) return;
    const remaining = episodes.filter((ep) => ep.id !== currentEpisode.id);
    const randomEp = remaining[Math.floor(Math.random() * remaining.length)];
    onSelectEpisode(randomEp);
  };

  return (
    <div className="w-full flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
      {/* Navigation Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => prevEpisode && onSelectEpisode(prevEpisode)}
          disabled={!prevEpisode}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            prevEpisode
              ? 'bg-slate-800 hover:bg-slate-700 text-white'
              : 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
          }`}
          title={prevEpisode ? `Ir para ${prevEpisode.title}` : 'Você já está no capítulo mais recente'}
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Mais recente:</span>
          <span>{prevEpisode ? `Cap. ${prevEpisode.chapterNumber}` : 'Atual'}</span>
        </button>

        <button
          type="button"
          onClick={() => nextEpisode && onSelectEpisode(nextEpisode)}
          disabled={!nextEpisode}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            nextEpisode
              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-sm'
              : 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
          }`}
          title={nextEpisode ? `Ir para ${nextEpisode.title}` : 'Não há capítulo mais antigo'}
        >
          <span>{nextEpisode ? `Anterior: Cap. ${nextEpisode.chapterNumber}` : '1º Cap.'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>

        {episodes.length > 2 && (
          <button
            type="button"
            onClick={handleRandomEpisode}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Capítulo Aleatório"
            aria-label="Capítulo aleatório"
          >
            <Shuffle className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Auto-advance & Copy Actions */}
      <div className="flex items-center gap-4 text-xs">
        {/* Auto-advance toggle */}
        <label className="flex items-center gap-2 text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoAdvance}
            onChange={onToggleAutoAdvance}
            className="w-4 h-4 rounded text-rose-600 bg-slate-800 border-slate-700 focus:ring-rose-500 focus:ring-offset-0"
          />
          <span className="hidden sm:inline">Reprodução Contínua</span>
          <span className="sm:hidden">Auto-Avançar</span>
        </label>

        {/* Copy Stream URL */}
        <button
          type="button"
          onClick={handleCopyLink}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          title="Copiar link direto do servidor"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Link Copiado!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copiar Link do Player</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
