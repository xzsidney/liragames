import {
  AlertTriangle,
  Clock,
  Dices,
  Gift,
  Layers,
  Loader2,
  Play,
  Sun,
} from 'lucide-react';
import {
  categorizeMission,
  formatCurrencyBRL,
} from '@/features/character/model/refugeVisuals';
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
  inferMissionPillar,
  parseMissionRewardsAndPenalties,
  predictMissionEndHour,
  type MissionPillar,
} from '@/features/missions/model/missionHelpers';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';

const PILLAR_META: Record<
  MissionPillar,
  { label: string; icon: string; badgeClass: string }
> = {
  FISICO: {
    label: 'Físico',
    icon: '💪',
    badgeClass: 'border-amber-500/40 bg-amber-950/40 text-amber-200',
  },
  SOCIAL: {
    label: 'Social',
    icon: '🎭',
    badgeClass: 'border-fuchsia-500/40 bg-fuchsia-950/40 text-fuchsia-200',
  },
  MENTAL: {
    label: 'Mental',
    icon: '🧠',
    badgeClass: 'border-cyan-500/40 bg-cyan-950/40 text-cyan-200',
  },
  GERAL: {
    label: 'Geral',
    icon: '⚖️',
    badgeClass: 'border-lead bg-charcoal text-parchment-muted',
  },
};

export interface MissionCardProps {
  mission: IdleMissionDefinition;
  character?: CharacterDetail | null;
  nightStatus?: NightStatusResponse | null;
  hasActiveMission?: boolean;
  isStartingThis?: boolean;
  isAnyStarting?: boolean;
  isGlobalBadge?: boolean;
  onDispatch: (missionId: string) => void;
}

