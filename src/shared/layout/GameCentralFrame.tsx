import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export interface GameCentralFrameProps {
  children: ReactNode;
  scrollable?: boolean;
  maxWidthClass?: string;
  className?: string;
}

/**
 * Container central translúcido com cantoneiras douradas (template global v6)
 * que se adapta à altura do monitor sem criar barra de rolagem na janela principal.
 */
export function GameCentralFrame({
  children,
  scrollable = true,
  maxWidthClass = 'max-w-[1160px]',
  className,
}: GameCentralFrameProps) {
  return (
    <div
      className={cn(
        'relative z-10 mx-auto w-full flex-1 min-h-0 px-3 sm:px-5 py-3 sm:py-4 flex',
        maxWidthClass,
      )}
    >
      <section
        className={cn(
          'hud-surface corner-frame relative w-full h-full rounded-2xl flex flex-col min-h-0 overflow-hidden',
          className,
        )}
      >
        <div
          className={cn(
            'flex-1 min-h-0 w-full p-4 sm:p-6 flex flex-col overflow-x-hidden',
            scrollable ? 'overflow-y-auto' : 'overflow-y-hidden',
          )}
        >
          {children}
        </div>
      </section>
    </div>
  );
}
