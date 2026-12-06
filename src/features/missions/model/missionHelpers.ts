import { parseJsonSafe } from '@/features/character/model/refugeVisuals';
import type {
  CharacterDetail,
  IdleMissionDefinition,
  MissionIdleAction,
  MissionPenalties,
  MissionRewards,
} from '@/features/character/types/characterDetail';

export type MissionPillar = 'FISICO' | 'SOCIAL' | 'MENTAL' | 'GERAL';

const PHYSICAL_ATTRS = new Set(['forca', 'destreza', 'vigor']);
const SOCIAL_ATTRS = new Set(['carisma', 'manipulacao', 'autocontrole']);
const MENTAL_ATTRS = new Set(['inteligencia', 'raciocinio', 'determinacao', 'percepcao']);

export function normalizeTraitName(value?: string | null): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

/**
 * Espelha exatamente NightCycleService.getMissionInGameMinutes do backend.
 */
export function getMissionNightMinutes(baseDifficulty = 5): number {
  if (baseDifficulty <= 3) return 60;
  if (baseDifficulty <= 5) return 120;
  if (baseDifficulty === 6) return 180;
  if (baseDifficulty <= 9) return 300;
  return 600;
}

export function formatNightMinutesLabel(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  if (safe < 60) return `${safe} min`;
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  return mins === 0 ? `${hours}h` : `${hours}h${String(mins).padStart(2, '0')}`;
}

