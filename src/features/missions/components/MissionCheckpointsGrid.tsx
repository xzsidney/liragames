import { CheckCircle2, Loader2, Lock, Sun, XCircle } from 'lucide-react';
import type { ActiveMissionTimelineStep } from '@/features/character/types/characterDetail';
import { cn } from '@/shared/lib/cn';

export interface MissionCheckpointsGridProps {
  steps: ActiveMissionTimelineStep[];
  selectedOrder: number | null;
  onSelectStep: (order: number) => void;
}

export function MissionCheckpointsGrid({
  steps,
  selectedOrder,
  onSelectStep,
}: MissionCheckpointsGridProps) {
  if (steps.length === 0) return null;

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xs sm:text-sm font-bold uppercase tracking-wider text-gold-bright">
          Checkpoints da Operação
        </h2>
        <span className="font-mono text-[10.5px] text-parchment-muted">
          Clique em um checkpoint concluído para inspecionar os dados
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {steps.map((step) => {
          const isCompleted = step.status === 'COMPLETED';
          const isInProgress = step.status === 'IN_PROGRESS';
          const isFrozen = step.status === 'FROZEN_SUN';
          const isLocked = step.status === 'LOCKED';
          const isSelected = selectedOrder === step.order;

          return (
            <button
              key={`${step.order}-${step.actionName}`}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectStep(step.order)}
              className={cn(
                'text-left rounded-xl border p-3 transition-all',
                isLocked ? 'cursor-default opacity-55' : 'cursor-pointer',
                isSelected && 'ring-1 ring-gold-bright shadow-[0_0_18px_rgba(201,168,76,0.18)]',
                isCompleted &&
                  step.passed &&
                  'border-emerald-500/40 bg-emerald-950/20 hover:border-emerald-400/70',
                isCompleted &&
                  !step.passed &&
                  'border-red-500/45 bg-blood-deep/25 hover:border-red-400/70',
                isInProgress &&
                  'border-gold-bright/70 bg-gradient-to-br from-blood-deep/45 to-obsidian/95',
                isFrozen && 'border-red-500/70 bg-blood-deep/45',
                isLocked && 'border-lead/70 bg-charcoal/50',
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 font-serif text-[11px] font-bold uppercase tracking-wider',
                    isCompleted && step.passed && 'text-emerald-300',
                    isCompleted && !step.passed && 'text-red-300',
                    isInProgress && 'text-gold-bright',
                    isFrozen && 'text-red-200',
                    isLocked && 'text-parchment-muted',
                  )}
                >
                  {isCompleted && step.passed && (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {isCompleted && !step.passed && (
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {isInProgress && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  {isFrozen && <Sun className="h-3.5 w-3.5" aria-hidden="true" />}
                  {isLocked && <Lock className="h-3 w-3" aria-hidden="true" />}
                  Checkpoint {step.order}
                </span>

                {isCompleted && typeof step.successes === 'number' && (
                  <span className="font-mono text-[10px] text-parchment-muted">
                    {step.successes} suc.
                  </span>
                )}
              </div>

              <p className="font-sans text-xs text-parchment-warm leading-snug line-clamp-2">
                {isLocked ? 'Aguardando resolução anterior...' : step.actionName}
              </p>

              {isCompleted && step.outcomeBadge && (
                <span
                  className={cn(
                    'mt-2 inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider',
                    step.passed
                      ? 'border-emerald-500/45 bg-emerald-950/50 text-emerald-200'
                      : 'border-red-500/45 bg-blood-deep/65 text-red-200',
                  )}
                >
                  {step.outcomeBadge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
