import React, { useState, useMemo } from 'react';
import {
  X,
  Palette,
  Download,
  Copy,
  Check,
  Code,
  FileCode,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';
import { Episode, ThemeSettings, AccentColor, BgTone } from '../types';
import { generateStandaloneHtml } from '../utils/generateStandaloneHtml';

interface CustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  episodes: Episode[];
  settings: ThemeSettings;
  onUpdateSettings: (newSettings: ThemeSettings) => void;
}

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
  isOpen,
  onClose,
  episodes,
  settings,
  onUpdateSettings
}) => {
  const [activeTab, setActiveTab] = useState<'visual' | 'code'>('visual');
  const [copied, setCopied] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Generate the standalone HTML string dynamically based on current configuration and episodes
  const generatedHtml = useMemo(() => {
    return generateStandaloneHtml(episodes, settings);
  }, [episodes, settings]);

  const htmlSizeBytes = useMemo(() => {
    return new Blob([generatedHtml]).size;
  }, [generatedHtml]);

  if (!isOpen) return null;

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(generatedHtml);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleDownloadHtml = () => {
    try {
      const blob = new Blob([generatedHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'index.html';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2500);
    } catch {
      // Fallback
    }
  };

  const accentOptions: { id: AccentColor; name: string; bgClass: string; borderClass: string }[] = [
    { id: 'rose', name: 'Vermelho Cinema', bgClass: 'bg-rose-600', borderClass: 'border-rose-500' },
    { id: 'amber', name: 'Âmbar Dourado', bgClass: 'bg-amber-600', borderClass: 'border-amber-500' },
    { id: 'emerald', name: 'Verde Esmeralda', bgClass: 'bg-emerald-600', borderClass: 'border-emerald-500' },
    { id: 'blue', name: 'Azul Elétrico', bgClass: 'bg-blue-600', borderClass: 'border-blue-500' },
    { id: 'purple', name: 'Roxo Ametista', bgClass: 'bg-purple-600', borderClass: 'border-purple-500' },
    { id: 'cyan', name: 'Ciano Neônio', bgClass: 'bg-cyan-600', borderClass: 'border-cyan-500' }
  ];

  const bgToneOptions: { id: BgTone; name: string; desc: string; sampleClass: string }[] = [
    { id: 'slate', name: 'Dark Slate', desc: 'Profundo e equilibrado (#0b0f17)', sampleClass: 'bg-[#0b0f17]' },
    { id: 'black', name: 'Pure Onyx', desc: 'Preto puro para telas OLED (#050505)', sampleClass: 'bg-[#050505]' },
    { id: 'navy', name: 'Midnight Navy', desc: 'Azul marinho noturno (#070c18)', sampleClass: 'bg-[#070c18]' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0f1420] border border-slate-800 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0d121c]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Painel de Personalização & Exportação
              </h3>
              <p className="text-xs text-slate-400">
                Ajuste os parâmetros visuais e copie ou baixe o arquivo <code className="text-rose-400 font-mono">index.html</code> único.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800/80 bg-[#0b0f17]/50 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('visual')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'visual'
                ? 'border-rose-500 text-rose-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Configurações & Visual</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'code'
                ? 'border-rose-500 text-rose-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Visualizar index.html</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-300">
          {activeTab === 'visual' ? (
            <>
              {/* App Title Customization */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-white">
                  Título do Portal / Nome da Série ou Conteúdo
                </label>
                <input
                  type="text"
                  value={settings.appTitle}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, appTitle: e.target.value || 'CineStream' })
                  }
                  placeholder="Ex: CineStream, Quilos Mortais, Novela..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors"
                />
                <span className="text-[11px] text-slate-500">
                  Este nome aparecerá no topo do player, no título da aba do navegador e no arquivo HTML baixado.
                </span>
              </div>

              {/* Accent Color Picker */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-white">
                  Cor de Destaque Visual
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {accentOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, accentColor: opt.id })}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        settings.accentColor === opt.id
                          ? 'bg-slate-800/90 border-rose-500 text-white ring-1 ring-rose-500/40'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full ${opt.bgClass} shrink-0`} />
                      <span className="text-xs font-medium">{opt.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Background Tone Selection */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-white">
                  Tom de Fundo do Ambiente Cinema
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {bgToneOptions.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, bgTone: tone.id })}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                        settings.bgTone === tone.id
                          ? 'bg-slate-800/90 border-rose-500 text-white ring-1 ring-rose-500/40'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`w-3 h-3 rounded-sm border border-slate-700 ${tone.sampleClass}`} />
                        <span className="font-semibold text-xs text-white">{tone.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">{tone.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Export Callout Box */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <FileCode className="w-4 h-4 text-rose-400" />
                    <span>Arquivo Único index.html Pronto para Baixar</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Gera um documento HTML completo e independente com {episodes.length} capítulos ({Math.round(htmlSizeBytes / 1024)} KB), player embutido e sem dependências externas.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleCopyHtml}
                    className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Código</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                  >
                    {downloadSuccess ? (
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
              </div>
            </>
          ) : (
            /* Code View Tab */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-xs">
                  Código-fonte gerado em tempo real ({Math.round(htmlSizeBytes / 1024)} KB)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyHtml}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white transition-colors flex items-center gap-1 font-semibold"
                  >
                    <Download className="w-3 h-3" />
                    <span>Baixar</span>
                  </button>
                </div>
              </div>

              <div className="relative rounded-lg bg-black/80 border border-slate-800 p-3 max-h-72 overflow-y-auto">
                <pre className="font-mono text-[11px] text-slate-300 leading-relaxed whitespace-pre-wrap select-all">
                  {generatedHtml}
                </pre>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-start gap-2 text-slate-400 text-[11px]">
                <Info className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  Basta clicar em <strong>Baixar index.html</strong> e abrir o arquivo baixado com dois cliques em qualquer navegador (Chrome, Edge, Firefox, Safari ou celular), sem precisar de internet ou servidor web para a interface carregar.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-[#0d121c] text-xs">
          <div className="text-slate-400">
            {episodes.length} capítulos incluídos no pacote exportável
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyHtml}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Código Copiado' : 'Copiar index.html'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar Arquivo index.html</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
