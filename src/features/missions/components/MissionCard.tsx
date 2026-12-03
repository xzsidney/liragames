import { Check, Gift, Loader2, Lock, MapPin, Play, Sun, X } from 'lucide-react';
import { Link } from 'react-router-dom';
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
  formatNightMinutesLabel,
  getMissionNightMinutes,
  inferMissionPillar,
  parseMissionRewardsAndPenalties,
  predictMissionEndHour,
  sortMissionActions,
  type MissionPillar,
} from '@/features/missions/model/missionHelpers';
import { cn } from '@/shared/lib/cn';

const PILLAR_LABELS: Record<MissionPillar, string> = {
  FISICO: 'FÍSICO',
  SOCIAL: 'SOCIAL',
  MENTAL: 'MENTAL',
  GERAL: 'GERAL',
};

function MissionCardArtwork({
  category,
  pillar,
  isHighRisk,
}: {
  category: 'HUNT' | 'OPERATION' | 'RECON';
  pillar: MissionPillar;
  isHighRisk: boolean;
}) {
  if (category === 'RECON') {
    return (
      <div className="relative h-20 w-full overflow-hidden rounded-t-xl bg-gradient-to-br from-sky-950/90 via-slate-900 to-obsidian">
        <svg
          viewBox="0 0 240 80"
          className="h-full w-full opacity-80"
          aria-hidden="true"
        >
          <circle cx="120" cy="42" r="32" fill="none" stroke="#38bdf8" strokeOpacity="0.22" />
          <circle cx="120" cy="42" r="20" fill="none" stroke="#38bdf8" strokeOpacity="0.35" />
          <circle cx="120" cy="42" r="8" fill="none" stroke="#38bdf8" strokeOpacity="0.55" />
          <line x1="120" y1="6" x2="120" y2="76" stroke="#38bdf8" strokeOpacity="0.18" />
          <line x1="80" y1="42" x2="160" y2="42" stroke="#38bdf8" strokeOpacity="0.18" />
          <circle cx="136" cy="28" r="2.5" fill="#facc15" />
          <circle cx="106" cy="50" r="2" fill="#f87171" />
          <circle cx="120" cy="42" r="2.5" fill="#38bdf8" />
        </svg>
      </div>
    );
  }

  if (category === 'HUNT') {
    const isSocial = pillar === 'SOCIAL';
    return (
      <div
        className={cn(
          'relative h-20 w-full overflow-hidden rounded-t-xl bg-gradient-to-br',
          isSocial
            ? 'from-red-950/90 via-rose-950/45 to-obsidian'
            : 'from-slate-900 via-zinc-900 to-obsidian',
        )}
      >
        <svg
          viewBox="0 0 240 80"
          className="h-full w-full opacity-85"
          aria-hidden="true"
        >
          {isSocial ? (
            <>
              <rect x="28" y="20" width="24" height="44" rx="12" fill="#09090b" fillOpacity="0.6" stroke="#3f3f46" strokeOpacity="0.5" />
              <rect x="60" y="20" width="24" height="44" rx="12" fill="#09090b" fillOpacity="0.6" stroke="#3f3f46" strokeOpacity="0.5" />
              <path d="M166 28 H186 L181 44 C180 48 172 48 171 44 Z" fill="#dc2626" fillOpacity="0.65" stroke="#f87171" strokeOpacity="0.7" />
              <line x1="176" y1="47" x2="176" y2="62" stroke="#f87171" strokeOpacity="0.6" strokeWidth="1.5" />
              <line x1="168" y1="62" x2="184" y2="62" stroke="#f87171" strokeOpacity="0.6" strokeWidth="1.5" />
            </>
          ) : (
            <>
              <rect x="0" y="54" width="240" height="26" fill="#09090b" fillOpacity="0.75" />
              <rect x="44" y="10" width="38" height="48" fill="#18181b" stroke="#27272a" />
              <polygon points="82,18 140,56 82,56" fill="#f59e0b" fillOpacity="0.18" />
              <circle cx="80" cy="20" r="3" fill="#facc15" />
            </>
          )}
        </svg>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative h-20 w-full overflow-hidden rounded-t-xl bg-gradient-to-br',
        isHighRisk
          ? 'from-blood-deep/85 via-zinc-950 to-obsidian'
          : 'from-zinc-900 via-stone-900/70 to-obsidian',
      )}
    >
      <svg
        viewBox="0 0 240 80"
        className="h-full w-full opacity-85"
        aria-hidden="true"
      >
        {isHighRisk ? (
          <>
            <line x1="58" y1="16" x2="58" y2="64" stroke="#ca8a04" strokeOpacity="0.45" />
            <line x1="182" y1="16" x2="182" y2="64" stroke="#ca8a04" strokeOpacity="0.45" />
            <circle cx="58" cy="18" r="2.5" fill="#facc15" />
            <circle cx="182" cy="18" r="2.5" fill="#facc15" />
            <rect x="102" y="22" width="36" height="40" rx="18" fill="#18181b" stroke="#ca8a04" strokeOpacity="0.55" />
            <polygon points="120,30 128,42 120,54 112,42" fill="#dc2626" fillOpacity="0.8" />
          </>
        ) : (
          <>
            <rect x="30" y="18" width="94" height="44" rx="3" fill="#18181b" stroke="#3f3f46" strokeOpacity="0.65" />
            <line x1="30" y1="32" x2="124" y2="32" stroke="#3f3f46" strokeOpacity="0.45" />
            <line x1="30" y1="46" x2="124" y2="46" stroke="#3f3f46" strokeOpacity="0.45" />
            <rect x="148" y="34" width="36" height="28" rx="4" fill="#18181b" stroke="#d4af37" strokeOpacity="0.6" />
            <path d="M159 34 V29 H173 V34" fill="none" stroke="#d4af37" strokeOpacity="0.6" />
            <circle cx="166" cy="48" r="2" fill="#facc15" />
          </>
        )}
      </svg>
    </div>
  );
}

