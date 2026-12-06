import {
  type CombatEnemySeed,
  type CombatEquipmentType,
  type CombatPlayerSheet,
  type CombatSkillDef,
  type CombatStatusEffect,
  getClanSpriteUrl,
} from '@/features/combat/types/combatTypes';
import { resolveMediaUrl } from '@/shared/lib/media';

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
  level: number;
  faction: 'player' | 'enemy';
  spriteUrl: string;
  attributes: Record<string, number>;
  skills: Record<string, number>;
  disciplines: Record<string, number>;
  equippedWeapons: Record<string, { name: string; damage: number }>;
  armorLevel: number;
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

export const BASIC_ATTACK_SKILL: CombatSkillDef = {
  id: '__basic_attack__',
  slug: 'ataque_basico',
  name: 'Ataque Básico',
  description: 'Golpe direto sem custo nem recarga. Causa sempre 1 de dano ao acertar.',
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
  baseDamageBonus: 0,
  requiredEquipmentType: null,
  damageFormula: 'FIXED_1',
  atbShift: 0,
  statusEffect: null,
  statusDuration: 0,
  statusValue: null,
  isBasic: true,
};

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

export function computeVampireLevel(generation?: number | null): number {
  const gen = Number(generation || 13);
  return Math.max(1, 14 - gen);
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
  const vigor = getStat(player.attributes, 'vigor', 1);
  // Regra da Arena: Vida do Jogador = 10 + Vigor
  const maxHealth = 10 + vigor;

  // Converte dano pré-existente da ficha proporcionalmente para a escala da Arena
  const sheetBoxes = Math.max(4, player.healthMax || 3 + vigor);
  const sheetDmgRatio = Math.min(
    0.85,
    ((player.healthDamageSuperficial || 0) + (player.healthDamageAggravated || 0)) / sheetBoxes,
  );
  const startingDamage = Math.floor(sheetDmgRatio * maxHealth);

  const maxWillpower = Math.max(
    3,
    player.willpowerMax ||
      getStat(player.attributes, 'determinacao', 2) +
        getStat(player.attributes, 'autocontrole', 2),
  );

  // 4 ações no máximo: Ataque Básico fixo + até 3 skills equipadas
  const filteredDeck = equippedSkills
    .filter((s) => s.id !== BASIC_ATTACK_SKILL.id)
    .slice(0, 3);

  const playerLevel = computeVampireLevel(player.generation);

  return {
    id: player.id,
    name: player.name,
    epithet: `${player.clan} · Nv.${playerLevel} (${player.generation}ª Ger.)`,
    clan: player.clan || 'Brujah',
    level: playerLevel,
    faction: 'player',
    spriteUrl: resolveMediaUrl(player.spriteUrl || player.combatSpriteUrl) || getClanSpriteUrl(player.clan),
    attributes: player.attributes,
    skills: player.skills,
    disciplines: player.disciplines,
    equippedWeapons: player.equippedWeapons || {},
    armorLevel: Number(player.armorLevel || 0),
    maxHealth,
    superficialDamage: startingDamage,
    aggravatedDamage: 0,
    maxWillpower,
    willpowerDamage: Math.min(maxWillpower, player.willpowerDamageSuperficial || 0),
    hunger: Math.max(0, Math.min(5, player.hunger ?? 1)),
    atb: 45,
    baseSpeed,
    cooldowns: {},
    statuses: [],
    alive: true,
    skillsDeck: [BASIC_ATTACK_SKILL, ...filteredDeck],
  };
}

