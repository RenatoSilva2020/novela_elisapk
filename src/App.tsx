import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  INITIAL_EPISODES,
  INITIAL_THEME_SETTINGS,
  STORAGE_KEYS,
  sortEpisodesChronologically,
  buildAutoEpisodes,
  mergeWithAutoEpisodes
} from './data/episodes';
import { Episode, WatchState, PlayerSettings, ThemeSettings } from './types';
import { Header } from './components/Header';
import { VideoPlayer } from './components/VideoPlayer';
import { EpisodeControls } from './components/EpisodeControls';
import { EpisodeList } from './components/EpisodeList';
import { EpisodeDetails } from './components/EpisodeDetails';
import { AddEpisodeModal } from './components/AddEpisodeModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { CustomizationModal } from './components/CustomizationModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { generateStandaloneHtml } from './utils/generateStandaloneHtml';
import {
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Download,
  Palette,
  Copy,
  Check,
  FileCode
} from 'lucide-react';

export default function App() {
  // 1. Episodes catalog state (sempre ordenado por data: mais recente -> mais antigo)
  const [episodes, setEpisodes] = useState<Episode[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.EPISODES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return mergeWithAutoEpisodes(parsed);
        }
      }
    } catch {
      // Fallback
    }
    return buildAutoEpisodes();
  });

  // 2. Current active episode state (inicia pelo mais recente quando não houver progresso salvo)
  const [currentEpisodeId, setCurrentEpisodeId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_ID);
      if (saved && episodes.some((ep) => ep.id === saved)) return saved;
    } catch {
      // Fallback
    }
    return episodes[0]?.id || 'qac-193';
  });

  // 3. Watch state history
  const [watchStates, setWatchStates] = useState<Record<string, WatchState>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.WATCH_STATES);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return {};
  });

  // 4. Player settings
  const [settings, setSettings] = useState<PlayerSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return {
      autoAdvance: true,
      theaterMode: false,
      lightsOff: false,
      sandboxMode: false
    };
  });

  // 5. Theme and Customization settings
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return INITIAL_THEME_SETTINGS;
  });

  // Detecta se está rodando dentro do ambiente de edição/preview do AI Studio
  const isAIStudioPreview = useMemo(() => {
    if (typeof window === 'undefined') return false;

    const capacitor = (
      window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }
    ).Capacitor;
    if (capacitor?.isNativePlatform?.()) return false;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isStandalone) return false;

    const host = window.location.hostname || '';
    if (host.startsWith('ais-dev-') || host === 'localhost' || host === '127.0.0.1') {
      return true;
    }
    try {
      return window.self !== window.top && (document.referrer || '').includes('aistudio');
    } catch {
      return false;
    }
  }, []);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isCustomizationOpen, setIsCustomizationOpen] = useState(false);
  const [quickCopied, setQuickCopied] = useState(false);
  const [quickDownloaded, setQuickDownloaded] = useState(false);

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.EPISODES, JSON.stringify(episodes));
    } catch {
      // Ignore
    }
  }, [episodes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_ID, currentEpisodeId);
    } catch {
      // Ignore
    }
  }, [currentEpisodeId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WATCH_STATES, JSON.stringify(watchStates));
    } catch {
      // Ignore
    }
  }, [watchStates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(themeSettings));
    } catch {
      // Ignore
    }
    document.title = `${themeSettings.appTitle} - Player de Episódios`;
  }, [themeSettings]);

  // Current episode object
  const currentEpisode =
    episodes.find((ep) => ep.id === currentEpisodeId) || episodes[0] || INITIAL_EPISODES[0];

  // Handlers
  const handleSelectEpisode = useCallback((episode: Episode) => {
    setCurrentEpisodeId(episode.id);
    setWatchStates((prev) => ({
      ...prev,
      [episode.id]: {
        ...prev[episode.id],
        watched: prev[episode.id]?.watched || false,
        lastWatchedAt: new Date().toISOString()
      }
    }));
    requestAnimationFrame(() => {
      const playerEl = document.getElementById('player-view');
      if (playerEl) {
        playerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }, []);

  const handleToggleWatched = useCallback((id: string, watched: boolean) => {
    setWatchStates((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        watched,
        lastWatchedAt: watched ? new Date().toISOString() : prev[id]?.lastWatchedAt
      }
    }));
  }, []);

  const handleSaveNote = useCallback((episodeId: string, note: string) => {
    setWatchStates((prev) => ({
      ...prev,
      [episodeId]: {
        ...prev[episodeId],
        watched: prev[episodeId]?.watched || false,
        note
      }
    }));
  }, []);

  const handleAddEpisode = (newEpisode: Episode) => {
    setEpisodes((prev) => sortEpisodesChronologically([...prev, newEpisode]));
    handleSelectEpisode(newEpisode);
  };

  const handleDeleteEpisode = (id: string) => {
    setEpisodes((prev) => {
      const filtered = sortEpisodesChronologically(prev.filter((ep) => ep.id !== id));
      if (currentEpisodeId === id && filtered.length > 0) {
        setCurrentEpisodeId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleResetEpisodes = () => {
    if (window.confirm('Deseja restaurar a lista automática de capítulos de Quem Ama Cuida até a data de hoje?')) {
      const fresh = buildAutoEpisodes();
      setEpisodes(fresh);
      if (fresh.length > 0) {
        setCurrentEpisodeId(fresh[0].id);
      }
    }
  };

  const handleScrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Quick Copy HTML Handler
  const handleQuickCopyHtml = async () => {
    try {
      const code = generateStandaloneHtml(episodes, themeSettings);
      await navigator.clipboard.writeText(code);
      setQuickCopied(true);
      setTimeout(() => setQuickCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  // Quick Download HTML Handler
  const handleQuickDownloadHtml = () => {
    try {
      const code = generateStandaloneHtml(episodes, themeSettings);
      const blob = new Blob([code], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'index.html';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setQuickDownloaded(true);
      setTimeout(() => setQuickDownloaded(false), 2200);
    } catch {
      // Fallback
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === 'Escape') {
        if (settings.lightsOff) {
          setSettings((prev) => ({ ...prev, lightsOff: false }));
        }
        setIsAddModalOpen(false);
        setIsShortcutsModalOpen(false);
        setIsCustomizationOpen(false);
      } else if (e.key === 't' || e.key === 'T') {
        setSettings((prev) => ({ ...prev, theaterMode: !prev.theaterMode }));
      } else if (e.key === 'l' || e.key === 'L') {
        setSettings((prev) => ({ ...prev, lightsOff: !prev.lightsOff }));
      } else if (e.key === 'm' || e.key === 'M') {
        const isWatched = watchStates[currentEpisode.id]?.watched;
        handleToggleWatched(currentEpisode.id, !isWatched);
      } else if (e.key === 'n' || e.key === 'N' || e.key === 'ArrowRight') {
        const currentIndex = episodes.findIndex((ep) => ep.id === currentEpisode.id);
        if (currentIndex < episodes.length - 1) {
          handleSelectEpisode(episodes[currentIndex + 1]);
        }
      } else if (e.key === 'p' || e.key === 'P' || e.key === 'ArrowLeft') {
        const currentIndex = episodes.findIndex((ep) => ep.id === currentEpisode.id);
        if (currentIndex > 0) {
          handleSelectEpisode(episodes[currentIndex - 1]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentEpisode, episodes, settings.lightsOff, watchStates, handleSelectEpisode, handleToggleWatched]);

  const nextSuggestion = Math.max(...episodes.map((ep) => ep.chapterNumber), 140) + 1;
  const isCurrentWatched = watchStates[currentEpisode.id]?.watched || false;

  // Background style based on theme
  const bgClass =
    themeSettings.bgTone === 'black'
      ? 'bg-[#050505]'
      : themeSettings.bgTone === 'navy'
      ? 'bg-[#070c18]'
      : 'bg-[#0b0f17]';

  return (
    <div className={`min-h-screen flex flex-col ${bgClass} text-slate-100 selection:bg-rose-500 selection:text-white transition-colors duration-300`}>
      {/* Top Bar following 3-zone contract */}
      <Header
        appTitle={themeSettings.appTitle}
        showExportTools={isAIStudioPreview}
        onAddEpisodeClick={() => setIsAddModalOpen(true)}
        onShortcutsClick={() => setIsShortcutsModalOpen(true)}
        onCustomizationClick={() => setIsCustomizationOpen(true)}
        onScrollToSection={handleScrollToSection}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 2xl:px-12 py-4 sm:py-6 space-y-6 sm:space-y-8">
        {/* Quick Customization & Export Bar — visível apenas no AI Studio */}
        {isAIStudioPreview && (
        <section className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 shadow-sm text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
              <FileCode className="w-4 h-4" />
            </div>
            <div>
              <div className="font-semibold text-white flex items-center gap-2">
                <span>Arquivo único index.html configurado</span>
                <span className="text-[11px] font-normal text-slate-400">
                  ({episodes.length} capítulos incluídos)
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Você pode personalizar a aparência e copiar ou baixar o arquivo HTML único para executar localmente.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCustomizationOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Abrir painel de personalização"
            >
              <Palette className="w-3.5 h-3.5 text-rose-400" />
              <span>Personalizar Painel</span>
            </button>

            <button
              type="button"
              onClick={handleQuickCopyHtml}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Copiar código do arquivo index.html"
            >
              {quickCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar HTML</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleQuickDownloadHtml}
              className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Baixar arquivo index.html direto para seu computador"
            >
              {quickDownloaded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Baixado!</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar index.html</span>
                </>
              )}
            </button>
          </div>
        </section>
        )}

        {/* Intro Hero Strip */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-slate-850">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <span>Quem Ama Cuida</span>
              <span aria-hidden="true">·</span>
              <span>MP4 Direto (img.vdkix.com)</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400 flex items-center gap-1 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" /> {episodes.length} capítulos (automático até hoje)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
              <span>{currentEpisode.title}</span>
              <span className="text-base font-normal text-slate-400 hidden sm:inline">
                ({currentEpisode.airDate})
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {isCurrentWatched && (
              <span className="flex items-center gap-1 text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2.5 py-1 rounded">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Assistido</span>
              </span>
            )}
            <a
              href={currentEpisode.streamUrl}
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 hover:text-white flex items-center gap-1 transition-colors px-2.5 py-1 rounded bg-slate-900 border border-slate-800"
            >
              <span>Baixar MP4 Direto</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </section>

        {/* Video Player Section with Theater Layout Control */}
        <section
          id="player-view"
          className={`scroll-mt-20 transition-all duration-300 ${
            settings.theaterMode ? 'w-full max-w-none' : 'w-full'
          }`}
        >
          <VideoPlayer
            currentEpisode={currentEpisode}
            settings={settings}
            onToggleTheater={() =>
              setSettings((prev) => ({ ...prev, theaterMode: !prev.theaterMode }))
            }
            onToggleLights={() =>
              setSettings((prev) => ({ ...prev, lightsOff: !prev.lightsOff }))
            }
            onMarkWatched={handleToggleWatched}
            isWatched={isCurrentWatched}
          />
        </section>

        {/* Controls Section (Next, Prev, Auto-advance, Copy) */}
        <section>
          <EpisodeControls
            currentEpisode={currentEpisode}
            episodes={episodes}
            onSelectEpisode={handleSelectEpisode}
            autoAdvance={settings.autoAdvance}
            onToggleAutoAdvance={() =>
              setSettings((prev) => ({ ...prev, autoAdvance: !prev.autoAdvance }))
            }
          />
        </section>

        {/* Episodes Catalog Section */}
        <section>
          <EpisodeList
            episodes={episodes}
            currentEpisode={currentEpisode}
            watchStates={watchStates}
            onSelectEpisode={handleSelectEpisode}
            onDeleteEpisode={handleDeleteEpisode}
            onResetEpisodes={handleResetEpisodes}
            onAddEpisodeClick={() => setIsAddModalOpen(true)}
            onToggleWatched={handleToggleWatched}
          />
        </section>

        {/* Server Technical Details & Personal Notes */}
        <section>
          <EpisodeDetails
            episode={currentEpisode}
            watchState={watchStates[currentEpisode.id]}
            onSaveNote={handleSaveNote}
          />
        </section>

        {/* Help & Player FAQ Section */}
        <section className="p-6 rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-400 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-rose-500" />
            <span>Guia de Utilização do Player do Servidor</span>
          </h3>
          <p className="leading-relaxed">
            Esta página web unificada incorpora o player nativo hospedado pelo servidor em formato cinema. O player reproduz os fluxos de vídeo configurados para cada capítulo através de parâmetros de slug autenticados.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-3 rounded-lg bg-black/40 border border-slate-800">
              <h4 className="font-semibold text-slate-200 mb-1">Modo Cinema e Luzes</h4>
              <p className="text-[11px] text-slate-400">
                Pressione <kbd className="font-mono text-rose-400">L</kbd> no teclado ou clique no ícone da lua para escurecer o fundo e assistir sem distrações.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-black/40 border border-slate-800">
              <h4 className="font-semibold text-slate-200 mb-1">Modo Teatro Expandido</h4>
              <p className="text-[11px] text-slate-400">
                Pressione <kbd className="font-mono text-rose-400">T</kbd> para alternar entre o tamanho de container padrão e o formato widescreen expandido.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-black/40 border border-slate-800">
              <h4 className="font-semibold text-slate-200 mb-1">Navegação Contínua</h4>
              <p className="text-[11px] text-slate-400">
                Pressione <kbd className="font-mono text-rose-400">N</kbd> para o próximo capítulo ou <kbd className="font-mono text-rose-400">P</kbd> para o anterior.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="w-full border-t border-slate-800/80 bg-[#090d14] py-6 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300">{themeSettings.appTitle}</span>
            <span>·</span>
            <span>Player Unificado de Episódios</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            {isAIStudioPreview && (
              <>
                <button
                  type="button"
                  onClick={() => setIsCustomizationOpen(true)}
                  className="hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Palette className="w-3.5 h-3.5 text-rose-400" />
                  <span>Personalizar & Baixar index.html</span>
                </button>
                <span>·</span>
              </>
            )}
            <button
              type="button"
              onClick={() => handleScrollToSection('player-view')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Voltar ao Topo
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setIsShortcutsModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Atalhos de Teclado
            </button>
          </div>
        </div>
      </footer>

      {/* Customization Modal */}
      <CustomizationModal
        isOpen={isCustomizationOpen}
        onClose={() => setIsCustomizationOpen(false)}
        episodes={episodes}
        settings={themeSettings}
        onUpdateSettings={setThemeSettings}
      />

      {/* Add Episode Modal */}
      <AddEpisodeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddEpisode={handleAddEpisode}
        nextChapterSuggestion={nextSuggestion}
      />

      {/* Shortcuts Modal */}
      <ShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />
    </div>
  );
}
