import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Clock,
  Gift,
  Loader2,
  Moon,
  Play,
  Sun,
} from 'lucide-react';
import { formatCurrencyBRL } from '@/features/character/model/refugeVisuals';
import type {
  CharacterDetail,
  IdleMissionDefinition,
  NightStatusResponse,
} from '@/features/character/types/characterDetail';
import {
  estimateCharacterPool,
  formatNightClockFromMinutes,
  formatNightMinutesLabel,
  getMissionNightMinutes,
  getPoolConfidenceMeta,
  parseMissionRewardsAndPenalties,
  predictMissionEndHour,
  sortMissionActions,
} from '@/features/missions/model/missionHelpers';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';

export interface MissionTacticalDossierProps {
  mission: IdleMissionDefinition | null;
  character?: CharacterDetail | null;
  nightStatus?: NightStatusResponse | null;
  hasActiveMission?: boolean;
  isStartingThis?: boolean;
  isAnyStarting?: boolean;
  onDispatch: (missionId: string) => void;
}

export function MissionTacticalDossier({
  mission,
  character,
  nightStatus,
  hasActiveMission = false,
  isStartingThis = false,
  isAnyStarting = false,
  onDispatch,
}: MissionTacticalDossierProps) {
  const [stepsExpanded, setStepsExpanded] = useState(false);

  // Recolhe o acordeão ao trocar de missão selecionada
  useEffect(() => {
    setStepsExpanded(false);
  }, [mission?.id]);

  if (!mission) {
    return (
      <aside className="rounded-xl border border-lead bg-obsidian/90 p-5 text-center space-y-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-gold-antique">
          Dossiê Tático
        </span>
        <p className="font-sans text-xs text-parchment-muted">
          Selecione um contrato à esquerda para inspecionar a parada V5, janela noturna e
          recompensas previstas.
        </p>
      </aside>
    );
  }

  const orderedActions = sortMissionActions(mission.Actions);
  const primaryAction = orderedActions[0] ?? null;
  const primaryPool = estimateCharacterPool(
    character,
    primaryAction?.attributeReq,
    primaryAction?.skillReq,
  );
  const primaryTraitLabel =
    [primaryPool.attrName, primaryPool.skillName].filter(Boolean).join(' + ') ||
    primaryAction?.name ||
    'Teste Geral';
  const primaryDiff = primaryAction?.difficulty || mission.baseDifficulty;
  const confidence = getPoolConfidenceMeta(primaryPool.totalDice, primaryDiff);

  const currentNightMinutes = nightStatus?.nightMinutesSpent ?? 0;
  const currentHourLabel =
    nightStatus?.currentHourFormatted ??
    formatNightClockFromMinutes(currentNightMinutes);
  const missionNightMinutes = getMissionNightMinutes(mission.baseDifficulty);
  const { endHourFormatted, crossesSunrise } = predictMissionEndHour(
    currentNightMinutes,
    missionNightMinutes,
  );

  const parsedRewards = parseMissionRewardsAndPenalties(mission);
  const isDaytime = Boolean(nightStatus?.isDaytime);
  const isSunHazard = Boolean(nightStatus?.isSunHazardActive);
  const disabledReason = hasActiveMission
    ? 'Já existe uma operação ativa em andamento.'
    : isDaytime || isSunHazard
      ? 'Sol ativo (06:00): busque abrigo antes de iniciar.'
      : null;

  return (
    <aside className="rounded-xl border border-lead bg-obsidian/95 p-4 sm:p-5 space-y-4">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-gold-antique">
          Dossiê Tático
        </span>
        <span className="rounded-full border border-lead bg-charcoal px-2.5 py-0.5 font-mono text-[10px] font-semibold text-parchment-warm">
          {orderedActions.length} {orderedActions.length === 1 ? 'Etapa' : 'Etapas'}
        </span>
      </div>

      {/* Título & Descrição Completa */}
      <div>
        <h3 className="font-serif text-base sm:text-lg font-bold uppercase tracking-wide text-gold-bright leading-snug">
          {mission.title}
        </h3>
        <p className="mt-1.5 font-sans text-xs text-parchment-warm leading-relaxed">
          {mission.description}
        </p>
      </div>

      {/* Quadro de Métricas V5 */}
      <div className="rounded-xl border border-lead/90 bg-charcoal/70 p-3.5 space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-parchment-muted">Teste Principal</span>
          <strong className="font-sans font-semibold text-parchment text-right">
            {primaryTraitLabel}
          </strong>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-parchment-muted">Sua Parada V5</span>
          <span
            className={cn(
              'inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-bold',
              confidence.tone === 'very-high' &&
                'border-emerald-500/50 bg-emerald-950/60 text-emerald-300',
              confidence.tone === 'high' &&
                'border-emerald-500/40 bg-emerald-950/40 text-emerald-200',
              confidence.tone === 'balanced' &&
                'border-gold-antique/50 bg-gold-antique/15 text-gold-bright',
              confidence.tone === 'risky' &&
                'border-red-500/50 bg-blood-deep/60 text-red-200',
            )}
          >
            {primaryPool.totalDice} {primaryPool.totalDice === 1 ? 'dado' : 'dados'} vs
            Dif. {primaryDiff} ({confidence.label})
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-parchment-muted">Janela Noturna</span>
          <span
            className={cn(
              'inline-flex items-center gap-1 font-mono text-[11px] font-bold',
              crossesSunrise ? 'text-amber-300' : 'text-gold-bright',
            )}
          >
            {crossesSunrise ? (
              <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
            )}
            {currentHourLabel} → {endHourFormatted} (+
            {formatNightMinutesLabel(missionNightMinutes)})
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-parchment-muted">Duração Real (AFK)</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-parchment">
            <Clock className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            {mission.durationMinutes}{' '}
            {mission.durationMinutes === 1 ? 'minuto' : 'minutos'}
          </span>
        </div>
      </div>

      {crossesSunrise && (
        <div className="flex items-center gap-2 rounded-lg border border-amber-500/50 bg-amber-950/35 px-3 py-2 font-sans text-[11px] text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>
            <strong>Risco Solar:</strong> esta operação cruza as 06:00 e será congelada
            pelo amanhecer se não houver abrigo.
          </span>
        </div>
      )}

      {/* Recompensas Previstas */}
      <div className="space-y-1.5">
        <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-parchment-muted">
          Recompensas Previstas
        </span>
        <div className="flex flex-wrap gap-1.5">
          {parsedRewards.hunger < 0 && (
            <span className="inline-flex items-center rounded-md border border-red-500/45 bg-blood-deep/65 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-red-200">
              🩸 {parsedRewards.hunger} Fome
            </span>
          )}
          {parsedRewards.money > 0 && (
            <span className="inline-flex items-center rounded-md border border-gold-antique/45 bg-gold-antique/10 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-gold-bright">
              +{formatCurrencyBRL(parsedRewards.money)}
            </span>
          )}
          {parsedRewards.exp > 0 && (
            <span className="inline-flex items-center rounded-md border border-emerald-500/35 bg-emerald-950/45 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-emerald-200">
              ✦ +{parsedRewards.exp} XP
            </span>
          )}
          {parsedRewards.hasEquipmentDrop && (
            <span className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-950/45 px-2.5 py-1 font-mono text-[10.5px] font-semibold text-cyan-200">
              <Gift className="h-3 w-3" aria-hidden="true" />
              Possível Item
            </span>
          )}
          {parsedRewards.hunger === 0 &&
            parsedRewards.money === 0 &&
            parsedRewards.exp === 0 &&
            !parsedRewards.hasEquipmentDrop && (
              <span className="font-sans text-[11px] text-parchment-muted">
                Recompensa tática / territorial
              </span>
            )}
        </div>
      </div>

      {/* Acordeão Colapsado por Padrão */}
      {orderedActions.length > 0 && (
        <div className="rounded-lg border border-lead/80 bg-charcoal/50 overflow-hidden">
          <button
            type="button"
            onClick={() => setStepsExpanded((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 font-sans text-xs text-parchment-warm hover:text-gold-bright transition-colors cursor-pointer"
          >
            <span>
              Inspecionar sequência completa ({orderedActions.length}{' '}
              {orderedActions.length === 1 ? 'etapa' : 'etapas'})
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 shrink-0 transition-transform',
                stepsExpanded && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>

          {stepsExpanded && (
            <div className="border-t border-lead/70 px-3 py-2.5 space-y-1.5 max-h-48 overflow-y-auto">
              {orderedActions.map((action, idx) => {
                const pool = estimateCharacterPool(
                  character,
                  action.attributeReq,
                  action.skillReq,
                );
                const trait = [pool.attrName, pool.skillName]
                  .filter(Boolean)
                  .join(' + ');
                const diff = action.difficulty || mission.baseDifficulty;
                return (
                  <div
                    key={action.id}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span className="text-parchment-warm truncate">
                      <span className="font-mono text-[10px] text-parchment-muted mr-1.5">
                        #{action.stepOrder || idx + 1}
                      </span>
                      {trait || action.name}
                    </span>
                    <span className="font-mono text-[10px] text-gold-bright shrink-0">
                      {pool.totalDice}d • Dif. {diff}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CTA Principal */}
      <div className="space-y-1.5 pt-1">
        <Button
          variant="blood"
          size="lg"
          onClick={() => onDispatch(mission.id)}
          disabled={Boolean(isAnyStarting || disabledReason)}
          className="w-full"
        >
          {isStartingThis ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Iniciando Operação...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Iniciar Operação • {mission.durationMinutes} min
            </>
          )}
        </Button>
        {disabledReason && (
          <p className="text-center font-sans text-[10.5px] text-amber-200/90">
            {disabledReason}
          </p>
        )}
      </div>
    </aside>
  );
}
