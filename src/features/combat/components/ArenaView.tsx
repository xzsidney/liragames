import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Brain,
  CheckCircle2,
  ChevronDown,
  Contrast,
  Crown,
  Droplet,
  Droplets,
  EyeOff,
  FastForward,
  Flame,
  HeartPulse,
  Loader2,
  Lock,
  Pause,
  Play,
  ScrollText,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Type,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { Sprite25D } from '@/features/combat/components/Sprite25D';
import { soundFx } from '@/features/combat/engine/soundFx';
import {
  applyV5Damage,
  BASIC_ATTACK_SKILL,
  canUseSkillWithGear,
  type CombatUnit,
  computeEffectiveSpeed,
  computeSkillDamage,
  createEnemyCombatUnit,
  createPlayerCombatUnit,
  getSkillDicePool,
  getStatusLabel,
  performRouseCheck,
  rollV5DicePool,
  type RouseCheckResult,
  type V5RollResult,
} from '@/features/combat/engine/v5CombatEngine';
import {
  ARENA_BACKDROP_URL,
  ARENA_FLOOR_URL,
  getClanSpriteUrl,
  type CombatContextType,
  type CombatFinishRequest,
  type CombatSkillDef,
  type CombatStartResponse,
  type CombatStatusEffect,
} from '@/features/combat/types/combatTypes';
import { resolveMediaUrl } from '@/shared/lib/media';
import { Button } from '@/shared/ui/Button';

interface CombatLogEntry {
  id: number;
  turn: number;
  actorName: string;
  actionName: string;
  summary: string;
  highlight?: 'crit' | 'bestial' | 'aggravated' | 'normal';
}

interface LastRollShowcase {
  id: number;
  actorName: string;
  targetName: string;
  skillName: string;
  discipline: string;
  attackRoll: V5RollResult;
  targetDifficulty?: number;
  rouseResult?: RouseCheckResult;
  damageLabel: string;
}

interface FloatingText {
  id: number;
  unitId: string;
  text: string;
  tone: 'aggravated' | 'superficial' | 'crit' | 'heal' | 'status' | 'miss';
}

interface LungeState {
  actorId: string;
  dx: number;
  dy: number;
}

interface ArenaViewProps {
  session: CombatStartResponse;
  onFinishCombat: (payload: CombatFinishRequest) => Promise<void> | void;
  onCancel?: () => void;
  isSavingResult?: boolean;
  embedded?: boolean;
}

interface StageSlot {
  leftPct: number;
  bottomPct: number;
  scale: number;
  zIndex: number;
}

const PLAYER_SLOT: StageSlot = {
  leftPct: 28,
  bottomPct: 26,
  scale: 1.42,
  zIndex: 24,
};

const ENEMY_SLOTS_MULTI: StageSlot[] = [
  { leftPct: 71, bottomPct: 28, scale: 1.32, zIndex: 22 },
  { leftPct: 86, bottomPct: 32, scale: 1.27, zIndex: 20 },
  { leftPct: 59, bottomPct: 36, scale: 1.13, zIndex: 15 },
];

const ENEMY_SLOT_SINGLE: StageSlot = {
  leftPct: 72,
  bottomPct: 28,
  scale: 1.32,
  zIndex: 22,
};

const ARENA_STAGE_LAYER_OFFSETS = {
  floorTranslateY: '1%',
  backdropTranslateY: '-25%',
} as const;

function getEnemySlot(index: number, totalEnemies: number): StageSlot {
  if (totalEnemies <= 1) return ENEMY_SLOT_SINGLE;
  return ENEMY_SLOTS_MULTI[index % ENEMY_SLOTS_MULTI.length];
}

function getArenaLocationLabel(contextType: CombatContextType): string {
  switch (contextType) {
    case 'CHRONICLE_NODE':
      return 'Beco da Crônica · Zona Hostil';
    case 'AFK_MISSION':
      return 'Rua da Operação · Confronto';
    default:
      return 'Rua Gótica · Arena de Treino';
  }
}

function getSkillStyle(skill: CombatSkillDef) {
  switch (skill.disciplineSlug) {
    case 'Potência':
      return {
        bg: 'from-[#5A1419] via-[#310C10] to-[#16090B]',
        border: 'border-red-500/80',
        glow: 'shadow-[0_0_18px_rgba(239,68,68,0.4)]',
        iconColor: 'text-red-300',
        Icon: Flame,
      };
    case 'Rapidez':
      return {
        bg: 'from-[#4E3814] via-[#2B1F0B] to-[#151008]',
        border: 'border-amber-400/80',
        glow: 'shadow-[0_0_18px_rgba(251,191,36,0.38)]',
        iconColor: 'text-amber-200',
        Icon: Zap,
      };
    case 'Presença':
      return {
        bg: 'from-[#471D40] via-[#271025] to-[#140914]',
        border: 'border-fuchsia-400/75',
        glow: 'shadow-[0_0_18px_rgba(232,121,249,0.35)]',
        iconColor: 'text-fuchsia-200',
        Icon: Sparkles,
      };
    case 'Fortitude':
      return {
        bg: 'from-[#283442] via-[#171E27] to-[#0D1117]',
        border: 'border-slate-300/75',
        glow: 'shadow-[0_0_16px_rgba(148,163,184,0.32)]',
        iconColor: 'text-slate-100',
        Icon: Shield,
      };
    case 'Ofuscação':
      return {
        bg: 'from-[#232046] via-[#15132B] to-[#0B0A16]',
        border: 'border-indigo-400/75',
        glow: 'shadow-[0_0_16px_rgba(129,140,248,0.35)]',
        iconColor: 'text-indigo-200',
        Icon: EyeOff,
      };
    case 'Dominação':
      return {
        bg: 'from-[#3D1D52] via-[#231031] to-[#12081A]',
        border: 'border-purple-400/75',
        glow: 'shadow-[0_0_16px_rgba(192,132,252,0.35)]',
        iconColor: 'text-purple-200',
        Icon: Crown,
      };
    case 'Feitiçaria de Sangue':
      return {
        bg: 'from-[#5B1228] via-[#320A17] to-[#16050B]',
        border: 'border-rose-400/80',
        glow: 'shadow-[0_0_18px_rgba(251,113,133,0.4)]',
        iconColor: 'text-rose-200',
        Icon: Droplets,
      };
    default:
      return {
        bg: 'from-[#2F2B33] via-[#1D1B21] to-[#111014]',
        border: 'border-amber-200/45',
        glow: 'shadow-[0_0_14px_rgba(251,191,36,0.22)]',
        iconColor: 'text-[#F5F2EB]',
        Icon: skill.iconKey === 'brain' ? Brain : Swords,
      };
  }
}

function StatusMiniIcon({ id, turns }: { id: CombatStatusEffect; turns: number }) {
  const styles: Record<CombatStatusEffect, { bg: string; label: string; Icon: typeof Shield }> = {
    FORTIFIED: { bg: 'bg-[#1E293B] border-[#94A3B8]', label: 'Blindado', Icon: Shield },
    HASTE: { bg: 'bg-[#422006] border-[#FBBF24]', label: 'Rapidez', Icon: Zap },
    OBFUSCATED: { bg: 'bg-[#1E1B4B] border-[#818CF8]', label: 'Oculto', Icon: EyeOff },
    STUNNED: { bg: 'bg-[#4C1D95] border-[#C084FC]', label: 'Atordoado', Icon: Crown },
    VULNERABLE: { bg: 'bg-[#450A0A] border-[#F87171]', label: 'Vulnerável', Icon: Skull },
    CHARMED: { bg: 'bg-[#4A044E] border-[#E879F9]', label: 'Encantado', Icon: Sparkles },
  };
  const cfg = styles[id];
  const Icon = cfg.Icon;
  return (
    <span
      title={`${cfg.label} (${turns}t)`}
      className={`relative inline-flex h-5 w-5 items-center justify-center rounded-md border shadow-md ${cfg.bg}`}
    >
      <Icon className="h-3 w-3 text-white" />
      <span className="absolute -bottom-1 -right-1 rounded bg-black px-[3px] font-mono text-[9px] font-bold leading-none text-white tabular-nums">
        {turns}
      </span>
    </span>
  );
}