export function formatNightClockFromMinutes(nightMinutesSpent = 0): string {
  const safe = Math.max(0, Math.round(nightMinutesSpent));
  const totalClockMinutes = (20 * 60 + safe) % (24 * 60);
  const hours = Math.floor(totalClockMinutes / 60);
  const mins = totalClockMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function predictMissionEndHour(
  currentNightMinutes = 0,
  missionNightMinutes = 0,
): { endHourFormatted: string; crossesSunrise: boolean } {
  const safeCurrent = Math.max(0, Math.round(currentNightMinutes));
  const safeMission = Math.max(0, Math.round(missionNightMinutes));
  const totalAfter = safeCurrent + safeMission;
  return {
    endHourFormatted: formatNightClockFromMinutes(totalAfter),
    crossesSunrise: totalAfter >= 600,
  };
}

export function sortMissionActions(
  actions?: MissionIdleAction[] | null,
): MissionIdleAction[] {
  if (!actions || actions.length === 0) return [];
  return [...actions].sort((a, b) => (a.stepOrder ?? 0) - (b.stepOrder ?? 0));
}

export function inferMissionPillar(mission: IdleMissionDefinition): MissionPillar {
  const actions = sortMissionActions(mission.Actions);
  for (const action of actions) {
    const attr = normalizeTraitName(action.attributeReq);
    if (!attr) continue;
    if (PHYSICAL_ATTRS.has(attr)) return 'FISICO';
    if (SOCIAL_ATTRS.has(attr)) return 'SOCIAL';
    if (MENTAL_ATTRS.has(attr)) return 'MENTAL';
  }
  return 'GERAL';
}

export interface PoolConfidenceMeta {
  label: string;
  tone: 'very-high' | 'high' | 'balanced' | 'risky';
}

export function getPoolConfidenceMeta(
  totalDice: number,
  difficulty: number,
): PoolConfidenceMeta {
  if (totalDice >= difficulty + 4) {
    return { label: 'Chance Muito Alta', tone: 'very-high' };
  }
  if (totalDice >= difficulty + 2) {
    return { label: 'Chance Alta', tone: 'high' };
  }
  if (totalDice >= difficulty) {
    return { label: 'Equilibrada', tone: 'balanced' };
  }
  return { label: 'Arriscada', tone: 'risky' };
}

export interface EstimatedCharacterPool {
  attrName: string | null;
  attrVal: number;
  skillName: string | null;
  skillVal: number;
  totalDice: number;
}

export function estimateCharacterPool(
  character?: CharacterDetail | null,
  attributeReq?: string | null,
  skillReq?: string | null,
): EstimatedCharacterPool {
  const normAttr = normalizeTraitName(attributeReq);
  const normSkill = normalizeTraitName(skillReq);

  let attrVal = normAttr ? 1 : 0;
  if (normAttr && character?.CharacterVampireAttributes?.length) {
    const matchedAttr = character.CharacterVampireAttributes.find(
      (entry) => normalizeTraitName(entry.DefinitionAttribute?.name) === normAttr,
    );
    if (matchedAttr && typeof matchedAttr.value === 'number') {
      attrVal = matchedAttr.value;
    }
  }

  let skillVal = 0;
  if (normSkill && character?.CharacterVampireSkills?.length) {
    const matchedSkill = character.CharacterVampireSkills.find(
      (entry) => normalizeTraitName(entry.DefinitionSkill?.name) === normSkill,
    );
    if (matchedSkill && typeof matchedSkill.value === 'number') {
      skillVal = matchedSkill.value;
    }
  }

  return {
    attrName: attributeReq ?? null,
    attrVal,
    skillName: skillReq ?? null,
    skillVal,
    totalDice: attrVal + skillVal,
  };
}

export interface ParsedMissionRewardsAndPenalties {
  exp: number;
  money: number;
  hunger: number;
  healthDamage: number;
  willpowerDamage: number;
  hasEquipmentDrop: boolean;
}

export function parseMissionRewardsAndPenalties(
  mission: Pick<IdleMissionDefinition, 'rewardsJson' | 'penaltiesJson'>,
): ParsedMissionRewardsAndPenalties {
  const rewards = parseJsonSafe<MissionRewards>(mission.rewardsJson, {});
  const penalties = parseJsonSafe<MissionPenalties>(mission.penaltiesJson, {});

  const exp = typeof rewards.exp === 'number' ? rewards.exp : 0;
  const money = typeof rewards.money === 'number' ? rewards.money : 0;
  const hunger = typeof rewards.hunger === 'number' ? rewards.hunger : 0;

  const healthDamage =
    (typeof penalties.healthDamageSuperficial === 'number'
      ? penalties.healthDamageSuperficial
      : 0) +
    (typeof penalties.healthDamageAggravated === 'number'
      ? penalties.healthDamageAggravated
      : 0);

  const willpowerDamage =
    (typeof penalties.willpowerDamageSuperficial === 'number'
      ? penalties.willpowerDamageSuperficial
      : 0) +
    (typeof penalties.willpowerDamageAggravated === 'number'
      ? penalties.willpowerDamageAggravated
      : 0);

  return {
    exp,
    money,
    hunger,
    healthDamage,
    willpowerDamage,
    hasEquipmentDrop: Boolean(rewards.equipmentDropId),
  };
}

export function filterMissionsByLocation(
  missions: IdleMissionDefinition[],
  locationId?: string | null,
): IdleMissionDefinition[] {
  if (!locationId) return [];
  return missions.filter((mission) => mission.locationId === locationId);
}

export function splitMissionsByLocation(
  missions: IdleMissionDefinition[],
  locationId?: string | null,
): {
  local: IdleMissionDefinition[];
  global: IdleMissionDefinition[];
} {
  if (!locationId) {
    return {
      local: [],
      global: missions.filter((m) => m.locationId === null),
    };
  }
  return {
    local: missions.filter((m) => m.locationId === locationId),
    global: missions.filter((m) => m.locationId === null),
  };
}

export function getD10ChipTone(roll: number, difficulty = 6): 'crit' | 'success' | 'botch' | 'fail' {
  if (roll === 10) return 'crit';
  if (roll >= difficulty) return 'success';
  if (roll === 1) return 'botch';
  return 'fail';
}

export type ActorArchetype = 'vampire' | 'werewolf' | 'mage' | 'hunter';
export type CheckpointEntityType = 'victim' | 'terminal' | 'guard' | 'building' | 'informant';

/**
 * Identifica automaticamente o arquétipo do personagem para o Palco Vivo.
 * No MVP atual (Vampiro: A Máscara V5), personagens com clã/linhagem retornam 'vampire'.
 */
export function resolveActorArchetype(character?: CharacterDetail | null): ActorArchetype {
  const clanName = (character?.DefinitionClan?.name ?? '').toLowerCase();
  if (clanName.includes('garou') || clanName.includes('lobisomem')) return 'werewolf';
  if (clanName.includes('mago') || clanName.includes('tradi')) return 'mage';
  if (clanName.includes('caçador') || clanName.includes('cacador')) return 'hunter';
  return 'vampire';
}

export function resolveCheckpointEntityType(
  category?: string | null,
  baseDifficulty = 5,
): CheckpointEntityType {
  const norm = (category ?? '').trim().toUpperCase();
  if (norm === 'HUNT' || norm === 'HUNTING' || norm === 'CACADA' || norm === 'CAÇADA') {
    return 'victim';
  }
  if (norm === 'RECON') {
    return 'terminal';
  }
  return baseDifficulty >= 7 ? 'guard' : 'terminal';
}

