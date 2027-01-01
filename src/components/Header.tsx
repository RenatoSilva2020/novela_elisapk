import React from 'react';
import { Plus, Keyboard, Palette, Download } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  appTitle: string;
  showExportTools?: boolean;
  onAddEpisodeClick: () => void;
  onShortcutsClick: () => void;
  onCustomizationClick: () => void;
  onScrollToSection: (id: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  appTitle,
  showExportTools = true,
  onAddEpisodeClick,
  onShortcutsClick,
  onCustomizationClick,
  onScrollToSection
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-[#0b0f17]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single text element) */}
        <a
          href="#player"
          onClick={(e) => {
            e.preventDefault();
            onScrollToSection('player-view');
          }}
          className="text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          {(() => {
            const parts = appTitle.trim().split(/\s+/);
            if (parts.length > 1) {
              return (
                <>
                  <span className="text-rose-500">{parts[0]}</span>
                  <span>{parts.slice(1).join(' ')}</span>
                </>
              );
            }
            return (
              <>
                <span className="text-rose-500">{appTitle.slice(0, 4)}</span>
                <span>{appTitle.slice(4)}</span>
              </>
            );
          })()}
        </a>

        {/* Zone 2: Single-line clean navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            onClick={() => onScrollToSection('player-view')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Player
          </button>
          <button
            onClick={() => onScrollToSection('episodes-catalog')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Lista de Capítulos
          </button>
          <button
            onClick={() => onScrollToSection('stream-info')}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Servidor
          </button>
          {showExportTools && (
            <button
              onClick={onCustomizationClick}
              className="text-rose-400 hover:text-rose-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
              title="Personalizar tema e copiar/baixar o arquivo index.html"
            >
              <Palette className="w-4 h-4" />
              <span>Personalizar & Baixar HTML</span>
            </button>
          )}
          <button
            onClick={onShortcutsClick}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            title="Ver atalhos do teclado"
          >
            <Keyboard className="w-4 h-4 opacity-70" />
            <span>Atalhos</span>
          </button>
        </nav>

        {/* Zone 3: Primary actions & PWA install button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <PWAInstallButton />

          {showExportTools && (
            <button
              type="button"
              onClick={onCustomizationClick}
              className="px-3.5 py-1.5 text-xs font-semibold text-rose-300 bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800/80 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer md:hidden"
              title="Personalizar e Baixar HTML"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar HTML</span>
            </button>
          )}

          <button
            type="button"
            onClick={onAddEpisodeClick}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Novo Capítulo</span>
          </button>
        </div>
      </div>
    </header>
  );
};