function OverheadUnitHud({
  unit,
  isActing,
  isTarget,
  highContrast,
  largeText,
}: {
  unit: CombatUnit;
  isActing: boolean;
  isTarget: boolean;
  highContrast: boolean;
  largeText: boolean;
}) {
  const isAlly = unit.faction === 'player';
  const maxHp = Math.max(1, unit.maxHealth);
  const agg = Math.min(maxHp, unit.aggravatedDamage);
  const sup = Math.min(maxHp - agg, unit.superficialDamage);
  const healthy = Math.max(0, maxHp - agg - sup);

  const healthyPct = (healthy / maxHp) * 100;
  const supPct = (sup / maxHp) * 100;
  const aggPct = (agg / maxHp) * 100;

  return (
    <div
      className={`pointer-events-none flex flex-col items-center ${
        largeText ? 'w-[120px]' : 'w-[96px] sm:w-[110px]'
      }`}
    >
      {isTarget && unit.alive && (
        <div className="mb-0.5 flex flex-col items-center animate-arena-target">
          <span
            className={`rounded-full px-1.5 py-[1px] font-mono font-extrabold uppercase tracking-wider shadow ${
              largeText ? 'text-[9px]' : 'text-[8px]'
            } ${
              highContrast
                ? 'border border-white bg-yellow-400 text-black'
                : 'border border-red-300/70 bg-red-600/95 text-white'
            }`}
          >
            ALVO
          </span>
          <ChevronDown
            className={`-mt-0.5 h-3.5 w-3.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] ${
              highContrast ? 'text-yellow-300' : 'text-red-400'
            }`}
            strokeWidth={3}
          />
        </div>
      )}

      {unit.statuses.length > 0 && (
        <div className="mb-0.5 flex flex-wrap items-center justify-center gap-0.5">
          {unit.statuses.map((st) => (
            <StatusMiniIcon key={st.id} id={st.id} turns={st.turns} />
          ))}
        </div>
      )}

      <div
        className={`mb-0.5 flex w-full items-center justify-between gap-1 px-0.5 leading-none ${
          largeText ? 'text-[11px]' : 'text-[10px]'
        }`}
      >
        <span
          className={`truncate font-bold drop-shadow-[0_1px_3px_rgba(0,0,0,1)] ${
            highContrast ? 'text-white' : 'text-[#F5F2EB]'
          }`}
        >
          {unit.name.split(',')[0].split(' ')[0]}
        </span>
        <span
          className={`shrink-0 font-mono font-bold tabular-nums drop-shadow-[0_1px_3px_rgba(0,0,0,1)] ${
            isActing
              ? 'text-amber-300'
              : isTarget
                ? 'text-red-300'
                : highContrast
                  ? 'text-white'
                  : 'text-zinc-200'
          }`}
        >
          {isActing ? 'TURNO' : `${healthy}/${maxHp}`}
        </span>
      </div>

      {/* Barra de Vida V5: Saudável | Superficial | Agravado */}
      <div
        className={`relative flex h-1.5 w-full overflow-hidden rounded-sm border shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${
          highContrast ? 'border-white bg-black' : 'border-white/20 bg-black/90'
        }`}
      >
        <div
          className={`h-full transition-all duration-300 ${
            isAlly
              ? highContrast
                ? 'bg-emerald-300'
                : 'bg-emerald-500'
              : highContrast
                ? 'bg-amber-300'
                : 'bg-emerald-400'
          }`}
          style={{ width: `${healthyPct}%` }}
        />
        {supPct > 0 && (
          <div
            className={`h-full transition-all duration-300 ${
              highContrast ? 'bg-orange-400' : 'bg-amber-500'
            }`}
            style={{ width: `${supPct}%` }}
          />
        )}
        {aggPct > 0 && (
          <div
            className={`h-full transition-all duration-300 ${
              highContrast ? 'bg-red-500' : 'bg-red-700'
            }`}
            style={{ width: `${aggPct}%` }}
          />
        )}
      </div>

      {/* Barra ATB */}
      <div
        className={`mt-[2px] h-[3px] w-full overflow-hidden rounded-full ${
          highContrast ? 'border border-white/70 bg-black' : 'bg-black/85'
        }`}
      >
        <div
          className={`h-full transition-all duration-150 ${
            isAlly
              ? highContrast
                ? 'bg-cyan-300'
                : 'bg-amber-300'
              : highContrast
                ? 'bg-rose-400'
                : 'bg-sky-400'
          }`}
          style={{ width: `${Math.min(100, Math.round(unit.atb))}%` }}
        />
      </div>
    </div>
  );
}

