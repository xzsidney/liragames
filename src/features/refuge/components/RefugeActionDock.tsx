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
  className,
}: RefugeActionDockProps) {
  const opsSub = activeMission
    ? activeMission.readyToResolve
      ? 'Recompensa pronta!'
      : '1 operação em curso'
    : 'Caçadas & Missões';

  return (
    <section
      aria-label="Ações do Refúgio"
      className={cn('grid grid-cols-2 gap-2.5', className)}
    >
      {/* 1. Descansar / Nova Noite (Primário Carmesim) */}
      <button
        type="button"
        onClick={onOpenRest}
        className={cn(
          'group flex items-center gap-3 rounded-2xl border p-3.5 text-left backdrop-blur-md transition-all duration-150 cursor-pointer shadow-[0_14px_34px_rgba(0,0,0,0.78)] hover:-translate-y-0.5',
          isAwayFromHaven
            ? 'border-amber-400/50 bg-charcoal/85 hover:border-amber-300'
            : 'border-red-400/55 bg-blood/75 hover:bg-blood-hover/85 hover:border-red-300',
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-obsidian/45 text-gold-bright">
          <Moon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <strong className="block font-serif text-xs sm:text-sm font-bold leading-tight text-white truncate">
            Descansar / Nova Noite
          </strong>
          <small className="mt-0.5 block font-sans text-[11px] text-parchment-warm/85 truncate">
            {isAwayFromHaven ? 'Rouse Check • Retornar' : 'Rouse Check • 20:00'}
          </small>
        </span>
      </button>

      {/* 2. Evoluir Moradia */}
      <button
        type="button"
        onClick={onOpenUpgrade}
        className="group flex items-center gap-3 rounded-2xl border border-gold-antique/40 bg-obsidian/88 p-3.5 text-left backdrop-blur-md transition-all duration-150 cursor-pointer shadow-[0_14px_34px_rgba(0,0,0,0.78)] hover:-translate-y-0.5 hover:border-gold-bright hover:bg-charcoal/95"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold-antique/35 bg-charcoal text-gold-bright">
          <Building2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <strong className="block font-serif text-xs sm:text-sm font-bold leading-tight text-parchment truncate">
            Evoluir Moradia
          </strong>
          <small className="mt-0.5 block font-sans text-[11px] text-parchment-muted truncate">
            Seg. {securityLevel}/5 • Conf. {luxuryLevel}/5
          </small>
        </span>
      </button>

      {/* 3. Operações (AFK) */}
      <button
        type="button"
        onClick={onOpenOperations}
        className={cn(
          'group flex items-center gap-3 rounded-2xl border bg-obsidian/88 p-3.5 text-left backdrop-blur-md transition-all duration-150 cursor-pointer shadow-[0_14px_34px_rgba(0,0,0,0.78)] hover:-translate-y-0.5 hover:bg-charcoal/95',
          activeMission
            ? 'border-cyan-400/55 hover:border-cyan-300'
            : 'border-gold-antique/40 hover:border-gold-bright',
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-500/35 bg-charcoal text-cyan-300">
          <Clock className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <strong className="block font-serif text-xs sm:text-sm font-bold leading-tight text-parchment truncate">
            Operações (AFK)
          </strong>
          <small
            className={cn(
              'mt-0.5 block font-sans text-[11px] truncate',
              activeMission ? 'text-cyan-300 font-semibold' : 'text-parchment-muted',
            )}
          >
            {opsSub}
          </small>
        </span>
      </button>

      {/* 4. Diário & Garagem */}
      <button
        type="button"
        onClick={onOpenMobilityLog}
        className="group flex items-center gap-3 rounded-2xl border border-gold-antique/40 bg-obsidian/88 p-3.5 text-left backdrop-blur-md transition-all duration-150 cursor-pointer shadow-[0_14px_34px_rgba(0,0,0,0.78)] hover:-translate-y-0.5 hover:border-gold-bright hover:bg-charcoal/95"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold-antique/35 bg-charcoal text-gold-bright">
          <ScrollText className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <strong className="block font-serif text-xs sm:text-sm font-bold leading-tight text-parchment truncate">
            Diário &amp; Garagem
          </strong>
          <small className="mt-0.5 block font-sans text-[11px] text-parchment-muted truncate">
            {activitiesCount} {activitiesCount === 1 ? 'registro' : 'registros'} • Frota
          </small>
        </span>
      </button>
    </section>
  );
}
