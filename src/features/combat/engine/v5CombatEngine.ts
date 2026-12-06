import {
  type CombatEnemySeed,
  type CombatPlayerSheet,
  type CombatSkillDef,
  type CombatStatusEffect,
  getClanSpriteUrl,
} from '@/features/combat/types/combatTypes';

export interface RolledDie {
  value: number;
  isHunger: boolean;
  isSuccess: boolean; // >= 6
  isCrit: boolean; // 10
  isBestialOne: boolean; // 1 on Hunger die
  rerolled?: boolean;
}

export interface V5RollResult {
  dice: RolledDie[];
  totalDice: number;
  hungerDiceCount: number;
  normalSuccesses: number;
  critPairs: number;
  totalSuccesses: number;
  isMessyCritical: boolean;
  isBestialFailure: boolean;
  usedWillpowerReroll: boolean;
}

export interface RouseCheckResult {
  die: number;
  passed: boolean;
  hungerIncreased: boolean;
}

export interface ActiveStatus {
  id: CombatStatusEffect;
  label: string;
  turns: number;
  value?: number;
  isBuff: boolean;
}

export interface CombatUnit {
  id: string;
  name: string;
  epithet: string;
  clan: string;
  faction: 'player' | 'enemy';
  spriteUrl: string;
  attributes: Record<string, number>;
  skills: Record<string, number>;
  disciplines: Record<string, number>;
  maxHealth: number;
  superficialDamage: number;
  aggravatedDamage: number;
  maxWillpower: number;
  willpowerDamage: number;
  hunger: number;
  atb: number;
  baseSpeed: number;
  cooldowns: Record<string, number>;
  statuses: ActiveStatus[];
  alive: boolean;
  skillsDeck: CombatSkillDef[];
}

export function normalizeCombatKey(value: string | null | undefined): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function getStat(map: Record<string, number>, key: string, fallback = 0): number {
  const norm = normalizeCombatKey(key);
  if (map[norm] !== undefined) return Number(map[norm]);
  for (const [k, v] of Object.entries(map)) {
    if (normalizeCombatKey(k) === norm) return Number(v);
  }
  return fallback;
}

export function computeBaseSpeed(attributes: Record<string, number>): number {
  const destreza = getStat(attributes, 'destreza', 2);
  const raciocinio = getStat(attributes, 'raciocinio', 2);
  return 100 + destreza * 14 + raciocinio * 8;
}

export function computeEffectiveSpeed(unit: CombatUnit): number {
  let modifier = 1;
  for (const st of unit.statuses) {
    if (st.id === 'HASTE' && st.value) {
      modifier += st.value;
    }
  }
  return Math.max(60, Math.round(unit.baseSpeed * modifier));
}

export function createPlayerCombatUnit(
  player: CombatPlayerSheet,
  equippedSkills: CombatSkillDef[],
): CombatUnit {
  const baseSpeed = computeBaseSpeed(player.attributes);
  const maxHealth = Math.max(
    4,
    player.healthMax || 3 + getStat(player.attributes, 'vigor', 2),
  );
  const maxWillpower = Math.max(
    3,
    player.willpowerMax ||
      getStat(player.attributes, 'determinacao', 2) +
        getStat(player.attributes, 'autocontrole', 2),
  );

  return {
    id: player.id,
    name: player.name,
    epithet: `${player.clan} · ${player.generation}ª Ger.`,
    clan: player.clan || 'Brujah',
    faction: 'player',
    spriteUrl: getClanSpriteUrl(player.clan),
    attributes: player.attributes,
    skills: player.skills,
    disciplines: player.disciplines,
    maxHealth,
    superficialDamage: Math.min(maxHealth, player.healthDamageSuperficial || 0),
    aggravatedDamage: Math.min(maxHealth, player.healthDamageAggravated || 0),
    maxWillpower,
    willpowerDamage: Math.min(maxWillpower, player.willpowerDamageSuperficial || 0),
    hunger: Math.max(0, Math.min(5, player.hunger ?? 1)),
    atb: 45,
    baseSpeed,
    cooldowns: {},
    statuses: [],
    alive: true,
    skillsDeck: equippedSkills,
  };
}