export function ArenaView({
  session,
  onFinishCombat,
  onCancel,
  isSavingResult = false,
  embedded = false,
}: ArenaViewProps) {
  const initialUnits = useMemo(() => {
    const playerUnit = createPlayerCombatUnit(session.player, session.equippedSkills);
    const enemyUnits = session.enemies.map((e, i) => createEnemyCombatUnit(e, i));
    return [playerUnit, ...enemyUnits];
  }, [session]);

  const [units, setUnits] = useState<CombatUnit[]>(initialUnits);
  const [turnCounter, setTurnCounter] = useState(1);
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [willpowerRerollArmed, setWillpowerRerollArmed] = useState(false);

  const [isPaused, setIsPaused] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2>(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [lungingAction, setLungingAction] = useState<LungeState | null>(null);
  const [hitUnitIds, setHitUnitIds] = useState<string[]>([]);

  const [combatLogs, setCombatLogs] = useState<CombatLogEntry[]>([
    {
      id: 1,
      turn: 0,
      actorName: 'Sistema V5',
      actionName: 'Início do Confronto',
      summary: `${session.player.name} enfrenta ${session.enemies.map((e) => e.name).join(' & ')}.`,
      highlight: 'normal',
    },
  ]);
  const [lastRoll, setLastRoll] = useState<LastRollShowcase | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [battleOutcome, setBattleOutcome] = useState<'VICTORY' | 'DEFEAT' | null>(null);

  const nextIdRef = useRef(10);
  const isAnimatingRef = useRef(false);
  const unitsRef = useRef<CombatUnit[]>(units);
  unitsRef.current = units;
  const activeTimeoutsRef = useRef<Set<number>>(new Set());

  const scheduleTimeout = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      activeTimeoutsRef.current.delete(id);
      fn();
    }, delayMs);
    activeTimeoutsRef.current.add(id);
    return id;
  }, []);

  useEffect(() => {
    const timeouts = activeTimeoutsRef.current;
    return () => {
      timeouts.forEach((id) => window.clearTimeout(id));
      timeouts.clear();
    };
  }, []);

  const addFloatingText = useCallback(
    (unitId: string, text: string, tone: FloatingText['tone']) => {
      const id = nextIdRef.current++;
      setFloatingTexts((prev) => [...prev.slice(-8), { id, unitId, text, tone }]);
      scheduleTimeout(() => {
        setFloatingTexts((prev) => prev.filter((f) => f.id !== id));
      }, 1300);
    },
    [scheduleTimeout],
  );

  const appendLog = useCallback(
    (
      actorName: string,
      actionName: string,
      summary: string,
      highlight: CombatLogEntry['highlight'] = 'normal',
      turn = turnCounter,
    ) => {
      setCombatLogs((prev) => [
        { id: nextIdRef.current++, turn, actorName, actionName, summary, highlight },
        ...prev.slice(0, 40),
      ]);
    },
    [turnCounter],
  );

  useEffect(() => {
    soundFx.enabled = soundEnabled;
  }, [soundEnabled]);

  const playerUnit = units.find((u) => u.faction === 'player')!;
  const enemyUnits = units.filter((u) => u.faction === 'enemy');
  const activeUnit = units.find((u) => u.id === activeUnitId) ?? null;

  // Check victory / defeat
  useEffect(() => {
    if (battleOutcome) return;
    if (!playerUnit?.alive) {
      setBattleOutcome('DEFEAT');
      soundFx.playBestial();
    } else if (enemyUnits.length > 0 && enemyUnits.every((e) => !e.alive)) {
      setBattleOutcome('VICTORY');
      soundFx.playVictory();
    }
  }, [playerUnit?.alive, enemyUnits, battleOutcome]);

  // ATB Tick Loop (pure computation outside React updater for StrictMode safety)
  useEffect(() => {
    if (isPaused || activeUnitId || battleOutcome) return;

    const timer = window.setInterval(() => {
      const prev = unitsRef.current;
      const clone = prev.map((u) => ({
        ...u,
        cooldowns: { ...u.cooldowns },
        statuses: u.statuses.map((s) => ({ ...s })),
      }));
      let readyUnit: CombatUnit | null = null;
      let maxAtb = -1;

      for (const u of clone) {
        if (!u.alive) continue;
        const speed = computeEffectiveSpeed(u);
        u.atb += (speed / 45) * speedMultiplier;
        if (u.atb >= 100 && u.atb > maxAtb) {
          maxAtb = u.atb;
          readyUnit = u;
        }
      }

      if (readyUnit) {
        readyUnit.atb = 100;
        for (const key of Object.keys(readyUnit.cooldowns)) {
          if (readyUnit.cooldowns[key] > 0) readyUnit.cooldowns[key] -= 1;
        }
        const wasStunned = readyUnit.statuses.some((s) => s.id === 'STUNNED');
        readyUnit.statuses = readyUnit.statuses
          .map((s) => ({ ...s, turns: s.turns - 1 }))
          .filter((s) => s.turns > 0);

        if (wasStunned) {
          readyUnit.atb = 0;
          unitsRef.current = clone;
          setUnits(clone);
          addFloatingText(readyUnit.id, 'ATORDOADO!', 'status');
          appendLog(readyUnit.name, 'Atordoado', 'Perdeu o turno ao completar 100% ATB.', 'normal');
          return;
        }

        unitsRef.current = clone;
        setUnits(clone);
        setActiveUnitId(readyUnit.id);

        if (readyUnit.faction === 'player') {
          const firstReadySkill =
            readyUnit.skillsDeck.find(
              (s) => (readyUnit.cooldowns[s.id] ?? 0) === 0 && canUseSkillWithGear(readyUnit, s).allowed,
            ) ?? readyUnit.skillsDeck[0];
          setSelectedSkillId(firstReadySkill?.id ?? null);
          const validEnemy = clone.find(
            (e) =>
              e.faction === 'enemy' &&
              e.alive &&
              !e.statuses.some((st) => st.id === 'OBFUSCATED'),
          );
          setSelectedTargetId(
            validEnemy?.id ?? clone.find((e) => e.faction === 'enemy' && e.alive)?.id ?? null,
          );
        }
        return;
      }

      unitsRef.current = clone;
      setUnits(clone);
    }, 65);

    return () => window.clearInterval(timer);
  }, [isPaused, activeUnitId, battleOutcome, speedMultiplier, addFloatingText, appendLog]);

  const triggerLungeAndImpact = useCallback(
    (actorId: string, targetIds: string[], isSelfSkill: boolean) => {
      isAnimatingRef.current = true;
      const currentEnemies = unitsRef.current.filter((u) => u.faction === 'enemy');
      let dx = 0;
      let dy = 0;

      if (isSelfSkill) {
        dx = 0;
        dy = -16;
      } else if (actorId === playerUnit.id) {
        const tgtIdx = currentEnemies.findIndex((e) => e.id === targetIds[0]);
        const tgtSlot = getEnemySlot(Math.max(0, tgtIdx), currentEnemies.length);
        dx = Math.round((tgtSlot.leftPct - PLAYER_SLOT.leftPct) * 2.3);
        dy = Math.round((PLAYER_SLOT.bottomPct - tgtSlot.bottomPct) * 1.8);
      } else {
        const actorIdx = currentEnemies.findIndex((e) => e.id === actorId);
        const actorSlot = getEnemySlot(Math.max(0, actorIdx), currentEnemies.length);
        dx = Math.round((PLAYER_SLOT.leftPct - actorSlot.leftPct) * 2.3);
        dy = Math.round((actorSlot.bottomPct - PLAYER_SLOT.bottomPct) * 1.8);
      }

      setLungingAction({ actorId, dx, dy });

      if (!isSelfSkill && targetIds.length > 0) {
        scheduleTimeout(() => {
          setHitUnitIds(targetIds);
        }, 110);
      }

      scheduleTimeout(() => {
        setLungingAction(null);
      }, 260);

      scheduleTimeout(() => {
        setHitUnitIds([]);
        isAnimatingRef.current = false;
      }, 420);
    },
    [playerUnit.id, scheduleTimeout],
  );

  const executeSkill = useCallback(
    (actorId: string, skill: CombatSkillDef, targetId: string | null, useWpReroll = false) => {
      if (isAnimatingRef.current) return;
      const prev = unitsRef.current;
      const clone: CombatUnit[] = prev.map((u) => ({
        ...u,
        cooldowns: { ...u.cooldowns },
        statuses: u.statuses.map((s) => ({ ...s })),
      }));

      const actor = clone.find((u) => u.id === actorId);
      if (!actor || !actor.alive) return;

      soundFx.playDiceRoll();

      const isSelfOrAlly = skill.targetType === 'SELF' || skill.targetType === 'ALL_ALLIES';
      const predictedTargets = isSelfOrAlly
        ? [actorId]
        : skill.targetType === 'ALL_ENEMIES'
          ? clone.filter((u) => u.faction !== actor.faction && u.alive).map((u) => u.id)
          : targetId
            ? [targetId]
            : [];

      triggerLungeAndImpact(actorId, predictedTargets, isSelfOrAlly);

      if (skill.targetType === 'SINGLE_ENEMY' || skill.targetType === 'ALL_ENEMIES') {
        actor.statuses = actor.statuses.filter((s) => s.id !== 'OBFUSCATED');
      }

      if (useWpReroll && actor.willpowerDamage < actor.maxWillpower) {
        actor.willpowerDamage += 1;
      }

      let rouseResult: RouseCheckResult | undefined;
      if (skill.rouseCost > 0) {
        rouseResult = performRouseCheck(actor);
        if (rouseResult.hungerIncreased) {
          addFloatingText(actor.id, '+1 FOME', 'status');
        }
      }

      if (skill.cooldownTurns > 0) {
        actor.cooldowns[skill.id] = skill.cooldownTurns;
      }

      let targets: CombatUnit[] = [];
      if (isSelfOrAlly) {
        targets = [actor];
      } else if (skill.targetType === 'ALL_ENEMIES') {
        targets = clone.filter((u) => u.faction !== actor.faction && u.alive);
      } else {
        const single = clone.find((u) => u.id === targetId && u.alive);
        if (single) targets = [single];
      }

      const targetDifficulty =
        targets.length > 0 && !isSelfOrAlly ? Math.max(1, targets[0].level) : 1;

      const pool = getSkillDicePool(actor, skill);
      const attackRoll = rollV5DicePool(pool, actor.hunger, targetDifficulty, useWpReroll);
      let damageLabel = 'Efeito Tático';

      if (isSelfOrAlly) {
        soundFx.playDiscipline();
        if (skill.atbShift > 0) {
          actor.atb = Math.min(95, actor.atb + skill.atbShift);
          addFloatingText(actor.id, `+${skill.atbShift}% ATB`, 'heal');
        }
        if (skill.statusEffect) {
          actor.statuses = actor.statuses.filter((s) => s.id !== skill.statusEffect);
          actor.statuses.push({
            id: skill.statusEffect,
            label: getStatusLabel(skill.statusEffect),
            turns: Math.max(1, skill.statusDuration || 2),
            value: skill.statusValue ? Number(skill.statusValue) : undefined,
            isBuff: true,
          });
          addFloatingText(actor.id, `${getStatusLabel(skill.statusEffect).toUpperCase()}!`, 'status');
        }
        damageLabel = skill.statusEffect ? getStatusLabel(skill.statusEffect) : `+${skill.atbShift}% ATB`;
        appendLog(
          actor.name,
          skill.name,
          `Ativou ${skill.name} (${attackRoll.totalSuccesses} sucessos).`,
          'normal',
        );
      } else {
        for (const tgt of targets) {
          const difficulty = Math.max(1, tgt.level);
          const hit = attackRoll.totalSuccesses >= difficulty;
          const netSuccesses = hit ? 1 + (attackRoll.totalSuccesses - difficulty) : 0;

          if (netSuccesses > 0) {
            const rawDmg = computeSkillDamage(actor, skill, netSuccesses);
            const isFixedOne = skill.damageFormula === 'FIXED_1';
            if (skill.damageType !== 'NONE') {
              const dmgRes = applyV5Damage(tgt, rawDmg, skill.damageType, isFixedOne);
              soundFx.playHit(skill.damageType === 'AGGRAVATED');
              const tone =
                skill.damageType === 'AGGRAVATED'
                  ? 'aggravated'
                  : attackRoll.isMessyCritical || attackRoll.critPairs > 0
                    ? 'crit'
                    : 'superficial';
              const unitLabel =
                skill.damageType === 'AGGRAVATED'
                  ? 'AGR!'
                  : skill.damageType === 'WILLPOWER'
                    ? 'FdV'
                    : 'SUP';
              addFloatingText(tgt.id, `-${dmgRes.applied} ${unitLabel}`, tone);
              if (attackRoll.isMessyCritical || attackRoll.critPairs > 0) {
                addFloatingText(tgt.id, 'CRÍTICO!', 'crit');
              }
              damageLabel = `${dmgRes.applied} dano`;
            }

            if (skill.atbShift < 0) {
              tgt.atb = Math.max(0, tgt.atb + skill.atbShift);
              addFloatingText(tgt.id, `${skill.atbShift}% ATB`, 'status');
            }
            if (skill.atbShift > 0) {
              actor.atb = Math.min(95, actor.atb + skill.atbShift);
              addFloatingText(actor.id, `+ATB`, 'heal');
            }

            if (skill.statusEffect && tgt.alive) {
              tgt.statuses = tgt.statuses.filter((s) => s.id !== skill.statusEffect);
              tgt.statuses.push({
                id: skill.statusEffect,
                label: getStatusLabel(skill.statusEffect),
                turns: Math.max(1, skill.statusDuration || 2),
                value: skill.statusValue ? Number(skill.statusValue) : undefined,
                isBuff: false,
              });
              addFloatingText(tgt.id, `${getStatusLabel(skill.statusEffect).toUpperCase()}!`, 'status');
            }

            appendLog(
              actor.name,
              skill.name,
              `Acertou ${tgt.name} (${attackRoll.totalSuccesses} suc. / Dif.${difficulty}) → ${damageLabel}.`,
              skill.damageType === 'AGGRAVATED'
                ? 'aggravated'
                : attackRoll.isMessyCritical
                  ? 'crit'
                  : 'normal',
            );
          } else {
            addFloatingText(tgt.id, 'ESQUIVOU', 'miss');
            damageLabel = 'Esquivou';
            appendLog(
              actor.name,
              skill.name,
              `Errou ${tgt.name} (${attackRoll.totalSuccesses} suc. / Dif.${difficulty}).`,
              attackRoll.isBestialFailure ? 'bestial' : 'normal',
            );
          }
        }
      }

      if (!isSelfOrAlly) {
        actor.atb = skill.atbShift > 0 ? Math.min(50, skill.atbShift) : 0;
      } else {
        actor.atb = skill.atbShift > 0 ? Math.min(60, skill.atbShift) : 0;
      }

      unitsRef.current = clone;
      setUnits(clone);
      setLastRoll({
        id: nextIdRef.current++,
        actorName: actor.name,
        targetName: targets.map((t) => t.name.split(',')[0]).join(', ') || actor.name,
        skillName: skill.name,
        discipline: skill.disciplineSlug || 'Básica',
        attackRoll,
        targetDifficulty: isSelfOrAlly ? undefined : targetDifficulty,
        rouseResult,
        damageLabel,
      });

      setTurnCounter((t) => t + 1);
      setActiveUnitId(null);
      setWillpowerRerollArmed(false);
    },
    [addFloatingText, appendLog, triggerLungeAndImpact],
  );

  // Enemy AI turn
  useEffect(() => {
    if (isPaused || !activeUnit || activeUnit.faction !== 'enemy' || battleOutcome) return;

    const aiTimer = window.setTimeout(() => {
      const readySkills = activeUnit.skillsDeck.filter(
        (s) => (activeUnit.cooldowns[s.id] ?? 0) === 0,
      );
      const chosenSkill =
        readySkills.find((s) => !s.isBasic) ?? readySkills[0] ?? activeUnit.skillsDeck[0];
      if (!chosenSkill) {
        setActiveUnitId(null);
        return;
      }
      executeSkill(activeUnit.id, chosenSkill, playerUnit.id, false);
    }, 700 / speedMultiplier);

    return () => window.clearTimeout(aiTimer);
  }, [activeUnit, battleOutcome, executeSkill, isPaused, playerUnit.id, speedMultiplier]);

  // Player AUTO mode turn
  useEffect(() => {
    if (
      !autoMode ||
      isPaused ||
      !activeUnit ||
      activeUnit.faction !== 'player' ||
      battleOutcome
    ) {
      return;
    }

    const autoTimer = window.setTimeout(() => {
      const readySkills = activeUnit.skillsDeck.filter(
        (s) => (activeUnit.cooldowns[s.id] ?? 0) === 0 && canUseSkillWithGear(activeUnit, s).allowed,
      );
      const chosenSkill =
        readySkills.find((s) => !s.isBasic) ?? readySkills[0] ?? activeUnit.skillsDeck[0];
      if (!chosenSkill) return;

      const target =
        enemyUnits.find((e) => e.id === selectedTargetId && e.alive) ??
        enemyUnits.find((e) => e.alive && !e.statuses.some((st) => st.id === 'OBFUSCATED')) ??
        enemyUnits.find((e) => e.alive);

      if (
        chosenSkill.targetType === 'SELF' ||
        chosenSkill.targetType === 'ALL_ALLIES' ||
        chosenSkill.targetType === 'ALL_ENEMIES'
      ) {
        executeSkill(activeUnit.id, chosenSkill, null, false);
      } else if (target) {
        executeSkill(activeUnit.id, chosenSkill, target.id, false);
      }
    }, 480 / speedMultiplier);

    return () => window.clearTimeout(autoTimer);
  }, [
    activeUnit,
    autoMode,
    battleOutcome,
    enemyUnits,
    executeSkill,
    isPaused,
    selectedTargetId,
    speedMultiplier,
  ]);

  const handleMendWillpower = () => {
    if (!activeUnit || activeUnit.faction !== 'player') return;
    if (activeUnit.willpowerDamage >= activeUnit.maxWillpower) return;
    if (activeUnit.superficialDamage <= 0) return;

    setUnits((prev) =>
      prev.map((u) => {
        if (u.id !== activeUnit.id) return u;
        return {
          ...u,
          willpowerDamage: u.willpowerDamage + 1,
          superficialDamage: Math.max(0, u.superficialDamage - 1),
        };
      }),
    );
    addFloatingText(activeUnit.id, '+1 VITALIDADE', 'heal');
    appendLog(activeUnit.name, 'Remendar (FdV)', 'Gastou 1 Força de Vontade para curar 1 Dano Superficial.');
  };

  const handleConfirmFinish = async () => {
    if (!battleOutcome) return;
    await onFinishCombat({
      combatSessionId: session.combatSessionId,
      outcome: battleOutcome,
      playerState: {
        superficialDamage: playerUnit.superficialDamage,
        aggravatedDamage: playerUnit.aggravatedDamage,
        willpowerDamage: playerUnit.willpowerDamage,
        hunger: playerUnit.hunger,
        arenaHpDamage: playerUnit.superficialDamage + playerUnit.aggravatedDamage,
        arenaMaxHp: playerUnit.maxHealth,
      },
      defeatedEnemyIds: enemyUnits.filter((e) => !e.alive).map((e) => e.id),
      combatLogSummary: combatLogs.slice(0, 10).map((l) => `${l.actorName}: ${l.summary}`),
    });
  };

  const selectedSkill =
    playerUnit.skillsDeck.find((s) => s.id === selectedSkillId) ?? playerUnit.skillsDeck[0] ?? null;

  const [backdropFallback, setBackdropFallback] = useState(false);

  const arenaCfg = session.arena ?? null;
  const activePlayerSlot: StageSlot = useMemo(
    () => ({
      leftPct: arenaCfg?.playerLeftPct ?? PLAYER_SLOT.leftPct,
      bottomPct: arenaCfg?.playerBottomPct ?? PLAYER_SLOT.bottomPct,
      scale: arenaCfg?.playerScale ?? PLAYER_SLOT.scale,
      zIndex: PLAYER_SLOT.zIndex,
    }),
    [arenaCfg],
  );
  const activeEnemySingleSlot: StageSlot = useMemo(
    () => ({
      leftPct: arenaCfg?.enemyLeftPct ?? ENEMY_SLOT_SINGLE.leftPct,
      bottomPct: arenaCfg?.enemyBottomPct ?? ENEMY_SLOT_SINGLE.bottomPct,
      scale: arenaCfg?.enemyScale ?? ENEMY_SLOT_SINGLE.scale,
      zIndex: ENEMY_SLOT_SINGLE.zIndex,
    }),
    [arenaCfg],
  );
  const activeBackdropTranslateY = arenaCfg
    ? `${arenaCfg.backdropTranslateY}%`
    : ARENA_STAGE_LAYER_OFFSETS.backdropTranslateY;
  const activeFloorTranslateY = arenaCfg
    ? `${arenaCfg.floorTranslateY}%`
    : ARENA_STAGE_LAYER_OFFSETS.floorTranslateY;

  const resolvedFloor =
    resolveMediaUrl(arenaCfg?.floorUrl ?? session.floorUrl) || resolveMediaUrl(ARENA_FLOOR_URL);
  const resolvedBackdrop = backdropFallback
    ? resolveMediaUrl(ARENA_BACKDROP_URL)
    : resolveMediaUrl(arenaCfg?.backdropUrl ?? session.backdropUrl) || resolveMediaUrl(ARENA_BACKDROP_URL);
  const isLayeredBackdrop = resolvedBackdrop.toLowerCase().endsWith('.png');

  const isPlayerTurn = activeUnit?.faction === 'player' && !battleOutcome;
  const playerAvatar =
    resolveMediaUrl(session.player.avatarUrl) || playerUnit.spriteUrl || getClanSpriteUrl(playerUnit.clan);
  const willpowerCurrent = Math.max(0, playerUnit.maxWillpower - playerUnit.willpowerDamage);

  return (
    <div
      className={`mx-auto flex w-full max-w-6xl flex-col overflow-hidden select-none ${
        embedded
          ? 'rounded-lg bg-[#0B0A0D]/90'
          : 'rounded-xl border shadow-2xl'
      } ${
        highContrast
          ? embedded
            ? 'bg-black text-white'
            : 'border-2 border-white bg-black text-white'
          : embedded
            ? 'text-[#F5F2EB]'
            : 'border-gold-antique/40 bg-[#0B0A0D] text-[#F5F2EB]'
      }`}
    >
      {/* FAIXA 1: BARRA SUPERIOR FINA (FORA DA IMAGEM) */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 sm:px-4 ${
          highContrast
            ? 'border-white bg-black text-white'
            : 'border-white/10 bg-[#121016] text-[#F5F2EB]'
        }`}
      >
        {/* Esquerda: Pílula de Local + Turno */}
        <div
          className={`inline-flex items-center gap-2.5 rounded-full border px-3 py-1 ${
            highContrast
              ? 'border-white bg-black text-white'
              : 'border-gold-antique/35 bg-black/50 text-[#F5F2EB]'
          }`}
        >
          <Swords className={`h-3.5 w-3.5 shrink-0 ${highContrast ? 'text-yellow-300' : 'text-gold-bright'}`} />
          <span className={`font-serif font-semibold tracking-wide ${largeText ? 'text-xs sm:text-sm' : 'text-[11px] sm:text-xs'}`}>
            {getArenaLocationLabel(session.contextType)}
          </span>
          <span className="h-3 w-px bg-white/20" />
          <span
            className={`font-mono font-bold uppercase tracking-wider ${
              largeText ? 'text-xs sm:text-sm' : 'text-[11px]'
            } ${highContrast ? 'text-yellow-300' : 'text-gold-bright'}`}
          >
            TURNO {turnCounter}
          </span>
        </div>

        {/* Direita: Controles de Combate */}
        <div className="flex flex-wrap items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setSpeedMultiplier((s) => (s === 1 ? 2 : 1))}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono font-bold transition cursor-pointer ${
              largeText ? 'text-xs' : 'text-[11px]'
            } ${
              speedMultiplier === 2
                ? highContrast
                  ? 'bg-yellow-300 text-black'
                  : 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                : 'text-zinc-200 hover:bg-white/10'
            }`}
            title="Velocidade da Batalha"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>{speedMultiplier}x</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoMode((a) => !a)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono font-bold transition cursor-pointer ${
              largeText ? 'text-xs' : 'text-[11px]'
            } ${
              autoMode
                ? highContrast
                  ? 'bg-emerald-300 text-black'
                  : 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/60 shadow-[0_0_10px_rgba(16,185,129,0.35)]'
                : 'text-zinc-200 hover:bg-white/10'
            }`}
            title="Combate Automático"
          >
            <Bot className="h-3.5 w-3.5" />
            <span>AUTO</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition cursor-pointer ${
              largeText ? 'text-xs' : 'text-[11px]'
            } ${
              isPaused
                ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50'
                : 'text-zinc-200 hover:bg-white/10'
            }`}
            title={isPaused ? 'Retomar Combate' : 'Pausar Combate'}
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isPaused ? 'Retomar' : 'Pausar'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center justify-center rounded-lg p-1.5 text-zinc-200 hover:bg-white/10 transition cursor-pointer"
            title={soundEnabled ? 'Silenciar Efeitos' : 'Ativar Som'}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 text-zinc-400" />}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition cursor-pointer ${
              largeText ? 'text-xs' : 'text-[11px]'
            } ${drawerOpen ? 'bg-white/20 text-white' : 'text-zinc-200 hover:bg-white/10'}`}
            title="Registro de Combate"
          >
            <ScrollText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Log</span>
          </button>

          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition cursor-pointer ${
              largeText ? 'text-xs' : 'text-[11px]'
            } ${
              largeText
                ? highContrast
                  ? 'bg-white text-black font-bold'
                  : 'bg-gold-antique/30 text-gold-bright border border-gold-bright/50'
                : 'text-zinc-200 hover:bg-white/10'
            }`}
            title="Alternar Fonte Grande"
          >
            <Type className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Texto</span>
          </button>

          <button
            type="button"
            onClick={() => setHighContrast((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-medium transition cursor-pointer ${
              largeText ? 'text-xs' : 'text-[11px]'
            } ${
              highContrast
                ? 'bg-white text-black font-bold'
                : 'text-zinc-200 hover:bg-white/10'
            }`}
            title="Alternar Alto Contraste"
          >
            <Contrast className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Contraste</span>
          </button>

          {onCancel && !battleOutcome && (
            <button
              type="button"
              onClick={onCancel}
              className={`inline-flex items-center gap-1 rounded-lg border border-red-500/50 bg-red-950/60 px-2 py-1 font-semibold text-red-200 hover:bg-red-900/80 transition cursor-pointer ${
                largeText ? 'text-xs' : 'text-[11px]'
              }`}
              title="Recuar do Combate"
            >
              <X className="h-3.5 w-3.5" />
              <span>Recuar</span>
            </button>
          )}
        </div>
      </div>

      {/* FAIXA 2: PALCO 16:9 LIMPO */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#0B0A0D]">
        {/* 2.5D Battlefield Stage (2 Camadas: Chão + Fundo Transparente) */}
        {isLayeredBackdrop && (
          <img
            src={resolvedFloor}
            alt="Chão da Arena Tática V5"
            style={{ transform: `translateY(${activeFloorTranslateY})` }}
            className={`absolute inset-0 h-full w-full object-cover object-bottom transition-all duration-300 ${
              highContrast ? 'opacity-25 contrast-125 grayscale' : 'opacity-95'
            }`}
          />
        )}
        <img
          src={resolvedBackdrop}
          alt="Cenário da Arena Tática V5"
          onError={() => {
            if (!backdropFallback) setBackdropFallback(true);
          }}
          style={
            isLayeredBackdrop || arenaCfg
              ? {
                  transform: `translateY(${activeBackdropTranslateY}) ${
                    !isLayeredBackdrop && arenaCfg && arenaCfg.backdropTranslateY !== 0
                      ? 'scale(1.28)'
                      : ''
                  }`,
                }
              : undefined
          }
          className={`absolute inset-0 h-full w-full object-cover ${
            isLayeredBackdrop ? 'object-bottom' : 'object-center'
          } transition-all duration-300 ${
            highContrast ? 'opacity-25 contrast-125 grayscale' : 'opacity-95'
          }`}
        />

        {/* Subtle Atmospheric Vignette */}
        <div
          className={`pointer-events-none absolute inset-0 ${
            highContrast
              ? 'bg-gradient-to-t from-black/70 via-transparent to-black/50'
              : 'bg-gradient-to-t from-[#08070B]/45 via-transparent to-black/35'
          }`}
        />

        {/* Compact Last Roll Showcase (Top-Left) */}
        {lastRoll && (
          <div
            className={`absolute left-3 top-3 z-30 max-w-[260px] rounded-xl border px-3 py-2 backdrop-blur-md shadow-lg ${
              highContrast ? 'border-white bg-black/95' : 'border-white/15 bg-black/70'
            }`}
          >
            <div
              className={`flex items-center justify-between gap-2 font-semibold ${
                largeText ? 'text-xs' : 'text-[11px]'
              } ${highContrast ? 'text-yellow-300' : 'text-gold-bright'}`}
            >
              <span className="truncate">
                {lastRoll.actorName.split(' ')[0]} · {lastRoll.skillName}
              </span>
              <span className="font-mono shrink-0">
                {lastRoll.attackRoll.totalSuccesses} suc.
                {lastRoll.targetDifficulty ? ` / Dif.${lastRoll.targetDifficulty}` : ''}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {lastRoll.attackRoll.dice.map((d, i) => (
                <span
                  key={i}
                  className={`inline-flex h-5 w-5 items-center justify-center rounded font-mono text-[10px] font-bold ${
                    d.isHunger
                      ? d.isSuccess
                        ? 'bg-red-700 text-white border border-red-400'
                        : 'bg-red-950 text-red-200 border border-red-700'
                      : d.isSuccess
                        ? 'bg-emerald-700 text-white border border-emerald-400'
                        : 'bg-zinc-800 text-zinc-300 border border-zinc-600'
                  }`}
                >
                  {d.value}
                </span>
              ))}
            </div>
            {lastRoll.rouseResult && (
              <p className={`mt-1 text-rose-300 ${largeText ? 'text-[11px]' : 'text-[10px]'}`}>
                Rouse (d10={lastRoll.rouseResult.die}):{' '}
                {lastRoll.rouseResult.passed ? 'Sangue estável' : '+1 Fome!'}
              </p>
            )}
          </div>
        )}

        {/* 2.5D PLAYER SPRITE (Front-Left, HUD Unscaled) */}
        <div
          style={{
            left: `${activePlayerSlot.leftPct}%`,
            bottom: `${activePlayerSlot.bottomPct}%`,
            zIndex: lungingAction?.actorId === playerUnit.id ? 29 : activePlayerSlot.zIndex,
            transform: `translate(-50%, 0) ${
              lungingAction?.actorId === playerUnit.id
                ? `translate(${lungingAction.dx}px, ${lungingAction.dy}px)`
                : ''
            }`,
          }}
          className="absolute flex flex-col items-center transition-transform duration-200 ease-out"
        >
          <OverheadUnitHud
            unit={playerUnit}
            isActing={activeUnitId === playerUnit.id}
            isTarget={false}
            highContrast={highContrast}
            largeText={largeText}
          />

          <div
            style={{
              marginTop: `${Math.round((activePlayerSlot.scale - 1) * 165)}px`,
              transform: `scale(${activePlayerSlot.scale})`,
              transformOrigin: 'bottom center',
            }}
            className={`relative flex items-center justify-center ${
              hitUnitIds.includes(playerUnit.id) ? 'animate-arena-hit' : ''
            }`}
          >
            {/* Active Turn Ground Ring */}
            {activeUnitId === playerUnit.id && playerUnit.alive && (
              <div
                className={`pointer-events-none absolute -bottom-2.5 h-8 w-36 rounded-[50%] border-2 animate-arena-ring ${
                  highContrast
                    ? 'border-yellow-300 bg-yellow-300/20 shadow-[0_0_24px_rgba(253,224,71,0.9)]'
                    : 'border-amber-300/90 bg-amber-400/15 shadow-[0_0_24px_rgba(251,191,36,0.75)]'
                }`}
              />
            )}

            {/* Ground Contact Shadow */}
            <div className="pointer-events-none absolute -bottom-1.5 h-5 w-28 sm:w-32 rounded-[50%] bg-black/80 blur-[3px]" />

            <Sprite25D
              src={playerUnit.spriteUrl}
              fallbackSrc={getClanSpriteUrl(playerUnit.clan)}
              alt={playerUnit.name}
              className={`relative z-10 h-36 sm:h-44 w-auto transition-all duration-200 ${
                arenaCfg?.playerFlipX ? '-scale-x-100' : ''
              } ${
                hitUnitIds.includes(playerUnit.id)
                  ? 'brightness-150 drop-shadow-[0_0_22px_rgba(239,68,68,0.95)]'
                  : activeUnitId === playerUnit.id
                    ? 'drop-shadow-[0_8px_16px_rgba(0,0,0,0.9)]'
                    : 'drop-shadow-[0_10px_14px_rgba(0,0,0,0.85)]'
              } ${!playerUnit.alive ? 'opacity-35 grayscale' : ''}`}
            />

            {/* Impact Flash Ring */}
            {hitUnitIds.includes(playerUnit.id) && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                <div className="h-24 w-24 rounded-full bg-red-500/35 blur-md animate-ping" />
              </div>
            )}
          </div>

          {/* Floating Combat Texts (Unscaled) */}
          {floatingTexts
            .filter((f) => f.unitId === playerUnit.id)
            .map((f, idx) => (
              <span
                key={f.id}
                style={{ top: `${Math.round((activePlayerSlot.scale - 1) * 100) - idx * 18}px` }}
                className={`pointer-events-none absolute left-1/2 z-30 whitespace-nowrap rounded-md px-2.5 py-0.5 font-mono font-extrabold tracking-wide shadow-[0_4px_12px_rgba(0,0,0,0.95)] animate-arena-float ${
                  largeText ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                } ${
                  highContrast
                    ? 'border-2 border-white bg-black text-yellow-300'
                    : f.tone === 'heal'
                      ? 'border border-emerald-400/70 bg-emerald-950/90 text-emerald-300'
                      : f.tone === 'aggravated'
                        ? 'border border-red-400/80 bg-red-950/95 text-red-300'
                        : f.tone === 'status'
                          ? 'border border-purple-400/70 bg-purple-950/90 text-purple-200'
                          : 'border border-amber-400/70 bg-black/90 text-amber-300'
                }`}
              >
                {f.text}
              </span>
            ))}
        </div>

        {/* 2.5D ENEMY SPRITES (Back-Right, Depth Scale on Sprite Only) */}
        {enemyUnits.map((enemy, idx) => {
          const slot = enemyUnits.length <= 1 ? activeEnemySingleSlot : getEnemySlot(idx, enemyUnits.length);
          const isTarget = selectedTargetId === enemy.id;
          const isObfuscated = enemy.statuses.some((s) => s.id === 'OBFUSCATED');
          const isLunging = lungingAction?.actorId === enemy.id;
          const isHit = hitUnitIds.includes(enemy.id);

          return (
            <button
              key={enemy.id}
              type="button"
              disabled={!enemy.alive || isObfuscated}
              onClick={() => setSelectedTargetId(enemy.id)}
              style={{
                left: `${slot.leftPct}%`,
                bottom: `${slot.bottomPct}%`,
                zIndex: isLunging ? 29 : slot.zIndex,
                transform: `translate(-50%, 0) ${
                  isLunging ? `translate(${lungingAction.dx}px, ${lungingAction.dy}px)` : ''
                }`,
              }}
              className={`group absolute flex flex-col items-center transition-transform duration-200 ease-out focus:outline-none ${
                !enemy.alive ? 'opacity-35 grayscale' : 'cursor-pointer'
              }`}
            >
              <OverheadUnitHud
                unit={enemy}
                isActing={activeUnitId === enemy.id}
                isTarget={isTarget}
                highContrast={highContrast}
                largeText={largeText}
              />

              <div
                style={{
                  marginTop: `${Math.round((slot.scale - 1) * 165)}px`,
                  transform: `scale(${slot.scale})`,
                  transformOrigin: 'bottom center',
                }}
                className={`relative flex items-center justify-center ${isHit ? 'animate-arena-hit' : ''}`}
              >
                {/* Active Turn Ground Ring */}
                {activeUnitId === enemy.id && enemy.alive && (
                  <div
                    className={`pointer-events-none absolute -bottom-2.5 h-7 w-32 rounded-[50%] border-2 animate-arena-ring ${
                      highContrast
                        ? 'border-yellow-300 bg-yellow-300/20 shadow-[0_0_22px_rgba(253,224,71,0.9)]'
                        : 'border-rose-400/90 bg-rose-500/20 shadow-[0_0_22px_rgba(244,63,94,0.8)]'
                    }`}
                  />
                )}

                {/* Ground Contact Shadow */}
                <div className="pointer-events-none absolute -bottom-1.5 h-4 w-24 sm:w-28 rounded-[50%] bg-black/80 blur-[3px]" />

                <Sprite25D
                  src={enemy.spriteUrl}
                  fallbackSrc={getClanSpriteUrl(enemy.clan)}
                  alt={enemy.name}
                  className={`relative z-10 h-36 sm:h-44 w-auto transition-all duration-200 ${
                    arenaCfg?.enemyFlipX ? '-scale-x-100' : ''
                  } ${
                arenaCfg?.playerFlipX ? '-scale-x-100' : ''
              } ${
                    isHit
                      ? 'brightness-150 drop-shadow-[0_0_24px_rgba(255,255,255,0.9)]'
                      : isTarget
                        ? 'drop-shadow-[0_0_16px_rgba(248,113,113,0.75)]'
                        : 'drop-shadow-[0_8px_12px_rgba(0,0,0,0.85)]'
                  } ${isObfuscated ? 'opacity-65 drop-shadow-[0_0_12px_rgba(129,140,248,0.65)]' : ''}`}
                />

                {/* Impact Burst */}
                {isHit && (
                  <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                    <div className="h-20 w-20 rounded-full bg-amber-400/45 blur-md animate-ping" />
                  </div>
                )}
              </div>

              {/* Floating Combat Texts (Unscaled) */}
              {floatingTexts
                .filter((f) => f.unitId === enemy.id)
                .map((f, fIdx) => (
                  <span
                    key={f.id}
                    style={{ top: `${Math.round((slot.scale - 1) * 100) - fIdx * 18}px` }}
                    className={`pointer-events-none absolute left-1/2 z-30 whitespace-nowrap rounded-md px-2.5 py-0.5 font-mono font-extrabold tracking-wide shadow-[0_4px_12px_rgba(0,0,0,0.95)] animate-arena-float ${
                      largeText ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                    } ${
                      highContrast
                        ? 'border-2 border-white bg-black text-yellow-300'
                        : f.tone === 'aggravated'
                          ? 'border border-red-400/80 bg-red-950/95 text-red-300'
                          : f.tone === 'crit'
                            ? 'border border-amber-300/90 bg-amber-950/95 text-amber-200'
                            : f.tone === 'miss'
                              ? 'border border-zinc-500/80 bg-zinc-900/95 text-zinc-300'
                              : f.tone === 'status'
                                ? 'border border-fuchsia-400/80 bg-fuchsia-950/90 text-fuchsia-200'
                                : 'border border-orange-400/80 bg-black/90 text-orange-200'
                    }`}
                  >
                    {f.text}
                  </span>
                ))}
            </button>
          );
        })}

        {/* Log Drawer (Floating Top-Right inside Stage when Open) */}
        {drawerOpen && (
          <div
            className={`absolute right-3 top-3 z-40 max-h-[270px] w-[300px] overflow-y-auto rounded-xl border p-3 shadow-2xl backdrop-blur-md ${
              highContrast
                ? 'border-white bg-black text-white'
                : 'border-white/20 bg-black/90 text-[#F5F2EB]'
            } ${largeText ? 'text-sm' : 'text-xs'}`}
          >
            <div className="mb-2 flex items-center justify-between font-serif font-bold text-gold-bright">
              <span>Registro Tático V5</span>
              <button type="button" onClick={() => setDrawerOpen(false)} className="cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {combatLogs.map((entry) => (
                <div key={entry.id} className="border-b border-white/10 pb-1">
                  <span className="font-semibold text-amber-200">{entry.actorName}: </span>
                  <span className={highContrast ? 'text-white' : 'text-zinc-300'}>{entry.summary}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Victory / Defeat Overlay */}
        {battleOutcome && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-xl border border-gold-antique/50 bg-[#141117] p-6 text-center shadow-2xl space-y-4">
              {battleOutcome === 'VICTORY' ? (
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              ) : (
                <Skull className="mx-auto h-12 w-12 text-red-400" />
              )}

              <h3 className="font-decorative text-2xl font-bold text-gold-bright">
                {battleOutcome === 'VICTORY' ? 'Vitória na Arena!' : 'Derrotado em Combate'}
              </h3>

              <p className="font-lore text-sm text-parchment-warm">
                {battleOutcome === 'VICTORY'
                  ? 'Você superou os rivais. Sua Vitalidade, Força de Vontade e Fome reais serão atualizadas no servidor.'
                  : 'Seus ferimentos foram graves e você recuou para as sombras. O estado da sua ficha será salvo.'}
              </p>

              <div className="rounded-lg border border-white/10 bg-black/50 p-3 text-xs font-mono space-y-1">
                <div>Vitalidade: {playerUnit.superficialDamage} Sup · {playerUnit.aggravatedDamage} Agrav / {playerUnit.maxHealth}</div>
                <div>Força de Vontade gasta: {playerUnit.willpowerDamage}/{playerUnit.maxWillpower}</div>
                <div>Fome atual: {playerUnit.hunger}/5</div>
              </div>

              <Button
                variant="gold"
                size="lg"
                className="w-full"
                disabled={isSavingResult}
                onClick={handleConfirmFinish}
              >
                {isSavingResult ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Salvando no Servidor...</span>
                  </>
                ) : (
                  <span>Confirmar & Concluir Combate</span>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* FAIXA 3: DOCK TÁTICO INFERIOR (ABAIXO DO PALCO 16:9) */}
      <div
        className={`flex flex-col gap-3 border-t px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3 ${
          highContrast
            ? 'border-t-2 border-white bg-black text-white'
            : 'border-white/10 bg-[#110F15] text-[#F5F2EB]'
        }`}
      >
        {/* Esquerda: Card do Jogador (Retrato, Clã, Gotas de Fome, FdV, Reroll FdV, Remendar) */}
        <div
          className={`flex items-center gap-3 rounded-xl border p-2 sm:p-2.5 ${
            highContrast
              ? 'border-2 border-white bg-black'
              : isPlayerTurn
                ? 'border-gold-bright/70 bg-black/60 shadow-[0_0_20px_rgba(251,191,36,0.18)]'
                : 'border-white/15 bg-black/45'
          }`}
        >
          {/* Portrait */}
          <div
            className={`relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-zinc-950 ${
              isPlayerTurn
                ? highContrast
                  ? 'border-yellow-300'
                  : 'border-gold-bright'
                : 'border-white/20'
            }`}
          >
            <img
              src={playerAvatar}
              alt={playerUnit.name}
              className="h-full w-full object-cover object-top"
            />
            {isPlayerTurn && (
              <span className="absolute inset-x-0 bottom-0 bg-amber-500/90 text-center font-mono text-[9px] font-extrabold uppercase text-black">
                SUA VEZ
              </span>
            )}
          </div>

          {/* Vitals & FdV */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span
                className={`font-serif font-bold leading-none ${
                  largeText ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                } ${highContrast ? 'text-white' : 'text-[#F5F2EB]'}`}
              >
                {playerUnit.name.split(' ')[0]}
              </span>
              <span
                className={`rounded bg-white/10 px-1.5 py-0.5 font-mono leading-none ${
                  largeText ? 'text-[11px]' : 'text-[10px]'
                } text-zinc-300`}
              >
                {playerUnit.clan}
              </span>
            </div>

            {/* Fome em Gotas Vermelhas + Força de Vontade */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1" title={`Fome: ${playerUnit.hunger}/5`}>
                <span className={`font-mono font-semibold text-red-300 ${largeText ? 'text-xs' : 'text-[10px]'}`}>
                  Fome
                </span>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => {
                    const filled = i < playerUnit.hunger;
                    return (
                      <Droplet
                        key={i}
                        className={`h-3.5 w-3.5 transition ${
                          filled
                            ? 'fill-red-500 text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.85)]'
                            : 'text-zinc-600'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-1" title={`Força de Vontade: ${willpowerCurrent}/${playerUnit.maxWillpower}`}>
                <span className={`font-mono font-semibold text-sky-300 ${largeText ? 'text-xs' : 'text-[10px]'}`}>
                  FdV
                </span>
                <span className={`font-mono font-bold text-white ${largeText ? 'text-xs' : 'text-[11px]'}`}>
                  {willpowerCurrent}/{playerUnit.maxWillpower}
                </span>
              </div>
            </div>

            {/* Compact Tactical Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!isPlayerTurn || willpowerCurrent <= 0}
                onClick={() => setWillpowerRerollArmed((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-semibold transition disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed ${
                  largeText ? 'text-xs' : 'text-[10px]'
                } ${
                  willpowerRerollArmed
                    ? highContrast
                      ? 'border-white bg-sky-300 text-black'
                      : 'border-sky-400 bg-sky-500/30 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.45)]'
                    : highContrast
                      ? 'border-white/70 bg-black text-white hover:bg-zinc-900'
                      : 'border-white/20 bg-white/5 text-zinc-200 hover:bg-white/15'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>Reroll FdV</span>
              </button>

              <button
                type="button"
                disabled={!isPlayerTurn || willpowerCurrent <= 0 || playerUnit.superficialDamage <= 0}
                onClick={handleMendWillpower}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-semibold transition disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed ${
                  largeText ? 'text-xs' : 'text-[10px]'
                } ${
                  highContrast
                    ? 'border-white/70 bg-black text-white hover:bg-zinc-900'
                    : 'border-white/20 bg-white/5 text-zinc-200 hover:bg-white/15'
                }`}
              >
                <HeartPulse className="h-3 w-3 text-emerald-400" />
                <span>Remendar</span>
              </button>
            </div>
          </div>
        </div>

        {/* Direita: Cards de Habilidade (Compactos e Alinhados) */}
        <div className="flex flex-wrap items-center justify-start gap-2 sm:justify-end">
          {playerUnit.skillsDeck.map((skill) => {
            const cd = playerUnit.cooldowns[skill.id] ?? 0;
            const style = getSkillStyle(skill);
            const Icon = style.Icon;
            const pool = getSkillDicePool(playerUnit, skill);
            const gearCheck = canUseSkillWithGear(playerUnit, skill);
            const isSelected = selectedSkill?.id === skill.id;
            const isBasicSlot = skill.id === BASIC_ATTACK_SKILL.id;
            const canUse = isPlayerTurn && cd === 0 && gearCheck.allowed;

            return (
              <button
                key={skill.id}
                type="button"
                disabled={!canUse}
                title={gearCheck.allowed ? skill.description : `Bloqueada: ${gearCheck.reason}`}
                onClick={() => {
                  setSelectedSkillId(skill.id);
                  if (
                    skill.targetType === 'SELF' ||
                    skill.targetType === 'ALL_ALLIES' ||
                    skill.targetType === 'ALL_ENEMIES'
                  ) {
                    executeSkill(playerUnit.id, skill, null, willpowerRerollArmed);
                  } else if (selectedTargetId) {
                    executeSkill(playerUnit.id, skill, selectedTargetId, willpowerRerollArmed);
                  }
                }}
                className={`relative flex h-[84px] w-[78px] sm:h-[92px] sm:w-[90px] flex-col justify-between overflow-hidden rounded-xl border-2 bg-gradient-to-b p-1.5 sm:p-2 text-left transition-all duration-150 ${
                  highContrast
                    ? 'border-white bg-black text-white'
                    : `${style.bg} ${canUse ? `${style.border} ${style.glow}` : 'border-white/15'}`
                } ${
                  isSelected && canUse ? 'ring-2 ring-gold-bright -translate-y-0.5' : ''
                } ${
                  canUse
                    ? 'cursor-pointer hover:-translate-y-1 active:translate-y-0'
                    : 'cursor-not-allowed opacity-75'
                }`}
              >
                {/* Top Row: Dice Pool + Rouse Drop */}
                <div className="flex w-full items-center justify-between gap-1">
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono font-extrabold leading-none ${
                      largeText ? 'text-xs' : 'text-[10px]'
                    } ${
                      highContrast
                        ? 'bg-white text-black'
                        : 'bg-black/75 text-gold-bright border border-gold-antique/35'
                    }`}
                  >
                    {pool}d10
                  </span>

                  {skill.rouseCost > 0 ? (
                    <span
                      title="Requer Rouse Check"
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-red-950/90 border border-red-400/70"
                    >
                      <Droplet className="h-2.5 w-2.5 fill-red-500 text-red-400" />
                    </span>
                  ) : !gearCheck.allowed ? (
                    <Lock className="h-3.5 w-3.5 text-red-400" />
                  ) : null}
                </div>

                {/* Center Icon */}
                <div className="flex items-center justify-center py-0.5">
                  <Icon className={`h-5 w-5 sm:h-6 sm:w-6 drop-shadow ${style.iconColor}`} />
                </div>

                {/* Bottom Skill Name */}
                <div className="w-full">
                  <p
                    className={`line-clamp-2 font-serif font-bold leading-tight text-center ${
                      largeText ? 'text-[11px]' : 'text-[10px]'
                    } ${highContrast ? 'text-white' : 'text-[#F5F2EB]'}`}
                  >
                    {skill.name}
                  </p>
                  {isBasicSlot && (
                    <p className="mt-0.5 text-center font-mono text-[8px] uppercase text-zinc-300">
                      Básica
                    </p>
                  )}
                </div>

                {/* Cooldown Dark Overlay with Large Center Number */}
                {cd > 0 && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-[1px]">
                    <span
                      className={`font-mono font-black leading-none text-white drop-shadow-[0_2px_6px_rgba(0,0,0,1)] ${
                        largeText ? 'text-2xl sm:text-3xl' : 'text-2xl'
                      }`}
                    >
                      {cd}
                    </span>
                    <span className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-zinc-300">
                      Turnos
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
