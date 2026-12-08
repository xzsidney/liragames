import { Building2, Clock, Moon, ScrollText } from 'lucide-react';
import type { ActiveIdleMissionResponse } from '@/features/character/types/characterDetail';
import { cn } from '@/shared/lib/cn';

export interface RefugeActionDockProps {
  securityLevel: number;
  luxuryLevel: number;
  activeMission?: ActiveIdleMissionResponse | null;
  activitiesCount: number;
  isAwayFromHaven: boolean;
  onOpenRest: () => void;
  onOpenUpgrade: () => void;
  onOpenOperations: () => void;
  onOpenMobilityLog: () => void;
  embedded?: boolean;
  className?: string;
}

export function RefugeActionDock({
  securityLevel,
  luxuryLevel,
  activeMission,
  activitiesCount,
  isAwayFromHaven,
  onOpenRest,
  onOpenUpgrade,
  onOpenOperations,
  onOpenMobilityLog,
  embedded = false,
  className,
}: RefugeActionDockProps) {
  const opsSub = activeMission
    ? activeMission.readyToResolve
      ? 'Recompensa pronta!'
      : '1 operação em curso'
    : 'Caçadas & Missões';

  const cardShadow = embedded
    ? 'shadow-md'
    : 'backdrop-blur-md shadow-[0_14px_34px_rgba(0,0,0,0.78)]';

  return (
    <section
      aria-label="Ações do Refúgio"
      className={cn('grid grid-cols-2 gap-2', className)}
    >
      {/* 1. Descansar / Nova Noite (Primário Carmesim) */}
      <button
        type="button"
        onClick={onOpenRest}
        className={cn(
          'group flex items-center gap-2.5 rounded-xl border p-2.5 sm:p-3 text-left transition-all duration-150 cursor-pointer hover:-translate-y-0.5',
          cardShadow,
          isAwayFromHaven
            ? 'border-amber-400/60 bg-charcoal/95 hover:border-amber-300'
            : 'border-red-400/65 bg-blood/85 hover:bg-blood-hover/95 hover:border-red-300',
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-obsidian/55 text-gold-bright">
          <Moon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <strong className="block font-serif text-xs sm:text-sm font-bold leading-tight text-white truncate">
            Descansar
          </strong>
          <small className="mt-0.5 block font-sans text-[11px] sm:text-xs text-parchment-warm truncate">
            {isAwayFromHaven ? 'Rouse • Retornar' : 'Rouse • 20:00'}
          </small>
        </span>
      </button>

      {/* 2. Moradia */}
      <button
        type="button"
        onClick={onOpenUpgrade}
        className={cn(
          'group flex items-center gap-2.5 rounded-xl border border-gold-antique/45 bg-charcoal/90 p-2.5 sm:p-3 text-left transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:border-gold-bright hover:bg-surface',
          cardShadow,
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold-antique/40 bg-obsidian text-gold-bright">
          <Building2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <strong className="block font-serif text-xs sm:text-sm font-bold leading-tight text-white truncate">
            Moradia
          </strong>
          <small className="mt-0.5 block font-sans text-[11px] sm:text-xs text-parchment-warm truncate">
            Seg. {securityLevel}/5 • Conf. {luxuryLevel}/5
          </small>
        </span>
      </button>

      {/* 3. Operações */}
      <button
        type="button"
        onClick={onOpenOperations}
        className={cn(
          'group flex items-center gap-2.5 rounded-xl border bg-charcoal/90 p-2.5 sm:p-3 text-left transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:bg-surface',
          cardShadow,
          activeMission
            ? 'border-cyan-400/65 hover:border-cyan-300'
            : 'border-gold-antique/45 hover:border-gold-bright',
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/45 bg-obsidian text-cyan-300">
          <Clock className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <strong className="block font-serif text-xs sm:text-sm font-bold leading-tight text-white truncate">
            Operações
          </strong>
          <small
            className={cn(
              'mt-0.5 block font-sans text-[11px] sm:text-xs truncate',
              activeMission ? 'text-cyan-300 font-semibold' : 'text-parchment-warm',
            )}
          >
            {opsSub}
          </small>
        </span>
      </button>

      {/* 4. Diário & Frota */}
      <button
        type="button"
        onClick={onOpenMobilityLog}
        className={cn(
          'group flex items-center gap-2.5 rounded-xl border border-gold-antique/45 bg-charcoal/90 p-2.5 sm:p-3 text-left transition-all duration-150 cursor-pointer hover:-translate-y-0.5 hover:border-gold-bright hover:bg-surface',
          cardShadow,
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold-antique/40 bg-obsidian text-gold-bright">
          <ScrollText className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <strong className="block font-serif text-xs sm:text-sm font-bold leading-tight text-white truncate">
            Diário &amp; Frota
          </strong>
          <small className="mt-0.5 block font-sans text-[11px] sm:text-xs text-parchment-warm truncate">
            {activitiesCount} {activitiesCount === 1 ? 'registro' : 'registros'} • Histórico
          </small>
        </span>
      </button>
    </section>
  );
}
