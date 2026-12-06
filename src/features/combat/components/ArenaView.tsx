import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  Contrast,
  Crown,
  Droplets,
  EyeOff,
  FastForward,
  Flame,
  HeartPulse,
  Loader2,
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
  getClanSpriteUrl,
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

interface ArenaViewProps {
  session: CombatStartResponse;
  onFinishCombat: (payload: CombatFinishRequest) => Promise<void> | void;
  onCancel?: () => void;
  isSavingResult?: boolean;
}

const ENEMY_SLOTS = [
  { leftPct: 68, bottomPct: 26, scale: 1.0, zIndex: 18, delaySec: 0.3 },
  { leftPct: 83, bottomPct: 16, scale: 1.05, zIndex: 22, delaySec: 0.8 },
  { leftPct: 81, bottomPct: 37, scale: 0.92, zIndex: 14, delaySec: 1.2 },
];

const PLAYER_SLOT = { leftPct: 24, bottomPct: 22, scale: 1.05, zIndex: 20, delaySec: 0 };

function getSkillStyle(skill: CombatSkillDef) {
  switch (skill.disciplineSlug) {
    case 'Potência':
      return {
        bg: 'from-[#4A1115] via-[#2B0C0F] to-[#140A0C]',
        border: 'border-[#DC2626]/75',
        iconColor: 'text-[#FCA5A5]',
        Icon: Flame,
      };
    case 'Rapidez':
      return {
        bg: 'from-[#423012] via-[#261B0B] to-[#14100A]',
        border: 'border-[#D4A359]/75',
        iconColor: 'text-[#FDE68A]',
        Icon: Zap,
      };
    case 'Presença':
      return {
        bg: 'from-[#3B1835] via-[#220F21] to-[#120A13]',
        border: 'border-[#C084FC]/65',
        iconColor: 'text-[#E9D5FF]',
        Icon: Sparkles,
      };
    case 'Fortitude':
      return {
        bg: 'from-[#222B36] via-[#151A22] to-[#0D1015]',
        border: 'border-[#94A3B8]/70',
        iconColor: 'text-[#E2E8F0]',
        Icon: Shield,
      };
    case 'Ofuscação':
      return {
        bg: 'from-[#1D1B38] via-[#131224] to-[#0B0B14]',
        border: 'border-[#818CF8]/65',
        iconColor: 'text-[#C7D2FE]',
        Icon: EyeOff,
      };
    case 'Dominação':
      return {
        bg: 'from-[#321942] via-[#1E0F28] to-[#110817]',
        border: 'border-[#A855F7]/70',
        iconColor: 'text-[#E9D5FF]',
        Icon: Crown,
      };
    case 'Feitiçaria de Sangue':
      return {
        bg: 'from-[#4C1022] via-[#2A0A14] to-[#14060A]',
        border: 'border-[#FB7185]/70',
        iconColor: 'text-[#FECDD3]',
        Icon: Droplets,
      };
    default:
      return {
        bg: 'from-[#29262B] via-[#1B191E] to-[#111014]',
        border: 'border-white/25',
        iconColor: 'text-[#ECEAE4]',
        Icon: skill.iconKey === 'brain' ? Brain : Swords,
      };
  }
}

