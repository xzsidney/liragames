import {
  CheckCircle2,
  Dices,
  Loader2,
  Lock,
  Sun,
  XCircle,
} from 'lucide-react';
import type { ActiveMissionTimelineStep } from '@/features/character/types/characterDetail';
import { getD10ChipTone } from '@/features/missions/model/missionHelpers';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';

export interface MissionStepsTimelineProps {
  steps: ActiveMissionTimelineStep[];
}

export function MissionStepsTimeline({ steps }: MissionStepsTimelineProps) {
  if (steps.length === 0) {
    return (
      <div className="rounded-xl border border-lead bg-obsidian/80 p-6 text-center font-sans text-xs text-parchment-muted">
        Preparando relatório tático das etapas...
      </div>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-sm sm:text-base font-bold uppercase tracking-wider text-gold-bright">
          Timeline V5 da Operação
        </h2>
        <span className="font-mono text-[11px] text-parchment-muted">
          Dados D10 por Etapa
        </span>
      </div>

      <div className="space-y-3">
        {steps.map((step) => {
          const isCompleted = step.status === 'COMPLETED';
          const isInProgress = step.status === 'IN_PROGRESS';
          const isFrozenSun = step.status === 'FROZEN_SUN';
          const isLocked = step.status === 'LOCKED';
          const passed = Boolean(step.passed);

          return (
            <div
              key={`${step.order}-${step.actionName}`}
              className={cn(
                'rounded-xl border p-4 transition-all',
                isCompleted && passed && 'border-emerald-500/45 bg-emerald-950/20',
                isCompleted && !passed && 'border-red-500/50 bg-blood-deep/25',
                isInProgress &&
                  'border-cyan-400/65 bg-cyan-950/20 shadow-[0_0_24px_rgba(34,211,238,0.12)]',
                isFrozenSun && 'border-red-500/70 bg-blood-deep/50',
                isLocked && 'border-lead/70 bg-charcoal/50 opacity-75',
              )}
            >
              {/* Cabeçalho da Etapa */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-lead bg-obsidian font-mono text-xs font-bold text-gold-bright">
                    {step.order}
                  </span>
                  <h3 className="font-serif text-sm sm:text-base font-bold text-parchment truncate">
                    {isLocked ? `Etapa ${step.order} — Nas Sombras` : step.actionName}
                  </h3>
                </div>

                {isCompleted && (
                  <Badge variant={passed ? 'emerald' : 'blood'}>
                    {passed ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ✓ SUCESSO
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        ✕ FALHA
                      </>
                    )}
                  </Badge>
                )}

                {isInProgress && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/50 bg-cyan-950/50 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-cyan-200 animate-pulse">
                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                    Atuando nas sombras...
                  </span>
                )}

                {isFrozenSun && (
                  <Badge variant="blood">
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    Congelada pelo Sol
                  </Badge>
                )}

                {isLocked && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-lead bg-obsidian/70 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Aguardando
                  </span>
                )}
              </div>

              {/* Conteúdo da Etapa */}
              {isCompleted && (
                <div className="mt-3 space-y-2.5">
                  {step.narrative && (
                    <p className="font-lore text-xs sm:text-sm text-parchment-warm leading-relaxed">
                      {step.narrative}
                    </p>
                  )}

                  {/* Pool & Dados D10 */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-lead/80 bg-obsidian/75 px-3 py-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {step.pool && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-gold-antique">
                          <Dices className="h-3.5 w-3.5" aria-hidden="true" />
                          {step.pool}
                        </span>
                      )}

                      {Array.isArray(step.rolls) && step.rolls.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {step.rolls.map((die, idx) => {
                            const tone = getD10ChipTone(die);
                            return (
                              <span
                                key={`${step.order}-die-${idx}`}
                                title={
                                  tone === 'crit'
                                    ? 'Crítico (10)'
                                    : tone === 'success'
                                      ? `Sucesso (${die})`
                                      : tone === 'botch'
                                        ? 'Falha Crítica / Bestial (1)'
                                        : `Falha (${die})`
                                }
                                className={cn(
                                  'inline-flex h-6 min-w-[24px] items-center justify-center rounded-md border px-1.5 font-mono text-xs font-bold',
                                  tone === 'crit' &&
                                    'border-gold-bright bg-gold-antique/25 text-gold-bright shadow-[0_0_10px_rgba(212,175,55,0.45)]',
                                  tone === 'success' &&
                                    'border-emerald-500/60 bg-emerald-950/60 text-emerald-300',
                                  tone === 'botch' &&
                                    'border-red-600/75 bg-blood-deep/80 text-red-300',
                                  tone === 'fail' &&
                                    'border-lead bg-charcoal text-parchment-muted',
                                )}
                              >
                                {die}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {typeof step.successes === 'number' && (
                      <span className="font-mono text-[11px] font-bold text-parchment">
                        {step.successes}{' '}
                        {step.successes === 1 ? 'sucesso' : 'sucessos'}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {isInProgress && (
                <p className="mt-2 font-sans text-xs text-cyan-100/90">
                  {step.pool ? `Preparando parada: ${step.pool} • ` : ''}
                  Infiltração em andamento. O desfecho será registrado assim que esta etapa
                  concluir.
                </p>
              )}

              {isFrozenSun && (
                <p className="mt-2 font-sans text-xs text-red-200">
                  O amanhecer atingiu Nocturna durante esta etapa. Busque abrigo antes de
                  retomar suas atividades.
                </p>
              )}

              {isLocked && (
                <p className="mt-1.5 font-sans text-[11px] text-parchment-muted">
                  Etapa bloqueada até a resolução das fases anteriores.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
