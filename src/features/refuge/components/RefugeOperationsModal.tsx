import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Crosshair,
  Loader2,
  Play,
  ShieldAlert,
  Sparkles,
  Sun,
  XCircle,
} from 'lucide-react';
import { useMissionCountdown } from '@/features/character/hooks/useMissionCountdown';
import {
  categorizeMission,
  formatMissionRewardsSummary,
} from '@/features/character/model/refugeVisuals';
import type {
  ActiveIdleMissionResponse,
  IdleMissionDefinition,
  ResolveIdleMissionResponse,
} from '@/features/character/types/characterDetail';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

type MissionFilter = 'ALL' | 'HUNT' | 'OPERATION';

export interface RefugeOperationsModalProps {
  open: boolean;
  onClose: () => void;
  activeMission: ActiveIdleMissionResponse | null;
  availableMissions: IdleMissionDefinition[];
  isLoadingMissions: boolean;
  isDaytime: boolean;
  startingMissionId: string | null;
  isResolving: boolean;
  isCancelling: boolean;
  lastResolved: ResolveIdleMissionResponse | null;
  errorMessage: string | null;
  onStartMission: (missionId: string) => void;
  onResolveMission: (activeMissionId: string) => void;
  onCancelMission: (activeMissionId: string) => void;
  onCountdownZero?: () => void;
}