export function MissionCard({
  mission,
  character,
  nightStatus,
  hasActiveMission = false,
  isStartingThis = false,
  isAnyStarting = false,
  isGlobalBadge = false,
  onDispatch,
}: MissionCardProps) {
  const category = categorizeMission(mission.category);
  const pillar = inferMissionPillar(mission);
  const pillarMeta = PILLAR_META[pillar];

  const actions = mission.Actions ?? [];
  const stepCount = actions.length;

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
    ? 'Você já possui uma operação ativa em andamento.'
    : isSunHazard || isDaytime
      ? 'Sol ativo (06:00): busque abrigo antes de despachar novas operações.'
      : null;

  return (
    <article className="rounded-xl border border-lead bg-charcoal/85 p-3.5 sm:p-4 space-y-3 hover:border-gold-antique/50 transition-colors">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={category === 'HUNT' ? 'blood' : 'gold'}>
            {category === 'HUNT' ? '🩸 Caçada' : '⚔️ Operação'}
          </Badge>

          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-sans text-[10.5px] font-semibold uppercase tracking-wider',
              pillarMeta.badgeClass,
            )}
          >
            <span aria-hidden="true">{pillarMeta.icon}</span>
            {pillarMeta.label}
          </span>

          {isGlobalBadge && (
            <span className="inline-flex items-center rounded-full border border-lead bg-obsidian/80 px-2 py-0.5 font-mono text-[10px] text-parchment-muted">
              Global
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 font-mono text-[10.5px] text-parchment-muted">
          <span className="rounded border border-gold-antique/35 bg-obsidian/80 px-1.5 py-0.5 text-gold-bright font-bold">
            Dif. {mission.baseDifficulty}
          </span>
          {stepCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3 w-3 text-parchment-muted" aria-hidden="true" />
              {stepCount} {stepCount === 1 ? 'etapa' : 'etapas'}
            </span>
          )}
        </div>
      </div>

      {/* Título e Descrição */}
      <div>
        <h4 className="font-serif text-sm sm:text-base font-bold text-gold-bright leading-snug">
          {mission.title}
        </h4>
        <p className="mt-1 font-sans text-xs text-parchment-warm leading-relaxed">
          {mission.description}
        </p>
      </div>

      {/* Bloco de Requisitos & Parada do Personagem */}
      {actions.length > 0 && (
        <div className="rounded-lg border border-lead/80 bg-obsidian/70 p-2.5 space-y-1.5">
          <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-parchment-muted">
            <Dices className="h-3 w-3 text-gold-antique" aria-hidden="true" />
            Testes &amp; Parada da Ficha
          </span>
          <div className="space-y-1">
            {actions.map((action) => {
              const pool = estimateCharacterPool(
                character,
                action.attributeReq,
                action.skillReq,
              );
              const traitLabel = [pool.attrName, pool.skillName]
                .filter(Boolean)
                .join(' + ');
              const targetDiff = action.difficulty || mission.baseDifficulty;
              const isFavorable = pool.totalDice >= targetDiff + 2;
              const isRisky = pool.totalDice < targetDiff;

              return (
                <div
                  key={action.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-[11px]"
                >
                  <span className="font-sans text-parchment-warm truncate">
                    <span className="font-mono text-[10px] text-parchment-muted mr-1">
                      #{action.stepOrder}
                    </span>
                    {traitLabel || action.name}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold shrink-0',
                      isFavorable
                        ? 'border-emerald-500/45 bg-emerald-950/50 text-emerald-300'
                        : isRisky
                          ? 'border-red-500/45 bg-blood-deep/55 text-red-200'
                          : 'border-gold-antique/45 bg-gold-antique/10 text-gold-bright',
                    )}
                    title={
                      pool.attrName
                        ? `${pool.attrName} (${pool.attrVal})${pool.skillName ? ` + ${pool.skillName} (${pool.skillVal})` : ''} vs Dif. ${targetDiff}`
                        : `Parada estimada vs Dif. ${targetDiff}`
                    }
                  >
                    Sua parada: {pool.totalDice} {pool.totalDice === 1 ? 'dado' : 'dados'}
                    <span className="opacity-75">• Dif. {targetDiff}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Faixa de Tempo & Sol */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-lead/70 bg-obsidian/55 px-2.5 py-1.5 font-mono text-[10.5px] text-parchment-muted">
          <span className="inline-flex items-center gap-1.5 text-parchment">
            <Clock className="h-3 w-3 text-cyan-300" aria-hidden="true" />
            {mission.durationMinutes} min reais • +
            {formatNightMinutesLabel(missionNightMinutes)} na noite
          </span>
          <span
            className={cn(
              'font-bold',
              crossesSunrise ? 'text-amber-300' : 'text-parchment-warm',
            )}
          >
            {currentHourLabel} → {endHourFormatted}
          </span>
        </div>

        {crossesSunrise && (
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-950/35 px-2.5 py-1.5 font-sans text-[11px] font-semibold text-amber-200">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <Sun className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
            <span>⚠ Risco Solar: atinge 06:00!</span>
          </div>
        )}
      </div>

      {/* Faixa de Recompensas Estimadas */}
      {(parsedRewards.exp > 0 ||
        parsedRewards.money > 0 ||
        parsedRewards.hunger < 0 ||
        parsedRewards.hasEquipmentDrop) && (
        <div className="flex flex-wrap gap-1.5">
          {parsedRewards.exp > 0 && (
            <span className="inline-flex items-center rounded-md border border-emerald-500/35 bg-emerald-950/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
              +{parsedRewards.exp} XP
            </span>
          )}
          {parsedRewards.money > 0 && (
            <span className="inline-flex items-center rounded-md border border-gold-antique/40 bg-gold-antique/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-gold-bright">
              +{formatCurrencyBRL(parsedRewards.money)}
            </span>
          )}
          {parsedRewards.hunger < 0 && (
            <span className="inline-flex items-center rounded-md border border-red-500/40 bg-blood-deep/55 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-200">
              {parsedRewards.hunger} Fome
            </span>
          )}
          {parsedRewards.hasEquipmentDrop && (
            <span className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-950/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
              <Gift className="h-3 w-3" aria-hidden="true" />
              Possível Item
            </span>
          )}
        </div>
      )}

      {/* Botão de Ação */}
      <div className="space-y-1">
        <Button
          variant="blood"
          size="sm"
          onClick={() => onDispatch(mission.id)}
          disabled={Boolean(isAnyStarting || disabledReason)}
          title={disabledReason ?? 'Despachar operação nas sombras'}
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
              ▶ Despachar
            </>
          )}
        </Button>
        {disabledReason && (
          <p className="text-center font-sans text-[10.5px] text-amber-200/90">
            {disabledReason}
          </p>
        )}
      </div>
    </article>
  );
}