export function createEnemyCombatUnit(enemy: CombatEnemySeed, idx: number): CombatUnit {
  const attrs = enemy.attributes || {};
  const skills = enemy.abilities || {};
  const disciplines = enemy.disciplines || {};
  const level = Math.max(1, Number(enemy.level || 1));
  const vigor = getStat(attrs, 'vigor', 2);
  const det = getStat(attrs, 'determinacao', 2);
  const auto = getStat(attrs, 'autocontrole', 2);
  const maxHealth = 6 + vigor + (level - 1) * 3;
  const maxWillpower = Math.max(3, det + auto);

  const enemySpecial: CombatSkillDef = {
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
    damageType: 'SUPERFICIAL',
    baseDamageBonus: 1,
    damageFormula: 'MARGIN_PLUS_BONUS',
    atbShift: -10,
    statusEffect: 'VULNERABLE',
    statusDuration: 2,
    statusValue: 1,
    isBasic: false,
  };

  // Nível 1 só tem 1 ação (Ataque Básico dano 1); Nível 2+ desbloqueia skill
  const enemyDeck: CombatSkillDef[] =
    level <= 1 ? [BASIC_ATTACK_SKILL] : [BASIC_ATTACK_SKILL, enemySpecial];

  return {
    id: enemy.id || `enemy-${idx + 1}`,
    name: enemy.name,
    epithet: `${enemy.epithet || enemy.clan || 'Vampiro'} · Nv.${level}`,
    clan: enemy.clan || 'Gangrel',
    level,
    faction: 'enemy',
    spriteUrl: resolveMediaUrl(enemy.spriteUrl) || getClanSpriteUrl(enemy.clan),
    attributes: attrs,
    skills,
    disciplines,
    equippedWeapons: {},
    armorLevel: 0,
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
    skillsDeck: enemyDeck,
  };
}

export function getEquipmentTypeLabel(type: CombatEquipmentType): string {
  switch (type) {
    case 'ARMA_FOGO':
      return 'Arma de Fogo';
    case 'ARMA_BRANCA':
      return 'Arma Branca';
    case 'ARMA_ARREMESSO':
      return 'Arma de Arremesso';
    case 'EXPLOSIVO':
      return 'Explosivo';
  }
}

export function canUseSkillWithGear(
  unit: CombatUnit,
  skill: CombatSkillDef,
): { allowed: boolean; reason?: string } {
  if (!skill.requiredEquipmentType) return { allowed: true };
  const weapon = unit.equippedWeapons?.[skill.requiredEquipmentType];
  if (!weapon) {
    return {
      allowed: false,
      reason: `Requer ${getEquipmentTypeLabel(skill.requiredEquipmentType)} equipada`,
    };
  }
  return { allowed: true };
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

  const raw = Math.max(destreza + atletismo, raciocinio + briga);
  // Defesa passiva na Arena usa metade da parada (mín. 1d10) para evitar esquivas constantes
  return Math.max(1, Math.floor(raw / 2));
}

export function computeSkillDamage(
  actor: CombatUnit,
  skill: CombatSkillDef,
  netSuccesses: number,
): number {
  if (skill.damageType === 'NONE') return 0;

  const formula = skill.damageFormula || 'MARGIN_PLUS_BONUS';
  if (formula === 'FIXED_1') {
    return 1;
  }

  if (formula === 'WEAPON_DAMAGE' && skill.requiredEquipmentType) {
    const weapon = actor.equippedWeapons?.[skill.requiredEquipmentType];
    const weaponDmg = weapon ? weapon.damage : 1;
    return Math.max(1, weaponDmg + Math.max(0, netSuccesses - 1));
  }

  if (formula === 'STAT_SCALING') {
    const attrVal = getStat(actor.attributes, skill.attributeSlug, 2);
    const discVal = skill.disciplineSlug ? getStat(actor.disciplines, skill.disciplineSlug, 0) : 0;
    return Math.max(1, Math.floor((attrVal + discVal) / 2) + Math.max(1, netSuccesses));
  }

  return Math.max(1, netSuccesses + Number(skill.baseDamageBonus || 0));
}

export function applyV5Damage(
  target: CombatUnit,
  amount: number,
  type: 'SUPERFICIAL' | 'AGGRAVATED' | 'WILLPOWER',
  isFixedOne = false,
): { applied: number; incapacitated: boolean } {
  if (amount <= 0) return { applied: 0, incapacitated: false };

  let dmg = amount;
  if (target.statuses.some((s) => s.id === 'VULNERABLE') && type !== 'WILLPOWER' && !isFixedOne) {
    dmg += 1;
  }

  if (type === 'WILLPOWER') {
    target.willpowerDamage = Math.min(target.maxWillpower, target.willpowerDamage + dmg);
    return { applied: dmg, incapacitated: false };
  }

  if (type === 'SUPERFICIAL') {
    if (!isFixedOne) {
      const fortified = target.statuses.find((s) => s.id === 'FORTIFIED');
      if (fortified) {
        dmg = Math.max(1, dmg - Number(fortified.value || 1));
      }
      if (target.armorLevel > 0) {
        dmg = Math.max(1, dmg - target.armorLevel);
      }
    }

    const effective = isFixedOne ? 1 : Math.max(1, Math.ceil(dmg / 2));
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
