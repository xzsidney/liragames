import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

export interface GameSideDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  kicker?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

/**
 * Gaveta tática lateral direita (substitui popups centralizados nas ações do jogador).
 */
export function GameSideDrawer({
  open,
  onClose,
  title,
  kicker,
  maxWidthClass = 'max-w-[440px]',
  children,
}: GameSideDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop sutil clicável */}
      <button
        type="button"
        aria-label="Fechar painel lateral"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] cursor-pointer"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`hud-surface relative z-10 mt-[64px] h-[calc(100dvh-64px)] w-full ${maxWidthClass} border-l border-[#d4a853]/45 flex flex-col shadow-[-20px_0_60px_rgba(0,0,0,0.88)]`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4 shrink-0">
          <div className="min-w-0">
            {kicker && (
              <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#d6b267]">
                {kicker}
              </span>
            )}
            <h2 className="font-sans text-base font-extrabold uppercase tracking-wide text-white truncate">
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 font-sans text-xs font-bold text-zinc-200 hover:bg-white/15 hover:text-white transition cursor-pointer"
          >
            <span>Fechar</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  );
}
