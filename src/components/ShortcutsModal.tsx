import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'N ou Seta Direita', action: 'Ir para o próximo capítulo' },
    { key: 'P ou Seta Esquerda', action: 'Voltar ao capítulo anterior' },
    { key: 'T', action: 'Alternar Modo Teatro (expandir/recolher)' },
    { key: 'L', action: 'Alternar Modo Luzes Apagadas (Cinema)' },
    { key: 'R', action: 'Recarregar player do servidor' },
    { key: 'M', action: 'Marcar capítulo atual como assistido' },
    { key: 'Esc', action: 'Fechar janelas modais e desativar luzes apagadas' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md rounded-2xl bg-[#0e131f] border border-slate-800 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
          <Keyboard className="w-5 h-5 text-rose-500" />
          <span>Atalhos do Teclado</span>
        </h3>
        <p className="text-xs text-slate-400 mb-5">
          Controle a sua navegação e o ambiente de visualização usando teclas rápidas.
        </p>

        <div className="space-y-2.5">
          {shortcuts.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/70 border border-slate-800/80 text-xs"
            >
              <span className="text-slate-300">{item.action}</span>
              <kbd className="px-2 py-1 rounded bg-black/60 border border-slate-700 text-[11px] font-mono text-rose-400">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 text-center">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