export function RefugeOperationsModal({
  open,
  onClose,
  activeMission,
  availableMissions,
  isLoadingMissions,
  isDaytime,
  startingMissionId,
  isResolving,
  isCancelling,
  lastResolved,
  errorMessage,
  onStartMission,
  onResolveMission,
  onCancelMission,
  onCountdownZero,
}: RefugeOperationsModalProps) {
  const [filter, setFilter] = useState<MissionFilter>('ALL');

  const isPausedBySun = Boolean(activeMission?.isPausedBySunHazard);
  const countdown = useMissionCountdown(
    activeMission?.expiresAt,
    isPausedBySun,
    onCountdownZero,
  );

  const canResolve =
    Boolean(activeMission) &&
    !isPausedBySun &&
    (Boolean(activeMission?.readyToResolve) || countdown.isExpired);

  const filteredMissions = useMemo(() => {
    if (filter === 'ALL') return availableMissions;
    return availableMissions.filter((m) => categorizeMission(m.category) === filter);
  }, [availableMissions, filter]);

  const activeSteps = activeMission?.currentReport?.steps ?? [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Operações & Caçadas (AFK)"
      description="Despache incursões assíncronas por Nocturna e acompanhe o relatório por etapas."
      className="max-w-3xl"
      footer={
        <Button variant="outline" size="md" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      <div className="space-y-4">
        {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}

        {/* Relatório recém-coletado */}
        {lastResolved && !activeMission && (
          <div
            className={cn(
              'rounded-xl border p-4 space-y-2',
              lastResolved.success
                ? 'border-emerald-500/50 bg-emerald-950/35'
                : 'border-red-500/55 bg-blood-deep/50',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif text-sm font-bold text-parchment">
                Relatório Final: {lastResolved.report.title}
              </span>
              <Badge variant={lastResolved.success ? 'emerald' : 'blood'}>
                {lastResolved.success ? 'Operação Concluída' : 'Operação Fracassada'}
              </Badge>
            </div>
            {lastResolved.report.finalChanges?.length > 0 && (
              <ul className="space-y-1 font-sans text-xs text-parchment-warm">
                {lastResolved.report.finalChanges.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* MISSÃO ATIVA */}
        {activeMission ? (
          <div className="space-y-4">
            {isPausedBySun && (
              <AlertBanner variant="error" title="Operação Congelada pelo Sol">
                O amanhecer (06:00) interrompeu as atividades externas. Retorne ao Refúgio e
                inicie uma nova noite antes de prosseguir ou aborte a operação.
              </AlertBanner>
            )}

            <div className="rounded-xl border border-cyan-500/45 bg-obsidian/90 p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                    EM ANDAMENTO • ETAPA {activeMission.currentStage ?? 0}/
                    {activeMission.totalStages ?? activeSteps.length}
                  </span>
                  <h3 className="mt-0.5 font-serif text-base font-bold text-gold-bright">
                    {activeMission.currentReport?.title ??
                      activeMission.DefinitionMissionIdle?.title ??
                      'Operação em Curso'}
                  </h3>
                </div>

                <Badge variant={isPausedBySun ? 'blood' : canResolve ? 'emerald' : 'gold'}>
                  <Clock className="h-3 w-3" />
                  {isPausedBySun
                    ? 'Pausada (Sol)'
                    : canResolve
                      ? 'Pronta para Coleta'
                      : countdown.formatted}
                </Badge>
              </div>

              {/* Timeline de Etapas */}
              {activeSteps.length > 0 && (
                <div className="space-y-2 pt-1">
                  {activeSteps.map((step) => (
                    <div
                      key={step.order}
                      className={cn(
                        'rounded-xl border p-3 text-xs space-y-1',
                        step.status === 'FROZEN_SUN'
                          ? 'border-red-500/50 bg-blood-deep/45'
                          : step.status === 'COMPLETED'
                            ? step.passed === false
                              ? 'border-red-500/40 bg-blood-deep/30'
                              : 'border-emerald-500/40 bg-emerald-950/25'
                            : step.status === 'IN_PROGRESS'
                              ? 'border-cyan-500/45 bg-cyan-950/20'
                              : 'border-lead bg-charcoal/60 opacity-75',
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-serif font-bold text-parchment">
                          {step.order}. {step.actionName}
                        </span>
                        <span className="font-mono text-[10px] text-parchment-muted">
                          {step.pool ?? ''}
                        </span>
                      </div>

                      {step.narrative && (
                        <p className="font-lore text-xs text-parchment-warm leading-relaxed">
                          {step.narrative}
                        </p>
                      )}

                      {step.status === 'COMPLETED' && typeof step.successes === 'number' && (
                        <div className="flex items-center gap-2 pt-0.5 font-mono text-[10px]">
                          <span
                            className={
                              step.passed ? 'text-emerald-300' : 'text-red-300'
                            }
                          >
                            {step.passed ? '✓ Êxito' : '✕ Falha'} ({step.successes} sucs.)
                          </span>
                          {step.rolls && step.rolls.length > 0 && (
                            <span className="text-parchment-muted">
                              Dados: [{step.rolls.join(', ')}]
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <Button
                  variant="gold"
                  size="md"
                  onClick={() => onResolveMission(activeMission.id)}
                  disabled={!canResolve || isResolving || isCancelling}
                  className="flex-1"
                >
                  {isResolving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Resolvendo...
                    </>
                  ) : canResolve ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Coletar Recompensas
                    </>
                  ) : isPausedBySun ? (
                    <>
                      <Sun className="h-4 w-4" />
                      Bloqueada pelo Sol
                    </>
                  ) : (
                    `Aguarde (${countdown.formatted})`
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="md"
                  onClick={() => onCancelMission(activeMission.id)}
                  disabled={isCancelling || isResolving}
                >
                  {isCancelling ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" />
                      Abortar Operação
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* CATÁLOGO DE MISSÕES DISPONÍVEIS */
          <div className="space-y-4">
            {isDaytime && (
              <AlertBanner variant="error" title="Amanhecer em Nocturna (06:00)">
                Novas operações externas não podem ser iniciadas durante o dia. Descanse e
                inicie uma nova noite no Refúgio.
              </AlertBanner>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl border border-lead bg-obsidian p-1 gap-1">
                {(
                  [
                    { id: 'ALL', label: 'Todas' },
                    { id: 'HUNT', label: 'Caçadas' },
                    { id: 'OPERATION', label: 'Operações' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    className={cn(
                      'rounded-lg px-3 py-1.5 font-serif text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                      filter === item.id
                        ? 'bg-blood text-white'
                        : 'text-parchment-muted hover:text-gold-bright',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <span className="font-mono text-[11px] text-parchment-muted">
                {filteredMissions.length}{' '}
                {filteredMissions.length === 1 ? 'missão' : 'missões'}
              </span>
            </div>

            {isLoadingMissions ? (
              <div className="flex items-center justify-center py-10 gap-2 text-xs font-mono text-parchment-muted">
                <Loader2 className="h-4 w-4 animate-spin text-gold-bright" />
                Carregando quadro de operações...
              </div>
            ) : filteredMissions.length === 0 ? (
              <div className="rounded-xl border border-lead bg-obsidian/70 p-8 text-center">
                <ShieldAlert className="mx-auto h-6 w-6 text-parchment-muted mb-2" />
                <p className="font-sans text-xs text-parchment-muted">
                  Nenhuma operação disponível nesta categoria no momento.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredMissions.map((mission) => {
                  const cat = categorizeMission(mission.category);
                  const rewards = formatMissionRewardsSummary(mission.rewardsJson);
                  const stepsCount = mission.Actions?.length ?? 0;
                  const isStartingThis = startingMissionId === mission.id;

                  return (
                    <div
                      key={mission.id}
                      className="flex flex-col justify-between rounded-xl border border-lead bg-obsidian/85 p-4 space-y-3 hover:border-gold-antique/45 transition-colors"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge variant={cat === 'HUNT' ? 'blood' : 'gold'}>
                            <Crosshair className="h-3 w-3" />
                            {cat === 'HUNT'
                              ? 'Caçada'
                              : cat === 'RECON'
                                ? 'Recon'
                                : 'Operação'}
                          </Badge>
                          <span className="font-mono text-[10.5px] text-parchment-muted">
                            {mission.durationMinutes} min • Dif. {mission.baseDifficulty}
                            {stepsCount > 0 ? ` • ${stepsCount} etapas` : ''}
                          </span>
                        </div>

                        <h4 className="mt-2.5 font-serif text-sm font-bold text-gold-bright">
                          {mission.title}
                        </h4>
                        <p className="mt-1 font-sans text-xs text-parchment-warm leading-relaxed line-clamp-3">
                          {mission.description}
                        </p>

                        {rewards.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {rewards.map((r) => (
                              <span
                                key={r}
                                className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-950/40 px-2 py-0.5 font-mono text-[10px] text-emerald-200"
                              >
                                <Sparkles className="h-2.5 w-2.5" />
                                {r}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <Button
                        variant="blood"
                        size="sm"
                        onClick={() => onStartMission(mission.id)}
                        disabled={Boolean(startingMissionId) || isDaytime}
                        className="w-full"
                      >
                        {isStartingThis ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Despachando...
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            Despachar
                          </>
                        )}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
