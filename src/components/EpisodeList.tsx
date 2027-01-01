import React, { useState, useMemo, useEffect } from 'react';
import {
  Play,
  CheckCircle2,
  Calendar,
  ExternalLink,
  Trash2,
  Search,
  RotateCcw,
  Plus,
  Tv,
  ArrowDownWideNarrow
} from 'lucide-react';
import { Episode, WatchState } from '../types';
import { sortEpisodesChronologically } from '../data/episodes';

interface EpisodeListProps {
  episodes: Episode[];
  currentEpisode: Episode;
  watchStates: Record<string, WatchState>;
  onSelectEpisode: (episode: Episode) => void;
  onDeleteEpisode: (id: string) => void;
  onResetEpisodes: () => void;
  onAddEpisodeClick: () => void;
  onToggleWatched: (id: string, watched: boolean) => void;
}

const RANGE_SIZE = 50;

export const EpisodeList: React.FC<EpisodeListProps> = ({
  episodes,
  currentEpisode,
  watchStates,
  onSelectEpisode,
  onDeleteEpisode,
  onResetEpisodes,
  onAddEpisodeClick,
  onToggleWatched
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterState, setFilterState] = useState<'all' | 'unwatched' | 'watched'>('all');
  const [selectedRangeIndex, setSelectedRangeIndex] = useState<number>(0);

  // Garante ordenação estrita por data: do mais recente para o mais antigo
  const orderedEpisodes = useMemo(() => sortEpisodesChronologically(episodes), [episodes]);

  // Faixas de 50 capítulos para facilitar a navegação em listas grandes
  const ranges = useMemo(() => {
    if (orderedEpisodes.length <= RANGE_SIZE) return [];
    const list: { label: string; start: number; end: number }[] = [];
    for (let i = 0; i < orderedEpisodes.length; i += RANGE_SIZE) {
      const slice = orderedEpisodes.slice(i, i + RANGE_SIZE);
      const firstNum = slice[0].chapterNumber;
      const lastNum = slice[slice.length - 1].chapterNumber;
      list.push({
        label: `${firstNum}–${lastNum}`,
        start: i,
        end: Math.min(i + RANGE_SIZE, orderedEpisodes.length)
      });
    }
    return list;
  }, [orderedEpisodes]);

  // Mantém a faixa sincronizada com o capítulo selecionado quando não há busca ativa
  useEffect(() => {
    if (ranges.length === 0) return;
    const currentIdx = orderedEpisodes.findIndex((ep) => ep.id === currentEpisode.id);
    if (currentIdx >= 0) {
      const targetRange = Math.floor(currentIdx / RANGE_SIZE);
      setSelectedRangeIndex(targetRange);
    }
  }, [currentEpisode.id, orderedEpisodes, ranges.length]);

  const filteredEpisodes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const isFiltering = query.length > 0 || filterState !== 'all';

    const baseList = isFiltering || ranges.length === 0
      ? orderedEpisodes
      : orderedEpisodes.slice(
          ranges[selectedRangeIndex]?.start ?? 0,
          ranges[selectedRangeIndex]?.end ?? orderedEpisodes.length
        );

    return baseList.filter((ep) => {
      const matchesSearch =
        query === '' ||
        ep.title.toLowerCase().includes(query) ||
        ep.airDate.toLowerCase().includes(query) ||
        ep.rawDate.includes(query) ||
        ep.slug.toLowerCase().includes(query) ||
        ep.chapterNumber.toString().includes(query);

      const isWatched = watchStates[ep.id]?.watched;
      if (filterState === 'watched') return matchesSearch && isWatched;
      if (filterState === 'unwatched') return matchesSearch && !isWatched;
      return matchesSearch;
    });
  }, [orderedEpisodes, searchQuery, filterState, watchStates, ranges, selectedRangeIndex]);

  const watchedCount = orderedEpisodes.filter((ep) => watchStates[ep.id]?.watched).length;

  return (
    <div id="episodes-catalog" className="w-full flex flex-col gap-4">
      {/* Header of Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Tv className="w-5 h-5 text-rose-500" />
            <span>Capítulos Disponíveis</span>
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
            <span className="tabular-nums">{orderedEpisodes.length} capítulos no catálogo</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{watchedCount} assistidos</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-slate-300">
              <ArrowDownWideNarrow className="w-3.5 h-3.5 text-rose-400" />
              Data: mais recente para mais antigo
            </span>
          </div>
        </div>

        {/* Filter buttons & Add */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setFilterState('all')}
              className={`px-2.5 py-1 rounded transition-colors font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                filterState === 'all'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setFilterState('unwatched')}
              className={`px-2.5 py-1 rounded transition-colors font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                filterState === 'unwatched'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Pendentes
            </button>
            <button
              type="button"
              onClick={() => setFilterState('watched')}
              className={`px-2.5 py-1 rounded transition-colors font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                filterState === 'watched'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Assistidos
            </button>
          </div>

          <button
            type="button"
            onClick={onAddEpisodeClick}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
            title="Adicionar mais capítulos"
            aria-label="Adicionar capítulo"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search & Range Selector */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar capítulo pelo número, data (ex: 2026-10-27) ou código..."
            className="w-full bg-slate-900/90 border border-slate-800 rounded-lg pl-9 pr-14 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white text-xs cursor-pointer"
            >
              Limpar
            </button>
          )}
        </div>

        {ranges.length > 0 && searchQuery.trim() === '' && filterState === 'all' && (
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg text-xs overflow-x-auto">
            {ranges.map((range, idx) => (
              <button
                key={range.label}
                type="button"
                onClick={() => setSelectedRangeIndex(idx)}
                className={`px-2.5 py-1 rounded transition-colors font-medium cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  selectedRangeIndex === idx
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                Cap. {range.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Episode Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4">
        {filteredEpisodes.map((episode) => {
          const isCurrent = episode.id === currentEpisode.id;
          const isWatched = watchStates[episode.id]?.watched;

          return (
            <div
              key={episode.id}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectEpisode(episode);
                }
              }}
              className={`group relative flex flex-col justify-between p-4 2xl:p-5 rounded-xl border transition-all duration-200 cursor-pointer focus-visible:ring-2 focus-visible:ring-rose-500 ${
                isCurrent
                  ? 'bg-slate-900/90 border-rose-500/80 shadow-lg shadow-rose-950/20 ring-1 ring-rose-500/30'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
              onClick={() => onSelectEpisode(episode)}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-base font-bold tracking-tight tabular-nums ${
                        isCurrent ? 'text-rose-400' : 'text-white group-hover:text-rose-400'
                      }`}
                    >
                      {episode.title}
                    </span>
                    {episode.isCustom && (
                      <span className="text-[11px] text-slate-400">· Personalizado</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWatched(episode.id, !isWatched);
                      }}
                      className={`p-1 rounded hover:bg-slate-800 transition-colors cursor-pointer ${
                        isWatched ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'
                      }`}
                      title={isWatched ? 'Marcar como não assistido' : 'Marcar como assistido'}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>

                    {episode.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteEpisode(episode.id);
                        }}
                        className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Excluir capítulo personalizado"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Date and Slug info */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400 mb-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="tabular-nums">{episode.airDate}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] text-slate-400">{episode.slug}</span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {episode.synopsis}
                </p>
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-800/80 text-xs">
                <div className="flex items-center gap-2">
                  {isCurrent ? (
                    <span className="text-rose-400 font-semibold flex items-center gap-1.5">
                      <Play className="w-3 h-3 fill-rose-500 text-rose-500" />
                      Reproduzindo agora
                    </span>
                  ) : (
                    <span className="text-slate-400 group-hover:text-slate-200 flex items-center gap-1.5">
                      <Play className="w-3 h-3" />
                      Assistir no Player
                    </span>
                  )}
                </div>

                <a
                  href={episode.streamUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-1 rounded hover:bg-slate-800 text-slate-500 hover:text-slate-200 transition-colors"
                  title="Baixar / abrir MP4 em nova janela"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {filteredEpisodes.length === 0 && (
        <div className="py-8 text-center bg-slate-900/40 rounded-xl border border-slate-800 text-xs text-slate-400">
          Nenhum capítulo encontrado para os filtros aplicados.
        </div>
      )}

      {/* Catalog Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-2">
        <span>
          Fonte:{' '}
          <span className="text-slate-300 font-mono">img.vdkix.com:9001</span>{' '}
          (MP4 direto por data)
        </span>
        <button
          type="button"
          onClick={onResetEpisodes}
          className="hover:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
          title="Restaurar lista automática de capítulos até a data de hoje"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Restaurar Lista Padrão</span>
        </button>
      </div>
    </div>
  );
};
