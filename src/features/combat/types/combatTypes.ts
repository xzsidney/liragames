export type CombatTargetType = 'SINGLE_ENEMY' | 'ALL_ENEMIES' | 'SELF' | 'ALL_ALLIES';
export type CombatDamageType = 'SUPERFICIAL' | 'AGGRAVATED' | 'WILLPOWER' | 'NONE';
export type CombatDamageFormula = 'FIXED_1' | 'WEAPON_DAMAGE' | 'STAT_SCALING' | 'MARGIN_PLUS_BONUS';
export type CombatEquipmentType = 'ARMA_FOGO' | 'ARMA_BRANCA' | 'ARMA_ARREMESSO' | 'EXPLOSIVO';
export type CombatStatusEffect =
  | 'CHARMED'
  | 'HASTE'
  | 'FORTIFIED'
  | 'OBFUSCATED'
  | 'STUNNED'
  | 'VULNERABLE';

export interface CombatSkillDef {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconKey: string;
  disciplineSlug: string | null;
  minDisciplineLevel: number;
  minAttributeSlug: string | null;
  minAttributeLevel: number;
  unlockCostXp: number;
  attributeSlug: string;
  skillSlug: string;
  targetType: CombatTargetType;
  cooldownTurns: number;
  rouseCost: number;
  damageType: CombatDamageType;
  baseDamageBonus: number;
  requiredEquipmentType?: CombatEquipmentType | null;
  damageFormula?: CombatDamageFormula;
  atbShift: number;
  statusEffect: CombatStatusEffect | null;
  statusDuration: number;
  statusValue: number | string | null;
  isBasic: boolean;
  isUnlocked?: boolean;
  isEquipped?: boolean;
  slotOrder?: number | null;
  meetsRequirements?: boolean;
  missingReason?: string | null;
  canAffordXp?: boolean;
}

export interface CombatSkillsCatalogResponse {
  character: {
    id: string;
    name: string;
    experienceTotal: number;
    experienceSpent: number;
    experienceAvailable: number;
  };
  catalog: CombatSkillDef[];
  equippedDeck: CombatSkillDef[];
}

export interface CombatEnemySeed {
  id: string;
  name: string;
  epithet?: string;
  clan?: string;
  species?: string;
  level?: number;
  tier?: string;
  spriteUrl?: string | null;
  attributes: Record<string, number>;
  abilities: Record<string, number>;
  disciplines?: Record<string, number>;
}

export interface CombatPlayerSheet {
  id: string;
  name: string;
  clan: string;
  generation: number;
  avatarUrl: string | null;
  spriteUrl?: string | null;
  combatSpriteUrl?: string | null;
  hunger: number;
  healthMax: number;
  healthDamageSuperficial: number;
  healthDamageAggravated: number;
  willpowerMax: number;
  willpowerDamageSuperficial: number;
  attributes: Record<string, number>;
  skills: Record<string, number>;
  disciplines: Record<string, number>;
  equippedWeapons?: Record<string, { name: string; damage: number }>;
  armorLevel?: number;
}

export type CombatContextType = 'AFK_MISSION' | 'CHRONICLE_NODE' | 'TRAINING';

export interface CombatStartRequest {
  characterId: string;
  contextType: CombatContextType;
  contextRefId?: string | null;
  enemiesOverride?: CombatEnemySeed[] | null;
}

export interface ArenaConfigPayload {
  id: string;
  slug: string;
  name: string;
  backdropUrl: string;
  floorUrl?: string | null;
  backdropTranslateY: number;
  floorTranslateY: number;
  playerLeftPct: number;
  playerBottomPct: number;
  playerScale: number;
  enemyLeftPct: number;
  enemyBottomPct: number;
  enemyScale: number;
  playerFlipX?: boolean;
  enemyFlipX?: boolean;
}

export interface CombatStartResponse {
  combatSessionId: string;
  contextType: CombatContextType;
  contextRefId: string | null;
  floorUrl?: string | null;
  backdropUrl?: string | null;
  arena?: ArenaConfigPayload | null;
  player: CombatPlayerSheet;
  equippedSkills: CombatSkillDef[];
  enemies: CombatEnemySeed[];
}

export interface CombatFinishRequest {
  combatSessionId: string;
  outcome: 'VICTORY' | 'DEFEAT';
  playerState: {
    superficialDamage: number;
    aggravatedDamage: number;
    willpowerDamage: number;
    hunger: number;
    arenaHpDamage?: number;
    arenaMaxHp?: number;
  };
  defeatedEnemyIds: string[];
  combatLogSummary: string[];
}

export interface CombatFinishResponse {
  success: boolean;
  outcome: 'VICTORY' | 'DEFEAT';
  softKilledNpcs: string[];
  characterVitals: {
    healthMax: number;
    healthDamageSuperficial: number;
    healthDamageAggravated: number;
    willpowerMax: number;
    willpowerDamageSuperficial: number;
    hunger: number;
  };
}

export const ARENA_FLOOR_URL = '/uploads/arenas/4bbae05f-1975-4d62-893b-2c1d9aa79915.jpg';
export const ARENA_BACKDROP_URL = '/uploads/arenas/96d0ae75-9f64-4f27-ae1a-2dfae8666017.png';

export function getClanSpriteUrl(clan?: string | null): string {
  const norm = String(clan || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (norm.includes('ventrue')) return '/images/combat/sprite_25d_ventrue_1796523445511.jpg';
  if (norm.includes('nosferatu')) return '/images/combat/sprite_25d_nosferatu_1796523446500.jpg';
  if (norm.includes('gangrel')) return '/images/combat/sprite_25d_gangrel_1796523447007.jpg';
  if (norm.includes('tremere')) return '/images/combat/sprite_25d_tremere_1796523447176.jpg';
  if (norm.includes('malkavian')) return '/images/combat/sprite_25d_malkavian_1796523449708.jpg';
  return '/images/combat/sprite_25d_brujah_1796523445228.jpg';
}
