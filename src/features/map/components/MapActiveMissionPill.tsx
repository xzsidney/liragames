import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Home, Sun } from 'lucide-react';
import { useMissionCountdown } from '@/features/character/hooks/useMissionCountdown';
import type { ActiveIdleMissionResponse } from '@/features/character/types/characterDetail';
import { cn } from '@/shared/lib/cn';

export interface MapActiveMissionPillProps {
  characterId: string;
  mission: ActiveIdleMissionResponse;
  onOpenOperations?: () => void;
  onCountdownZero?: () => void;
  className?: string;
}

export function MapActiveMissionPill({
  characterId,
  mission,
  onOpenOperations,
  onCountdownZero,
  className,
}: MapActiveMissionPillProps) {
  const isPaused = Boolean(mission.isPausedBySunHazard);
  const countdown = useMissionCountdown(mission.expiresAt, isPaused, onCountdownZero);

  const isReady = Boolean(mission.readyToResolve) || (!isPaused && countdown.isExpired);
  const title =
    mission.currentReport?.title ??
    mission.DefinitionMissionIdle?.title ??
    'Operação Ativa';

  const statusText = isPaused
    ? 'Sol'
    : isReady
      ? 'Coletar'
      : countdown.formatted;

  return (
    <div
      aria-live="polite"
      className={cn(
        'inline-flex items-center gap-1 rounded-full border bg-obsidian/90 p-1 backdrop-blur-md shadow-[0_12px_30px_rgba(0,0,0,0.82)]',
        isPaused
          ? 'border-red-500/60'
          : isReady
            ? 'border-emerald-400/65'
            : 'border-cyan-500/45',
        className,
      )}
    >
      <button
        type="button"
        onClick={onOpenOperations}
        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-left transition-colors hover:bg-charcoal/80 cursor-pointer"
      >
        {isPaused ? (
          <Sun className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
        ) : isReady ? (
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
        ) : (
          <Clock className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
        )}

        <span className="max-w-[115px] sm:max-w-[175px] truncate font-serif text-[10.5px] font-bold text-parchment">
          {title}
        </span>

        <span
          className={cn(
            'font-mono text-[10.5px] font-bold',
            isPaused
              ? 'text-red-300'
              : isReady
                ? 'text-emerald-300'
                : 'text-cyan-300',
          )}
        >
          {statusText}
        </span>
      </button>

      <Link
        to={`/personagem/${characterId}`}
        title="Acompanhar no Refúgio"
        aria-label="Acompanhar operação no Refúgio"
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold-antique/35 bg-charcoal text-gold-bright hover:border-gold-bright hover:bg-obsidian transition-colors"
      >
        <Home className="h-3 w-3" aria-hidden="true" />
      </Link>
    </div>
  );
}