export function createEnemyCombatUnit(enemy: CombatEnemySeed, idx: number): CombatUnit {
  const attrs = enemy.attributes || {};
  const skills = enemy.abilities || {};
  const disciplines = enemy.disciplines || {};
  const vigor = getStat(attrs, 'vigor', 2);
  const det = getStat(attrs, 'determinacao', 2);
  const auto = getStat(attrs, 'autocontrole', 2);
  const maxHealth = 3 + vigor;
  const maxWillpower = Math.max(3, det + auto);

  const defaultEnemySkills: CombatSkillDef[] = [
    {
      id: `${enemy.id}-basic`,
      slug: 'enemy_strike',
      name: enemy.clan === 'Tremere' ? 'Lâmina Ritual' : 'Garra Brutal',
      description: 'Ataque corpo a corpo direto.',
      iconKey: 'swords',
      disciplineSlug: null,
      minDisciplineLevel: 0,
      minAttributeSlug: null,
      minAttributeLevel: 0,
      unlockCostXp: 0,
      attributeSlug: 'Força',
      skillSlug: 'Briga',
      targetType: 'SINGLE_ENEMY',
      cooldownTurns: 0,
      rouseCost: 0,
      damageType: 'SUPERFICIAL',
      baseDamageBonus: 1,
      atbShift: -8,
      statusEffect: null,
      statusDuration: 0,
      statusValue: null,
      isBasic: true,
    },
    {
      id: `${enemy.id}-special`,
      slug: 'enemy_discipline',
      name: enemy.clan === 'Tremere' ? 'Fervor do Sangue' : 'Investida Selvagem',
      description: 'Técnica vampírica ofensiva com Rouse Check.',
      iconKey: enemy.clan === 'Tremere' ? 'droplets' : 'flame',
      disciplineSlug: enemy.clan === 'Tremere' ? 'Feitiçaria de Sangue' : 'Potência',
      minDisciplineLevel: 1,
      minAttributeSlug: null,
      minAttributeLevel: 0,
      unlockCostXp: 0,
      attributeSlug: enemy.clan === 'Tremere' ? 'Raciocínio' : 'Força',
      skillSlug: enemy.clan === 'Tremere' ? 'Ocultismo' : 'Briga',
      targetType: 'SINGLE_ENEMY',
      cooldownTurns: 3,
      rouseCost: 1,
      damageType: enemy.clan === 'Tremere' ? 'AGGRAVATED' : 'SUPERFICIAL',
      baseDamageBonus: 2,
      atbShift: -12,
      statusEffect: 'VULNERABLE',
      statusDuration: 2,
      statusValue: 1,
      isBasic: false,
    },
  ];

  return {
    id: enemy.id || `enemy-${idx + 1}`,
    name: enemy.name,
    epithet: enemy.epithet || `${enemy.clan || 'Vampiro'} Rival`,
    clan: enemy.clan || 'Gangrel',
    faction: 'enemy',
    spriteUrl: getClanSpriteUrl(enemy.clan),
    attributes: attrs,
    skills,
    disciplines,
    maxHealth,
    superficialDamage: 0,
    aggravatedDamage: 0,
    maxWillpower,
    willpowerDamage: 0,
    hunger: 1,
    atb: 4 + idx * 6,
    baseSpeed: computeBaseSpeed(attrs),
    cooldowns: {},
    statuses: [],
    alive: true,
    skillsDeck: defaultEnemySkills,
  };
}

export function rollD10(): number {
  return Math.floor(Math.random() * 10) + 1;
}

export function rollV5DicePool(
  poolSize: number,
  hunger: number,
  difficulty = 1,
  useWillpowerReroll = false,
): V5RollResult {
  const safePool = Math.max(1, Math.round(poolSize));
  const hungerDiceCount = Math.min(Math.max(0, hunger), safePool);
  const normalDiceCount = safePool - hungerDiceCount;

  const dice: RolledDie[] = [];

  for (let i = 0; i < normalDiceCount; i++) {
    const val = rollD10();
    dice.push({
      value: val,
      isHunger: false,
      isSuccess: val >= 6,
      isCrit: val === 10,
      isBestialOne: false,
    });
  }

  for (let i = 0; i < hungerDiceCount; i++) {
    const val = rollD10();
    dice.push({
      value: val,
      isHunger: true,
      isSuccess: val >= 6,
      isCrit: val === 10,
      isBestialOne: val === 1,
    });
  }

  let usedWillpowerReroll = false;
  if (useWillpowerReroll) {
    let rerollsLeft = 3;
    for (let i = 0; i < dice.length && rerollsLeft > 0; i++) {
      if (!dice[i].isHunger && !dice[i].isSuccess) {
        const newVal = rollD10();
        dice[i] = {
          value: newVal,
          isHunger: false,
          isSuccess: newVal >= 6,
          isCrit: newVal === 10,
          isBestialOne: false,
          rerolled: true,
        };
        rerollsLeft -= 1;
        usedWillpowerReroll = true;
      }
    }
  }

  let normalSuccesses = 0;
  let totalTens = 0;
  let hasHungerTen = false;
  let hasHungerOne = false;

  for (const d of dice) {
    if (d.isSuccess) normalSuccesses += 1;
    if (d.isCrit) {
      totalTens += 1;
      if (d.isHunger) hasHungerTen = true;
    }
    if (d.isBestialOne) hasHungerOne = true;
  }

  const critPairs = Math.floor(totalTens / 2);
  const totalSuccesses = normalSuccesses + critPairs * 2;
  const isMessyCritical = critPairs >= 1 && hasHungerTen;
  const isBestialFailure = totalSuccesses < difficulty && hasHungerOne;

  return {
    dice,
    totalDice: safePool,
    hungerDiceCount,
    normalSuccesses,
    critPairs,
    totalSuccesses,
    isMessyCritical,
    isBestialFailure,
    usedWillpowerReroll,
  };
}