export interface MissionCardProps {
  mission: IdleMissionDefinition;
  characterId?: string;
  character?: CharacterDetail | null;
  nightStatus?: NightStatusResponse | null;
  isSelected?: boolean;
  hasActiveMission?: boolean;
  isStartingThis?: boolean;
  isAnyStarting?: boolean;
  isGlobalBadge?: boolean;
  onSelect?: (mission: IdleMissionDefinition) => void;
  onDispatch: (missionId: string) => void;
}

const TIER_BADGE_TEXT: Record<number, string> = {
  1: 'GRAU I',
  2: 'GRAU II',
  3: 'GRAU III',
  4: 'GRAU IV',
};

export function MissionCard({
  mission,
  characterId,
  character,
  nightStatus,
  isSelected = false,
  hasActiveMission = false,
  isStartingThis = false,
  isAnyStarting = false,
  isGlobalBadge = false,
  onSelect,
  onDispatch,
}: MissionCardProps) {
  const category = categorizeMission(mission.category);
  const pillar = inferMissionPillar(mission);
  const progression = mission.progression;
  const isLockedByProgression = Boolean(progression && !progression.isUnlocked);

  const firstAction = sortMissionActions(mission.Actions)[0];
  const poolEstimate =
    character && firstAction
      ? estimateCharacterPool(character, firstAction.attributeReq, firstAction.skillReq)
      : null;

  const currentNightMinutes = nightStatus?.nightMinutesSpent ?? 0;
  const missionNightMinutes = getMissionNightMinutes(mission.baseDifficulty);
  const { crossesSunrise, endHourFormatted } = predictMissionEndHour(
    currentNightMinutes,
    missionNightMinutes,
  );

  const parsedRewards = parseMissionRewardsAndPenalties(mission);
  const isDaytime = Boolean(nightStatus?.isDaytime);
  const isSunHazard = Boolean(nightStatus?.isSunHazardActive);
  const wd = mission.worldDirector;
  const isBlockedByTag = Boolean(wd?.blocksStreetOps);
  const cooldownSeconds = wd?.cooldownRemainingSeconds ?? 0;
  const isOnCooldown = cooldownSeconds > 0;
  const isBlockedByTimeOrState =
    hasActiveMission || isDaytime || isSunHazard || isLockedByProgression || isBlockedByTag || isOnCooldown;

  const categoryLabel =
    category === 'HUNT'
      ? mission.durationMinutes <= 3 && missionNightMinutes <= 60
        ? 'CAÇADA RÁPIDA'
        : 'CAÇADA'
      : category === 'RECON'
        ? 'RECONHECIMENTO'
        : mission.baseDifficulty >= 7
          ? 'ALTO RISCO'
          : 'OPERAÇÃO';

  return (
    <article
      onClick={() => onSelect?.(mission)}
      className={cn(
        'group flex flex-col justify-between rounded-xl border bg-charcoal/85 transition-all cursor-pointer overflow-hidden',
        isSelected
          ? 'border-gold-bright ring-1 ring-gold-bright/45 shadow-[0_0_24px_rgba(212,175,55,0.2)]'
          : 'border-lead hover:border-gold-antique/55',
      )}
    >
      <div>
        {/* Arte Temática + Badge Superior */}
        <div className="relative">
          <MissionCardArtwork
            category={category}
            pillar={pillar}
            isHighRisk={mission.baseDifficulty >= 7}
          />

          <div className="absolute top-2 left-2.5 flex items-center gap-1">
            {progression && (
              <span
                className={cn(
                  'rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider backdrop-blur-sm',
                  progression.tier === 4
                    ? 'border-amber-400/70 bg-amber-950/80 text-amber-200'
                    : progression.tier === 3
                      ? 'border-red-500/65 bg-blood-deep/85 text-red-200'
                      : progression.tier === 2
                        ? 'border-cyan-500/55 bg-cyan-950/80 text-cyan-200'
                        : 'border-gold-antique/50 bg-obsidian/90 text-gold-bright',
                )}
              >
                {TIER_BADGE_TEXT[progression.tier] ?? `GRAU ${progression.tier}`}
              </span>
            )}
            {isLockedByProgression && (
              <span className="inline-flex items-center gap-1 rounded-full border border-red-500/55 bg-obsidian/90 px-2 py-0.5 font-mono text-[9.5px] font-bold text-red-300">
                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                Bloqueada
              </span>
            )}
          </div>

          <div className="absolute top-2 right-2 flex items-center gap-1">
            {isGlobalBadge && (
              <span className="rounded-full border border-lead bg-obsidian/90 px-2 py-0.5 font-mono text-[9.5px] text-parchment-muted">
                Global
              </span>
            )}
            {crossesSunrise ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/60 bg-obsidian/90 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                <Sun className="h-3 w-3 text-amber-300" aria-hidden="true" />
                Risco Solar
              </span>
            ) : (
              <span className="rounded-full border border-lead bg-obsidian/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-parchment">
                Dif. {mission.baseDifficulty} • {mission.durationMinutes} min
              </span>
            )}
          </div>

          <div className="absolute bottom-2 left-2.5">
            <span className="inline-flex items-center rounded border border-lead/80 bg-obsidian/90 px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider text-parchment-warm">
              {categoryLabel} • {PILLAR_LABELS[pillar]}
            </span>
          </div>
        </div>

        {/* Corpo Compacto */}
        <div className={cn('p-3 space-y-2', isLockedByProgression && 'opacity-80')}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-serif text-sm font-bold uppercase tracking-wide text-gold-bright leading-snug line-clamp-1">
                {mission.title}
              </h4>
            </div>
            {mission.locationName && (
              <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] text-parchment-muted">
                <MapPin className="h-2.5 w-2.5 text-gold-antique" aria-hidden="true" />
                {mission.locationName}
              </span>
            )}
            <p className="mt-1 font-sans text-xs text-parchment-muted leading-relaxed line-clamp-2">
              {mission.description}
            </p>
          </div>

          {/* Alerta Dinâmico do World Director (Heat / Tag / Cooldown) */}
          {wd && (wd.districtHeatLevel > 0 || wd.totalDifficultyModifier > 0 || isBlockedByTag || isOnCooldown) && (
            <div
              role="status"
              className={cn(
                'rounded-lg border px-2.5 py-1.5 font-sans text-[11px] font-medium leading-snug',
                isBlockedByTag
                  ? 'border-red-500/70 bg-red-950/75 text-red-100'
                  : 'border-amber-400/65 bg-amber-950/65 text-amber-100',
              )}
            >
              {isBlockedByTag ? (
                <span>⛔ Bloqueada por condição ativa na ficha (ex: Ferido Grave / Detido).</span>
              ) : isOnCooldown ? (
                <span>⏳ Em recarga operacional: aguarde {Math.ceil(cooldownSeconds / 60)} min.</span>
              ) : (
                <span>
                  ⚠️ Alerta no setor (Heat {wd.districtHeatLevel}/5):{' '}
                  <strong className="text-amber-200">+{wd.totalDifficultyModifier} Dificuldade</strong>
                  {wd.characterTagPenalty > 0 ? ' (inclui sua marca ativa)' : ''}
                </span>
              )}
            </div>
          )}

          {/* Parada da Ficha & Previsão do Relógio */}
          {(poolEstimate || nightStatus) && (
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-parchment-warm">
              {poolEstimate && (
                <span className="rounded border border-lead bg-obsidian/70 px-1.5 py-0.5">
                  Parada: <strong className="text-gold-bright">{poolEstimate.totalDice}d10</strong>
                </span>
              )}
              {nightStatus && (
                <span className="rounded border border-lead bg-obsidian/70 px-1.5 py-0.5">
                  Prev.: <strong>{endHourFormatted}</strong>
                </span>
              )}
            </div>
          )}

          {/* Pills de Recompensa */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {parsedRewards.hunger < 0 && (
              <span className="inline-flex items-center rounded-md border border-red-500/45 bg-blood-deep/65 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-200">
                🩸 {parsedRewards.hunger} Fome
              </span>
            )}
            {parsedRewards.money > 0 && (
              <span className="inline-flex items-center rounded-md border border-gold-antique/45 bg-gold-antique/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-gold-bright">
                +{formatCurrencyBRL(parsedRewards.money)}
              </span>
            )}
            {parsedRewards.exp > 0 && (
              <span className="inline-flex items-center rounded-md border border-emerald-500/35 bg-emerald-950/45 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
                ✦ +{parsedRewards.exp} XP
              </span>
            )}
            {parsedRewards.hasEquipmentDrop && (
              <span className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-950/45 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                <Gift className="h-2.5 w-2.5" aria-hidden="true" />
                Relíquia / Item
              </span>
            )}
          </div>

          {/* Checklist de Pré-Requisitos (quando bloqueada) */}
          {isLockedByProgression && progression && progression.requirements.length > 0 && (
            <div className="rounded-lg border border-red-500/30 bg-obsidian/80 p-2.5 space-y-1">
              <span className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-red-300">
                Pré-requisitos
              </span>
              <ul className="space-y-1">
                {progression.requirements.map((req, idx) => (
                  <li
                    key={`${mission.id}-req-${idx}`}
                    className={cn(
                      'flex items-center gap-1.5 font-sans text-[11px]',
                      req.met ? 'text-emerald-300' : 'text-red-200',
                    )}
                  >
                    {req.met ? (
                      <Check className="h-3 w-3 shrink-0 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <X className="h-3 w-3 shrink-0 text-red-400" aria-hidden="true" />
                    )}
                    <span className="leading-tight">
                      {req.label}
                      {typeof req.current === 'number' && typeof req.required === 'number' && !req.met
                        ? ` (você tem ${req.current})`
                        : ''}
                    </span>
                  </li>
                ))}
              </ul>
              {characterId && (
                <Link
                  to={`/personagem/${characterId}/ficha`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-block pt-1 font-mono text-[10px] font-bold text-gold-bright hover:underline"
                >
                  Evoluir na Ficha →
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rodapé de Despacho Rápido */}
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDispatch(mission.id);
          }}
          disabled={Boolean(isAnyStarting || isBlockedByTimeOrState)}
          className={cn(
            'w-full inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 font-serif text-[10.5px] font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 disabled:pointer-events-none',
            isLockedByProgression
              ? 'border-lead bg-obsidian/70 text-parchment-muted'
              : crossesSunrise
                ? 'border-amber-500/40 bg-obsidian/90 text-amber-200 hover:border-amber-400 hover:bg-amber-950/35'
                : 'border-red-500/55 bg-blood-deep/85 text-parchment hover:border-gold-bright hover:bg-blood',
          )}
        >
          {isStartingThis ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              Despachando...
            </>
          ) : isLockedByProgression ? (
            <>
              <Lock className="h-3 w-3" aria-hidden="true" />
              Bloqueada
            </>
          ) : isBlockedByTag ? (
            <>
              <Lock className="h-3 w-3" aria-hidden="true" />
              Bloqueada por Condição
            </>
          ) : isOnCooldown ? (
            <>
              <Lock className="h-3 w-3" aria-hidden="true" />
              Recarga ({Math.ceil(cooldownSeconds / 60)} min)
            </>
          ) : isDaytime || isSunHazard ? (
            <>
              <Lock className="h-3 w-3" aria-hidden="true" />
              Sol Ativo (06:00)
            </>
          ) : crossesSunrise ? (
            <>
              ⚠ Exige +{formatNightMinutesLabel(missionNightMinutes)} (Passa das 06:00)
            </>
          ) : (
            <>
              <Play className="h-3 w-3" aria-hidden="true" />
              Despachar do Refúgio • +{formatNightMinutesLabel(missionNightMinutes)}
            </>
          )}
        </button>
      </div>
    </article>
  );
}
