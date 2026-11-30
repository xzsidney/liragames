import { CheckCircle2, Clock, Sun } from 'lucide-react';
import { useMissionCountdown } from '@/features/character/hooks/useMissionCountdown';
import type { ActiveIdleMissionResponse } from '@/features/character/types/characterDetail';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';

export interface RefugeActiveMissionFloatProps {
  mission: ActiveIdleMissionResponse;
  onOpenOperations: () => void;
  onCountdownZero?: () => void;
  className?: string;
}

export function RefugeActiveMissionFloat({
  mission,
  onOpenOperations,
  onCountdownZero,
  className,
}: RefugeActiveMissionFloatProps) {
  const isPaused = Boolean(mission.isPausedBySunHazard);
  const countdown = useMissionCountdown(mission.expiresAt, isPaused, onCountdownZero);

  const isReady = Boolean(mission.readyToResolve) || (!isPaused && countdown.isExpired);
  const title =
    mission.currentReport?.title ??
    mission.DefinitionMissionIdle?.title ??
    'Operação em Curso';

  const totalStages = Math.max(1, mission.totalStages ?? 1);
  const currentStage = Math.min(totalStages, Math.max(0, mission.currentStage ?? 0));
  const progressPct = Math.round((currentStage / totalStages) * 100);

  return (
    <div
      aria-live="polite"
      className={cn(
        'rounded-2xl border p-3.5 backdrop-blur-md shadow-[0_16px_40px_rgba(0,0,0,0.82)]',
        isPaused
          ? 'border-red-500/60 bg-blood-deep/75'
          : isReady
            ? 'border-emerald-400/65 bg-obsidian/90'
            : 'border-cyan-500/45 bg-obsidian/88',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest',
            isPaused
              ? 'text-red-300'
              : isReady
                ? 'text-emerald-300'
                : 'text-cyan-300',
          )}
        >
          {isPaused ? (
            <>
              <Sun className="h-3 w-3" aria-hidden="true" />
              Congelada (Sol)
            </>
          ) : isReady ? (
            <>
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Operação Concluída
            </>
          ) : (
            <>
              <Clock className="h-3 w-3" aria-hidden="true" />
              Operação Ativa
            </>
          )}
        </span>

        <span className="font-mono text-[10px] text-parchment-muted">
          Etapa {currentStage}/{totalStages}
        </span>
      </div>

      <p className="mt-1 font-serif text-sm font-bold text-parchment truncate">{title}</p>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-charcoal">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500',
            isPaused
              ? 'bg-red-500'
              : isReady
                ? 'bg-emerald-400'
                : 'bg-cyan-400',
          )}
          style={{ width: `${isReady ? 100 : Math.max(8, progressPct)}%` }}
        />
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span
          className={cn(
            'font-mono text-xs font-bold',
            isPaused
              ? 'text-red-200'
              : isReady
                ? 'text-emerald-300'
                : 'text-cyan-300',
          )}
        >
          {isPaused
            ? 'Aguardando o pôr do sol'
            : isReady
              ? 'Pronta para coleta'
              : countdown.formatted}
        </span>

        <Button
          variant={isReady ? 'gold' : 'outline'}
          size="sm"
          onClick={onOpenOperations}
          className="px-3 py-1 text-[10px]"
        >
          Abrir
        </Button>
      </div>
    </div>
  );
}