export function performRouseCheck(unit: CombatUnit): RouseCheckResult {
  const die = rollD10();
  const passed = die >= 6;
  let hungerIncreased = false;

  if (!passed) {
    unit.hunger = Math.min(5, unit.hunger + 1);
    hungerIncreased = true;
  }

  return { die, passed, hungerIncreased };
}

export function getSkillDicePool(unit: CombatUnit, skill: CombatSkillDef): number {
  const attrVal = getStat(unit.attributes, skill.attributeSlug, 2);
  const skillVal = getStat(unit.skills, skill.skillSlug, 1);
  const discVal = skill.disciplineSlug
    ? getStat(unit.disciplines, skill.disciplineSlug, 0)
    : 0;

  let pool = attrVal + skillVal + discVal;

  const charmed = unit.statuses.find((s) => s.id === 'CHARMED');
  if (charmed) {
    pool -= Number(charmed.value || 2);
  }

  return Math.max(1, pool);
}

export function getDefenseDicePool(unit: CombatUnit): number {
  const destreza = getStat(unit.attributes, 'destreza', 2);
  const atletismo = getStat(unit.skills, 'atletismo', getStat(unit.skills, 'esquiva', 1));
  const raciocinio = getStat(unit.attributes, 'raciocinio', 2);
  const briga = getStat(unit.skills, 'briga', 1);

  return Math.max(2, Math.max(destreza + atletismo, raciocinio + briga));
}

export function applyV5Damage(
  target: CombatUnit,
  amount: number,
  type: 'SUPERFICIAL' | 'AGGRAVATED' | 'WILLPOWER',
): { applied: number; incapacitated: boolean } {
  if (amount <= 0) return { applied: 0, incapacitated: false };

  let dmg = amount;
  if (target.statuses.some((s) => s.id === 'VULNERABLE') && type !== 'WILLPOWER') {
    dmg += 1;
  }

  if (type === 'WILLPOWER') {
    target.willpowerDamage = Math.min(target.maxWillpower, target.willpowerDamage + dmg);
    return { applied: dmg, incapacitated: false };
  }

  if (type === 'SUPERFICIAL') {
    const fortified = target.statuses.find((s) => s.id === 'FORTIFIED');
    if (fortified) {
      dmg = Math.max(1, dmg - Number(fortified.value || 1));
    }
    const effective = Math.max(1, Math.ceil(dmg / 2));
    const freeBoxes = Math.max(
      0,
      target.maxHealth - target.aggravatedDamage - target.superficialDamage,
    );

    if (effective <= freeBoxes) {
      target.superficialDamage += effective;
    } else {
      const overflow = effective - freeBoxes;
      target.superficialDamage += freeBoxes;
      const toConvert = Math.min(overflow, target.superficialDamage);
      target.superficialDamage -= toConvert;
      target.aggravatedDamage = Math.min(target.maxHealth, target.aggravatedDamage + toConvert);
    }

    const total = target.aggravatedDamage + target.superficialDamage;
    if (total >= target.maxHealth || target.aggravatedDamage >= target.maxHealth) {
      target.alive = false;
    }
    return { applied: effective, incapacitated: !target.alive };
  }

  // AGGRAVATED
  target.aggravatedDamage = Math.min(target.maxHealth, target.aggravatedDamage + dmg);
  const totalUsed = target.aggravatedDamage + target.superficialDamage;
  if (totalUsed > target.maxHealth) {
    target.superficialDamage = Math.max(0, target.maxHealth - target.aggravatedDamage);
  }
  if (target.aggravatedDamage >= target.maxHealth || totalUsed >= target.maxHealth) {
    target.alive = false;
  }

  return { applied: dmg, incapacitated: !target.alive };
}

export function getStatusLabel(status: CombatStatusEffect): string {
  switch (status) {
    case 'CHARMED':
      return 'Encantado (-2d)';
    case 'HASTE':
      return 'Acelerado (+35% ATB)';
    case 'FORTIFIED':
      return 'Blindado';
    case 'OBFUSCATED':
      return 'Oculto';
    case 'STUNNED':
      return 'Atordoado';
    case 'VULNERABLE':
      return 'Vulnerável (+1 Dano)';
  }
}
