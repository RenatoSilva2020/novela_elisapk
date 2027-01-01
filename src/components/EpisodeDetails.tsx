import React, { useState, useEffect } from 'react';
import { Server, Key, FileText, Check, Copy, ExternalLink, ShieldCheck, Clock } from 'lucide-react';
import { Episode, WatchState } from '../types';

interface EpisodeDetailsProps {
  episode: Episode;
  watchState: WatchState | undefined;
  onSaveNote: (episodeId: string, note: string) => void;
}

export const EpisodeDetails: React.FC<EpisodeDetailsProps> = ({
  episode,
  watchState,
  onSaveNote
}) => {
  const [noteText, setNoteText] = useState(watchState?.note || '');
  const [savedNotification, setSavedNotification] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    setNoteText(watchState?.note || '');
  }, [episode.id, watchState?.note]);

  // Parse stream parameters from URL
  const parsedParams = React.useMemo(() => {
    try {
      const url = new URL(episode.streamUrl);
      const slug = url.searchParams.get('slug') || episode.slug;
      const expire = url.searchParams.get('e');
      const token = url.searchParams.get('t');

      let expireFormatted = '';
      if (expire) {
        const date = new Date(parseInt(expire, 10) * 1000);
        if (!isNaN(date.getTime())) {
          expireFormatted = date.toLocaleString('pt-BR');
        }
      }

      return {
        host: url.hostname,
        slug,
        expireFormatted: expireFormatted || null,
        token: token ? `${token.substring(0, 12)}...${token.substring(token.length - 8)}` : null
      };
    } catch {
      return {
        host: 'img.vdkix.com',
        slug: episode.slug,
        expireFormatted: null,
        token: null
      };
    }
  }, [episode.streamUrl, episode.slug]);

  const handleSaveNote = () => {
    onSaveNote(episode.id, noteText);
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2000);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(episode.streamUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div id="stream-info" className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
      {/* Stream Server Diagnostics Card */}
      <div className="flex flex-col justify-between p-5 rounded-xl bg-slate-900/70 border border-slate-800">
        <div>
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-rose-500" />
              <span>Parâmetros da Conexão do Servidor</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              {parsedParams.token ? 'Stream Autenticado' : parsedParams.host}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Servidor de Origem:</span>
              <span className="font-mono text-slate-200">{parsedParams.host}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Identificador (Slug):</span>
              <span className="font-mono text-rose-400 font-semibold">{parsedParams.slug}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
              <span className="text-slate-400">Data de Exibição:</span>
              <span className="font-mono text-slate-200 flex items-center gap-1 tabular-nums">
                <Clock className="w-3 h-3 text-slate-400" />
                {episode.airDate}
              </span>
            </div>

            {parsedParams.expireFormatted && (
              <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Validade do Token:</span>
                <span className="font-mono text-slate-200 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {parsedParams.expireFormatted}
                </span>
              </div>
            )}

            {parsedParams.token && (
              <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Hash de Sessão:</span>
                <span className="font-mono text-slate-400 text-[11px]">{parsedParams.token}</span>
              </div>
            )}
          </div>
        </div>

        {/* URL Box */}
        <div className="mt-4 pt-3 border-t border-slate-800">
          <div className="text-[11px] text-slate-400 mb-1 flex items-center justify-between">
            <span>Link completo da transmissão:</span>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copiar URL</span>
                </>
              )}
            </button>
          </div>
          <div className="p-2 rounded bg-black/60 border border-slate-800 text-[11px] font-mono text-slate-400 truncate select-all">
            {episode.streamUrl}
          </div>
        </div>
      </div>

      {/* Personal Notes Card */}
      <div className="flex flex-col justify-between p-5 rounded-xl bg-slate-900/70 border border-slate-800">
        <div>
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-rose-500" />
              <span>Anotações deste Capítulo ({episode.title})</span>
            </h3>
            {savedNotification && (
              <span className="text-xs text-emerald-400 font-medium flex items-center gap-1 animate-fadeIn">
                <Check className="w-3.5 h-3.5" /> Salvo!
              </span>
            )}
          </div>

          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Exemplo: Parei no minuto 32:40, momento chave da discussão sobre os arquivos..."
            rows={4}
            className="w-full bg-black/50 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors resize-none"
          />
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800 text-xs">
          <span className="text-slate-500">Salvo localmente no seu navegador</span>
          <button
            type="button"
            onClick={handleSaveNote}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-medium transition-colors cursor-pointer"
          >
            Salvar Anotação
          </button>
        </div>
      </div>
    </div>
  );
};
