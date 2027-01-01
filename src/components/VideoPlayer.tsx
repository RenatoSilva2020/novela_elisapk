import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Maximize2,
  Minimize2,
  RotateCw,
  Tv,
  Moon,
  Sun,
  ShieldAlert,
  CheckCircle2,
  Sparkles,
  Download
} from 'lucide-react';
import { Episode, PlayerSettings } from '../types';

interface VideoPlayerProps {
  currentEpisode: Episode;
  settings: PlayerSettings;
  onToggleTheater: () => void;
  onToggleLights: () => void;
  onMarkWatched: (id: string, watched: boolean) => void;
  isWatched: boolean;
}

type FullscreenVideoElement = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
  webkitSupportsFullscreen?: boolean;
};

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  currentEpisode,
  settings,
  onToggleTheater,
  onToggleLights,
  onMarkWatched,
  isWatched
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [showDirectLinkNotice, setShowDirectLinkNotice] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);

  // Reset loading & play state whenever episode changes or player reloads
  useEffect(() => {
    setIsLoading(true);
    setVideoError(false);
    setIsPlaying(false);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, [currentEpisode.streamUrl, reloadKey]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleTogglePlayPause = useCallback(async () => {
    const video = videoRef.current;
    if (!video || videoError) return;
    try {
      if (video.paused || video.ended) {
        await video.play();
      } else {
        video.pause();
      }
    } catch {
      // Navegador pode bloquear reprodução automática sem interação direta
    }
  }, [videoError]);

  const handleToggleFullscreen = useCallback(async () => {
    const video = videoRef.current as FullscreenVideoElement | null;
    const container = containerRef.current;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (container?.requestFullscreen) {
        await container.requestFullscreen();
        return;
      }
      if (video?.requestFullscreen) {
        await video.requestFullscreen();
        return;
      }
      if (video?.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } catch {
      if (video?.webkitEnterFullscreen) {
        try {
          video.webkitEnterFullscreen();
        } catch {
          // Ignore fallback errors
        }
      }
    }
  }, []);

  // Atalhos de teclado/controle: Espaço/K (Play/Pause) e F (Tela cheia)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tag)) {
        return;
      }
      if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        handleTogglePlayPause();
      } else if (e.code === 'Space' && tag !== 'VIDEO') {
        e.preventDefault();
        handleTogglePlayPause();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTogglePlayPause, handleToggleFullscreen]);

  const handleReload = () => {
    setReloadKey((prev) => prev + 1);
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Lights Off Backdrop */}
      {settings.lightsOff && (
        <div
          className="fixed inset-0 bg-black/90 z-30 transition-opacity duration-300"
          onClick={onToggleLights}
          title="Clique fora para acender as luzes"
        />
      )}

      {/* Main Video Container */}
      <div
        ref={containerRef}
        className={`relative w-full rounded-xl overflow-hidden bg-black border border-slate-800 shadow-2xl transition-all duration-300 flex flex-col ${
          settings.lightsOff ? 'z-40 ring-2 ring-rose-500/40' : ''
        } ${isFullscreen ? 'rounded-none border-0 h-screen' : ''}`}
      >
        {/* Top Control Bar inside Player Container */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-gradient-to-b from-black/90 via-black/70 to-black/40 text-xs sm:text-sm text-slate-300 z-10 select-none">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
            <span className="font-semibold text-white tracking-wide truncate">
              {currentEpisode.title}
            </span>
            <span className="text-slate-500 hidden sm:inline">·</span>
            <span className="text-slate-400 text-xs sm:text-sm hidden sm:inline">
              {currentEpisode.airDate}
            </span>
            <span className="text-slate-500 hidden md:inline">·</span>
            <span className="text-slate-400 font-mono text-[11px] hidden md:inline">
              {currentEpisode.slug}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Reload Stream */}
            <button
              type="button"
              onClick={handleReload}
              className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Recarregar vídeo (R)"
              aria-label="Recarregar vídeo"
            >
              <RotateCw className="w-4 h-4 sm:w-4 sm:h-4" />
            </button>

            {/* Lights Off Toggle */}
            <button
              type="button"
              onClick={onToggleLights}
              className={`p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer ${
                settings.lightsOff ? 'text-amber-400 bg-white/10' : 'text-slate-300 hover:text-white'
              }`}
              title={settings.lightsOff ? 'Acender as luzes (L)' : 'Modo Cinema / Apagar luzes (L)'}
              aria-label="Alternar luzes"
            >
              {settings.lightsOff ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Theater Mode Toggle */}
            <button
              type="button"
              onClick={onToggleTheater}
              className={`p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer hidden md:flex ${
                settings.theaterMode ? 'text-rose-400 bg-white/10' : 'text-slate-300 hover:text-white'
              }`}
              title={settings.theaterMode ? 'Modo normal (T)' : 'Modo teatro expandido (T)'}
              aria-label="Alternar modo teatro"
            >
              <Tv className="w-4 h-4" />
            </button>

            {/* Direct MP4 Download */}
            <a
              href={currentEpisode.streamUrl}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
              title="Baixar arquivo MP4 diretamente"
              aria-label="Baixar MP4"
            >
              <Download className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* 16:9 Video Aspect Ratio Frame */}
        <div className={`relative w-full bg-[#05070a] ${isFullscreen ? 'flex-1 min-h-0' : 'aspect-video'}`}>
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 z-20 gap-3 pointer-events-none">
              <div className="w-9 h-9 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
              <div className="flex flex-col items-center gap-1 px-4 text-center">
                <p className="text-xs sm:text-sm font-medium text-slate-200">
                  Carregando vídeo MP4...
                </p>
                <p className="text-[11px] sm:text-xs text-slate-400">
                  Conectando a {currentEpisode.title}
                </p>
              </div>
            </div>
          )}

          {/* Native HTML5 MP4 Player */}
          <video
            key={`${currentEpisode.streamUrl}-${reloadKey}`}
            ref={videoRef}
            src={currentEpisode.streamUrl}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full bg-black object-contain"
            onLoadedMetadata={() => setIsLoading(false)}
            onCanPlay={() => setIsLoading(false)}
            onPlay={() => {
              setIsLoading(false);
              setIsPlaying(true);
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onError={() => {
              setIsLoading(false);
              setIsPlaying(false);
              setVideoError(true);
            }}
          />

          {/* Error Fallback */}
          {videoError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 z-20 p-6 text-center gap-3">
              <ShieldAlert className="w-8 h-8 text-amber-400" />
              <div className="space-y-1 max-w-md">
                <p className="text-sm font-semibold text-white">
                  Não foi possível reproduzir o MP4 diretamente.
                </p>
                <p className="text-xs text-slate-400">
                  Este capítulo pode ainda não estar disponível nessa data ou a conexão foi interrompida. Tente recarregar ou baixar o arquivo diretamente.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleReload}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Recarregar</span>
                </button>
                <a
                  href={currentEpisode.streamUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar MP4</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Primary Control Bar (Play/Pause, Fullscreen, Watched, Download) */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-900/95 border-t border-slate-800 text-xs sm:text-sm">
          {/* Primary Playback Actions — large touch & TV-remote friendly targets */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlayPause}
              disabled={videoError}
              className="flex-1 sm:flex-none min-h-[42px] sm:min-h-[40px] 2xl:min-h-[48px] px-4 2xl:px-6 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
              title={isPlaying ? 'Pausar vídeo (Espaço / K)' : 'Reproduzir vídeo (Espaço / K)'}
              aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 2xl:w-5 2xl:h-5 fill-current" />
                  <span>Pausar</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 2xl:w-5 2xl:h-5 fill-current" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="flex-1 sm:flex-none min-h-[42px] sm:min-h-[40px] 2xl:min-h-[48px] px-4 2xl:px-5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              title={isFullscreen ? 'Sair da tela cheia (F)' : 'Abrir em tela cheia (F)'}
              aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-4 h-4 2xl:w-5 2xl:h-5" />
                  <span>Sair da Tela Cheia</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-4 h-4 2xl:w-5 2xl:h-5" />
                  <span>Tela Cheia</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onMarkWatched(currentEpisode.id, !isWatched)}
              className={`min-h-[42px] sm:min-h-[40px] 2xl:min-h-[48px] flex items-center justify-center gap-1.5 px-3 rounded-lg transition-colors font-medium cursor-pointer text-xs sm:text-sm ${
                isWatched
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{isWatched ? 'Assistido' : 'Marcar Assistido'}</span>
            </button>
          </div>

          {/* Secondary Info & Download Actions */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
            <span className="text-slate-400 flex items-center gap-1 text-xs">
              <Sparkles className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>MP4 direto sem anúncios</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowDirectLinkNotice(!showDirectLinkNotice)}
                className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer text-xs py-1.5"
              >
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>Ajuda</span>
              </button>

              <a
                href={currentEpisode.streamUrl}
                target="_blank"
                rel="noreferrer"
                className="min-h-[38px] px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium flex items-center gap-1.5 transition-colors text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Baixar MP4</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Troubleshooting notice drawer */}
      {showDirectLinkNotice && (
        <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-300 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-white flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Dicas de Reprodução e Download
            </h4>
            <button
              type="button"
              onClick={() => setShowDirectLinkNotice(false)}
              className="text-slate-500 hover:text-slate-300 font-bold cursor-pointer px-2 py-1"
              aria-label="Fechar dicas"
            >
              ✕
            </button>
          </div>
          <p className="text-slate-400 leading-relaxed">
            O vídeo é reproduzido diretamente de <code className="text-rose-400 font-mono">img.vdkix.com:9001</code> no player nativo, sem anúncios. Atalhos no PC/TV: <kbd className="font-mono text-rose-400">Espaço</kbd> ou <kbd className="font-mono text-rose-400">K</kbd> para Play/Pause e <kbd className="font-mono text-rose-400">F</kbd> para Tela Cheia.
          </p>
          <ul className="list-disc list-inside space-y-1 text-slate-300">
            <li>Se quiser assistir offline ou avançar rapidamente na barra do vídeo, clique em <strong>Baixar MP4</strong>.</li>
            <li>Clique em <strong>Recarregar</strong> no topo do player caso a conexão trave ou demore a iniciar.</li>
          </ul>
        </div>
      )}
    </div>
  );
};