function StatusMiniIcon({ id, turns }: { id: CombatStatusEffect; turns: number }) {
  const styles: Record<CombatStatusEffect, { bg: string; label: string; Icon: typeof Shield }> = {
    FORTIFIED: { bg: 'bg-[#1E293B] border-[#94A3B8]', label: 'Blindado', Icon: Shield },
    HASTE: { bg: 'bg-[#422006] border-[#D4A359]', label: 'Acelerado', Icon: Zap },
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
      className={`relative inline-flex h-5 w-5 items-center justify-center rounded border ${cfg.bg}`}
    >
      <Icon className="h-3 w-3 text-white" />
      <span className="absolute -bottom-1 -right-1 rounded bg-black/95 px-[2px] font-mono text-[8px] leading-none text-white tabular-nums">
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
  const totalDmg = Math.min(unit.maxHealth, unit.aggravatedDamage + unit.superficialDamage);
  const currentHp = Math.max(0, unit.maxHealth - totalDmg);
  const hpPct = Math.round((currentHp / Math.max(1, unit.maxHealth)) * 100);

  return (
    <div
      className={`pointer-events-none flex flex-col items-center ${
        largeText ? 'w-[144px] sm:w-[162px]' : 'w-[122px] sm:w-[138px]'
      }`}
    >
      {unit.statuses.length > 0 && (
        <div className="mb-1 flex items-center justify-center gap-1">
          {unit.statuses.map((st) => (
            <StatusMiniIcon key={st.id} id={st.id} turns={st.turns} />
          ))}
        </div>
      )}

      <div
        className={`mb-0.5 flex w-full items-center justify-between px-1 leading-none ${
          largeText ? 'text-xs' : 'text-[10px]'
        }`}
      >
        <span
          className={`truncate font-semibold drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${
            highContrast ? 'text-white' : 'text-[#ECEAE4]'
          }`}
        >
          {unit.name.split(',')[0].split(' ')[0]}
        </span>
        <span
          className={`font-mono font-semibold tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${
            isActing
              ? 'text-[#FDE68A]'
              : isTarget
                ? 'text-[#F87171]'
                : highContrast
                  ? 'text-white/90'
                  : 'text-[#9A9790]'
          }`}
        >
          {isActing ? 'TURNO' : isTarget ? 'ALVO' : `${currentHp}/${unit.maxHealth}`}
        </span>
      </div>

      <div
        className={`relative h-[10px] w-full overflow-hidden rounded border p-[1px] shadow-md ${
          highContrast ? 'border-white bg-black' : 'border-black/80 bg-black/85'
        }`}
      >
        <div
          className={`h-full rounded-[1px] transition-all duration-300 ${
            isAlly
              ? highContrast
                ? 'bg-emerald-400'
                : 'bg-[#22C55E]'
              : highContrast
                ? 'bg-amber-400'
                : 'bg-[#EA580C]'
          }`}
          style={{ width: `${hpPct}%` }}
        />
      </div>

      {/* ATB Bar */}
      <div className="mt-0.5 h-[3px] w-full overflow-hidden rounded-full bg-black/80">
        <div
          className={`h-full transition-all duration-150 ${
            isAlly ? 'bg-amber-300' : 'bg-rose-400'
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
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2>(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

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

  const addFloatingText = useCallback(
    (unitId: string, text: string, tone: FloatingText['tone']) => {
      const id = nextIdRef.current++;
      setFloatingTexts((prev) => [...prev.slice(-6), { id, unitId, text, tone }]);
      setTimeout(() => {
        setFloatingTexts((prev) => prev.filter((f) => f.id !== id));
      }, 1300);
    },
    [],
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

  // ATB Tick Loop
  useEffect(() => {
    if (isPaused || activeUnitId || battleOutcome) return;

    const timer = window.setInterval(() => {
      setUnits((prev) => {
        const clone = prev.map((u) => ({ ...u }));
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
          // Decrement cooldowns & status durations on turn start
          for (const key of Object.keys(readyUnit.cooldowns)) {
            if (readyUnit.cooldowns[key] > 0) readyUnit.cooldowns[key] -= 1;
          }
          const wasStunned = readyUnit.statuses.some((s) => s.id === 'STUNNED');
          readyUnit.statuses = readyUnit.statuses
            .map((s) => ({ ...s, turns: s.turns - 1 }))
            .filter((s) => s.turns > 0);

          if (wasStunned) {
            readyUnit.atb = 0;
            addFloatingText(readyUnit.id, 'ATORDOADO!', 'status');
            appendLog(readyUnit.name, 'Atordoado', 'Perdeu o turno ao completar 100% ATB.', 'normal');
            return clone;
          }

          setActiveUnitId(readyUnit.id);
          if (readyUnit.faction === 'player') {
            const firstReadySkill =
              readyUnit.skillsDeck.find((s) => (readyUnit.cooldowns[s.id] ?? 0) === 0) ??
              readyUnit.skillsDeck[0];
            setSelectedSkillId(firstReadySkill?.id ?? null);
            const validEnemy = clone.find(
              (e) =>
                e.faction === 'enemy' &&
                e.alive &&
                !e.statuses.some((st) => st.id === 'OBFUSCATED'),
            );
            setSelectedTargetId(validEnemy?.id ?? clone.find((e) => e.faction === 'enemy' && e.alive)?.id ?? null);
          }
        }

        return clone;
      });
    }, 65);

    return () => window.clearInterval(timer);
  }, [isPaused, activeUnitId, battleOutcome, speedMultiplier, addFloatingText, appendLog]);

  const executeSkill = useCallback(
    (actorId: string, skill: CombatSkillDef, targetId: string | null, useWpReroll = false) => {
      soundFx.playDiceRoll();

      setUnits((prev) => {
        const clone: CombatUnit[] = prev.map((u) => ({
          ...u,
          cooldowns: { ...u.cooldowns },
          statuses: u.statuses.map((s) => ({ ...s })),
        }));

        const actor = clone.find((u) => u.id === actorId);
        if (!actor || !actor.alive) return prev;

        // Remove OBFUSCATED if actor attacks
        if (skill.targetType === 'SINGLE_ENEMY' || skill.targetType === 'ALL_ENEMIES') {
          actor.statuses = actor.statuses.filter((s) => s.id !== 'OBFUSCATED');
        }

        // Willpower reroll cost
        if (useWpReroll && actor.willpowerDamage < actor.maxWillpower) {
          actor.willpowerDamage += 1;
        }

        // Rouse check
        let rouseResult: RouseCheckResult | undefined;
        if (skill.rouseCost > 0) {
          rouseResult = performRouseCheck(actor);
          if (rouseResult.hungerIncreased) {
            addFloatingText(actor.id, '+1 FOME', 'status');
          }
        }

        // Cooldown
        if (skill.cooldownTurns > 0) {
          actor.cooldowns[skill.id] = skill.cooldownTurns;
        }

        let targets: CombatUnit[] = [];
        if (skill.targetType === 'SELF' || skill.targetType === 'ALL_ALLIES') {
          targets = [actor];
        } else if (skill.targetType === 'ALL_ENEMIES') {
          targets = clone.filter((u) => u.faction !== actor.faction && u.alive);
        } else {
          const single = clone.find((u) => u.id === targetId && u.alive);
          if (single) targets = [single];
        }

        const targetDifficulty =
          targets.length > 0 && skill.targetType !== 'SELF' && skill.targetType !== 'ALL_ALLIES'
            ? Math.max(1, targets[0].level)
            : 1;

        const pool = getSkillDicePool(actor, skill);
        const attackRoll = rollV5DicePool(pool, actor.hunger, targetDifficulty, useWpReroll);
        let damageLabel = 'Efeito Tático';

        if (skill.targetType === 'SELF' || skill.targetType === 'ALL_ALLIES') {
          soundFx.playDiscipline();
          if (skill.atbShift > 0) {
            actor.atb = Math.min(95, actor.atb + skill.atbShift);
            addFloatingText(actor.id, `+${skill.atbShift}% ATB`, 'status');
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
            addFloatingText(actor.id, getStatusLabel(skill.statusEffect), 'status');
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
                    : attackRoll.isMessyCritical
                      ? 'crit'
                      : 'superficial';
                addFloatingText(
                  tgt.id,
                  `-${dmgRes.applied} ${skill.damageType === 'AGGRAVATED' ? 'AGRAV' : skill.damageType === 'WILLPOWER' ? 'FdV' : 'HP'}`,
                  tone,
                );
                damageLabel = `${dmgRes.applied} dano`;
              }

              if (skill.atbShift < 0) {
                tgt.atb = Math.max(0, tgt.atb + skill.atbShift);
              }
              if (skill.atbShift > 0) {
                actor.atb = Math.min(95, actor.atb + skill.atbShift);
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
                addFloatingText(tgt.id, getStatusLabel(skill.statusEffect), 'status');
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
              addFloatingText(tgt.id, 'ERROU', 'miss');
              damageLabel = 'Errou';
              appendLog(
                actor.name,
                skill.name,
                `Errou ${tgt.name} (${attackRoll.totalSuccesses} suc. / Dif.${difficulty}).`,
                attackRoll.isBestialFailure ? 'bestial' : 'normal',
              );
            }
          }
        }

        if (skill.targetType !== 'SELF' && skill.targetType !== 'ALL_ALLIES') {
          actor.atb = skill.atbShift > 0 ? Math.min(50, skill.atbShift) : 0;
        } else {
          actor.atb = skill.atbShift > 0 ? Math.min(60, skill.atbShift) : 0;
        }

        setLastRoll({
          id: nextIdRef.current++,
          actorName: actor.name,
          targetName: targets.map((t) => t.name.split(',')[0]).join(', ') || actor.name,
          skillName: skill.name,
          discipline: skill.disciplineSlug || 'Básica',
          attackRoll,
          targetDifficulty:
            skill.targetType === 'SELF' || skill.targetType === 'ALL_ALLIES'
              ? undefined
              : targetDifficulty,
          rouseResult,
          damageLabel,
        });

        return clone;
      });

      setTurnCounter((t) => t + 1);
      setActiveUnitId(null);
      setWillpowerRerollArmed(false);
    },
    [addFloatingText, appendLog],
  );

  // Enemy AI turn
  useEffect(() => {
    if (!activeUnit || activeUnit.faction !== 'enemy' || battleOutcome) return;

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
    }, 750 / speedMultiplier);

    return () => window.clearTimeout(aiTimer);
  }, [activeUnit, battleOutcome, executeSkill, playerUnit.id, speedMultiplier]);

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

  const resolvedBackdrop = backdropFallback
    ? ARENA_BACKDROP_URL
    : resolveMediaUrl(session.backdropUrl) || ARENA_BACKDROP_URL;

  const isPlayerTurn = activeUnit?.faction === 'player' && !battleOutcome;

  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-xl border shadow-2xl ${
        highContrast
          ? 'border-white bg-black text-white'
          : 'border-gold-antique/30 bg-[#0B0A0D] text-[#ECEAE4]'
      }`}
    >
      {/* Top Arena Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 ${
          highContrast ? 'border-white bg-black' : 'border-white/10 bg-[#121015]'
        }`}
      >
        <div className="flex items-center gap-3">
          <Swords className="h-4 w-4 text-gold-bright" />
          <span className={`font-serif font-bold uppercase tracking-[0.18em] ${largeText ? 'text-sm' : 'text-xs'}`}>
            Arena Tática V5 · Turno {turnCounter}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium transition ${
              largeText
                ? 'border-gold-bright bg-gold-antique/20 text-gold-bright'
                : 'border-white/15 text-parchment-muted hover:text-white'
            }`}
            title="Alternar Fonte Grande"
          >
            <Type className="h-3.5 w-3.5" />
            <span>{largeText ? 'Texto Grande' : 'Texto'}</span>
          </button>

          <button
            type="button"
            onClick={() => setHighContrast((v) => !v)}
            className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium transition ${
              highContrast
                ? 'border-white bg-white text-black font-bold'
                : 'border-white/15 text-parchment-muted hover:text-white'
            }`}
            title="Alternar Alto Contraste"
          >
            <Contrast className="h-3.5 w-3.5" />
            <span>Contraste</span>
          </button>

          <button
            type="button"
            onClick={() => setSpeedMultiplier((s) => (s === 1 ? 2 : 1))}
            className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] text-parchment-muted hover:text-white"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>{speedMultiplier}x</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] text-parchment-muted hover:text-white"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] text-parchment-muted hover:text-white"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-[11px] text-parchment-muted hover:text-white"
          >
            <ScrollText className="h-3.5 w-3.5" />
            <span>Log</span>
          </button>

          {onCancel && !battleOutcome && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1 rounded border border-red-500/40 px-2 py-1 text-[11px] text-red-300 hover:bg-red-950/50"
            >
              <X className="h-3.5 w-3.5" />
              <span>Recuar</span>
            </button>
          )}
        </div>
      </div>

      {/* 2.5D Battlefield Stage */}
      <div className="relative h-[320px] sm:h-[380px] w-full overflow-hidden bg-[#0D0B10]">
        <img
          src={resolvedBackdrop}
          alt="Arena Gótica"
          onError={() => {
            if (!backdropFallback) setBackdropFallback(true);
          }}
          className={`h-full w-full object-cover object-center ${
            highContrast ? 'opacity-35 contrast-125' : 'opacity-70'
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A0D] via-transparent to-black/55" />

        {/* Player Sprite */}
        <div
          style={{
            left: `${PLAYER_SLOT.leftPct}%`,
            bottom: `${PLAYER_SLOT.bottomPct}%`,
            zIndex: PLAYER_SLOT.zIndex,
            transform: `translateX(-50%) scale(${PLAYER_SLOT.scale})`,
          }}
          className="absolute flex flex-col items-center"
        >
          <OverheadUnitHud
            unit={playerUnit}
            isActing={activeUnitId === playerUnit.id}
            isTarget={false}
            highContrast={highContrast}
            largeText={largeText}
          />
          <div className="relative mt-1 flex items-center justify-center">
            <Sprite25D
              src={playerUnit.spriteUrl}
              fallbackSrc={getClanSpriteUrl(playerUnit.clan)}
              alt={playerUnit.name}
              className={`h-36 sm:h-44 w-auto transition-transform duration-300 ${
                activeUnitId === playerUnit.id ? 'drop-shadow-[0_0_16px_rgba(251,191,36,0.55)] scale-105' : ''
              } ${!playerUnit.alive ? 'opacity-35 grayscale' : ''}`}
            />
            {floatingTexts
              .filter((f) => f.unitId === playerUnit.id)
              .map((f) => (
                <span
                  key={f.id}
                  className="pointer-events-none absolute -top-2 animate-bounce rounded bg-black/85 px-2 py-0.5 font-mono text-xs font-bold text-amber-300 shadow"
                >
                  {f.text}
                </span>
              ))}
          </div>
        </div>

        {/* Enemy Sprites */}
        {enemyUnits.map((enemy, idx) => {
          const slot = ENEMY_SLOTS[idx % ENEMY_SLOTS.length];
          const isTarget = selectedTargetId === enemy.id;
          const isObfuscated = enemy.statuses.some((s) => s.id === 'OBFUSCATED');
          return (
            <button
              key={enemy.id}
              type="button"
              disabled={!enemy.alive || isObfuscated}
              onClick={() => setSelectedTargetId(enemy.id)}
              style={{
                left: `${slot.leftPct}%`,
                bottom: `${slot.bottomPct}%`,
                zIndex: slot.zIndex,
                transform: `translateX(-50%) scale(${slot.scale})`,
              }}
              className={`group absolute flex flex-col items-center focus:outline-none ${
                !enemy.alive ? 'opacity-30 grayscale' : 'cursor-pointer'
              }`}
            >
              <OverheadUnitHud
                unit={enemy}
                isActing={activeUnitId === enemy.id}
                isTarget={isTarget}
                highContrast={highContrast}
                largeText={largeText}
              />
              <div className="relative mt-1 flex items-center justify-center">
                <Sprite25D
                  src={enemy.spriteUrl}
                  fallbackSrc={getClanSpriteUrl(enemy.clan)}
                  alt={enemy.name}
                  className={`h-36 sm:h-44 w-auto scale-x-[-1] transition-transform duration-300 ${
                    isTarget ? 'drop-shadow-[0_0_14px_rgba(248,113,113,0.7)]' : ''
                  } ${isObfuscated ? 'opacity-45' : ''}`}
                />
                {floatingTexts
                  .filter((f) => f.unitId === enemy.id)
                  .map((f) => (
                    <span
                      key={f.id}
                      className={`pointer-events-none absolute -top-2 animate-bounce rounded bg-black/85 px-2 py-0.5 font-mono text-xs font-bold shadow ${
                        f.tone === 'aggravated'
                          ? 'text-red-400'
                          : f.tone === 'crit'
                            ? 'text-amber-300'
                            : 'text-slate-100'
                      }`}
                    >
                      {f.text}
                    </span>
                  ))}
              </div>
            </button>
          );
        })}

        {/* Last Roll Overlay */}
        {lastRoll && (
          <div
            className={`absolute left-3 top-3 z-30 max-w-[270px] rounded-lg border px-3 py-2 backdrop-blur-md ${
              highContrast ? 'border-white bg-black' : 'border-white/15 bg-black/75'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-gold-bright">
              <span className="truncate">{lastRoll.actorName} · {lastRoll.skillName}</span>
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
                        : 'bg-red-950 text-red-300 border border-red-800'
                      : d.isSuccess
                        ? 'bg-emerald-800 text-white border border-emerald-400'
                        : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                  }`}
                >
                  {d.value}
                </span>
              ))}
            </div>
            {lastRoll.rouseResult && (
              <p className="mt-1 text-[10px] text-rose-300">
                Rouse Check (d10={lastRoll.rouseResult.die}):{' '}
                {lastRoll.rouseResult.passed ? 'Sangue estável' : '+1 Fome!'}
              </p>
            )}
          </div>
        )}

        {/* Log Drawer */}
        {drawerOpen && (
          <div className="absolute right-3 top-3 z-30 max-h-[260px] w-[290px] overflow-y-auto rounded-lg border border-white/20 bg-black/90 p-3 text-xs">
            <div className="mb-2 flex items-center justify-between font-serif font-bold text-gold-bright">
              <span>Registro Tático V5</span>
              <button type="button" onClick={() => setDrawerOpen(false)}>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-1.5">
              {combatLogs.map((entry) => (
                <div key={entry.id} className="border-b border-white/10 pb-1">
                  <span className="font-semibold text-amber-200">{entry.actorName}: </span>
                  <span className="text-parchment-muted">{entry.summary}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Player Vitals + Skills Action Bar */}
      <div
        className={`border-t p-4 space-y-3 ${
          highContrast ? 'border-white bg-black' : 'border-white/10 bg-[#121015]'
        }`}
      >
        {/* Player Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <p className={`font-serif font-bold ${largeText ? 'text-base' : 'text-sm'}`}>
                {playerUnit.name}
              </p>
              <p className="text-xs text-parchment-muted">
                HP: <span className="font-mono font-bold text-emerald-400">{Math.max(0, playerUnit.maxHealth - playerUnit.superficialDamage - playerUnit.aggravatedDamage)}/{playerUnit.maxHealth}</span> ·
                Fome: <span className="font-mono font-bold text-red-400">{playerUnit.hunger}/5</span> ·
                FdV: <span className="font-mono font-bold text-sky-300">{playerUnit.maxWillpower - playerUnit.willpowerDamage}/{playerUnit.maxWillpower}</span>
              </p>
            </div>

            {isPlayerTurn ? (
              <span className="rounded-full border border-gold-bright/50 bg-gold-antique/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gold-bright">
                Seu Turno! Escolha a Skill e o Alvo
              </span>
            ) : !battleOutcome ? (
              <span className="text-xs text-parchment-muted">
                {activeUnit ? `Turno de ${activeUnit.name}...` : 'Avançando barras ATB...'}
              </span>
            ) : null}
          </div>

          {/* Willpower Tactical Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!isPlayerTurn || playerUnit.willpowerDamage >= playerUnit.maxWillpower}
              onClick={() => setWillpowerRerollArmed((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
                willpowerRerollArmed
                  ? 'border-sky-400 bg-sky-900/50 text-sky-200'
                  : 'border-white/15 text-parchment-muted hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Reroll FdV (até 3d)</span>
            </button>

            <button
              type="button"
              disabled={
                !isPlayerTurn ||
                playerUnit.willpowerDamage >= playerUnit.maxWillpower ||
                playerUnit.superficialDamage <= 0
              }
              onClick={handleMendWillpower}
              className="inline-flex items-center gap-1.5 rounded border border-white/15 px-2.5 py-1.5 text-xs font-medium text-parchment-muted hover:text-white disabled:opacity-40"
            >
              <HeartPulse className="h-3.5 w-3.5 text-emerald-400" />
              <span>Remendar 1 Sup. (1 FdV)</span>
            </button>
          </div>
        </div>

        {/* 4-Action Bar: Ataque Básico Fixo + 3 Skills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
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
                onClick={() => {
                  setSelectedSkillId(skill.id);
                  if (skill.targetType === 'SELF' || skill.targetType === 'ALL_ALLIES' || skill.targetType === 'ALL_ENEMIES') {
                    executeSkill(playerUnit.id, skill, null, willpowerRerollArmed);
                  } else if (selectedTargetId) {
                    executeSkill(playerUnit.id, skill, selectedTargetId, willpowerRerollArmed);
                  }
                }}
                className={`relative flex flex-col items-start rounded-lg border bg-gradient-to-br p-3 text-left transition ${
                  highContrast
                    ? 'border-white bg-zinc-950 text-white hover:bg-zinc-900'
                    : `${style.bg} ${style.border}`
                } ${isSelected && canUse ? 'ring-2 ring-gold-bright/80' : ''} ${
                  !canUse ? 'opacity-45 cursor-not-allowed' : 'hover:scale-[1.01] cursor-pointer'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 ${style.iconColor}`} />
                    <span className={`font-serif font-bold ${largeText ? 'text-sm' : 'text-xs'}`}>
                      {skill.name}
                    </span>
                  </div>
                  <span className="rounded bg-black/60 px-1.5 py-0.5 font-mono text-[10px] text-gold-bright">
                    {pool}d10
                  </span>
                </div>

                <p className={`mt-1 line-clamp-2 text-parchment-muted ${largeText ? 'text-xs' : 'text-[11px]'}`}>
                  {gearCheck.allowed ? skill.description : `🔒 ${gearCheck.reason}`}
                </p>

                <div className="mt-2 flex w-full items-center justify-between text-[10px] font-mono text-parchment-muted">
                  <span>{isBasicSlot ? 'Fixo (Dano 1)' : skill.disciplineSlug || 'Básica'}</span>
                  <span>
                    {!gearCheck.allowed
                      ? 'Sem Arma'
                      : cd > 0
                        ? `Recarga: ${cd}t`
                        : skill.rouseCost > 0
                          ? 'Rouse 1'
                          : 'Livre'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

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
  );
}
