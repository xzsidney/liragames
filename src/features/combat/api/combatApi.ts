import httpClient from '@/shared/api/httpClient';
import type {
  CombatFinishRequest,
  CombatFinishResponse,
  CombatSkillsCatalogResponse,
  CombatStartRequest,
  CombatStartResponse,
} from '@/features/combat/types/combatTypes';

export async function fetchCharacterCombatSkills(
  characterId: string,
): Promise<CombatSkillsCatalogResponse> {
  const { data } = await httpClient.get<CombatSkillsCatalogResponse>(
    `/api/combat/skills/${characterId}`,
  );
  return data;
}

export async function unlockCombatSkill(payload: {
  characterId: string;
  combatSkillId: string;
}): Promise<{ success: boolean; experienceAvailable: number }> {
  const { data } = await httpClient.post('/api/combat/skills/unlock', payload);
  return data;
}

export async function equipCombatDeck(payload: {
  characterId: string;
  skillIds: string[];
}): Promise<{ success: boolean; equippedSkillIds: string[] }> {
  const { data } = await httpClient.post('/api/combat/skills/equip', payload);
  return data;
}

export async function startCombatSession(
  payload: CombatStartRequest,
): Promise<CombatStartResponse> {
  const { data } = await httpClient.post<CombatStartResponse>('/api/combat/start', payload);
  return data;
}

export async function finishCombatSession(
  payload: CombatFinishRequest,
): Promise<CombatFinishResponse> {
  const { data } = await httpClient.post<CombatFinishResponse>('/api/combat/finish', payload);
  return data;
}
