import httpClient from '@/shared/api/httpClient';
import type {
  ActiveIdleMissionResponse,
  AwakenNewNightResponse,
  CancelIdleMissionResponse,
  CharacterActivityItem,
  CharacterDetail,
  ConsumeBloodBagResponse,
  HavenUpgradeType,
  HireRetainerResponse,
  IdleMissionDefinition,
  NightStatusResponse,
  RadarLocationNode,
  ResolveIdleMissionResponse,
  UpgradeHavenResponse,
} from '@/features/character/types/characterDetail';

export async function fetchCharacterDetail(characterId: string): Promise<CharacterDetail> {
  const { data } = await httpClient.get<CharacterDetail>(
    `/api/character-vampires/${characterId}`,
  );
  return data;
}

export async function fetchNightStatus(characterId: string): Promise<NightStatusResponse> {
  const { data } = await httpClient.get<NightStatusResponse>(
    `/api/night-cycle/${characterId}/status`,
  );
  return data;
}

export async function fetchRadarLocations(characterId: string): Promise<RadarLocationNode[]> {
  const { data } = await httpClient.get<RadarLocationNode[]>('/api/radar/locations', {
    params: { characterId },
  });
  return Array.isArray(data) ? data : [];
}

export async function fetchAvailableMissions(params?: {
  characterId?: string;
  discoveredOnly?: boolean;
  category?: string;
}): Promise<IdleMissionDefinition[]> {
  const { data } = await httpClient.get<IdleMissionDefinition[]>('/api/missions-idle', {
    params,
  });
  return Array.isArray(data) ? data : [];
}

export async function fetchActiveMission(
  characterId: string,
): Promise<ActiveIdleMissionResponse | null> {
  const { data } = await httpClient.get<ActiveIdleMissionResponse | null>(
    `/api/missions-idle/active/${characterId}`,
  );
  return data ?? null;
}

export async function fetchCharacterActivities(
  characterId: string,
): Promise<CharacterActivityItem[]> {
  const { data } = await httpClient.get<CharacterActivityItem[]>(
    `/api/character-vampires/${characterId}/activities`,
  );
  return Array.isArray(data) ? data : [];
}

export interface ApiCharacterStatusTag {
  id: string;
  characterId: string;
  tagCode: string;
  label: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  blocksStreetOps: boolean;
  difficultyModifier: number;
  districtId?: string | null;
  district?: { id: string; name: string } | null;
  status: 'ACTIVE' | 'CLEARED' | 'EXPIRED';
  expiresAt?: string | null;
  createdAt?: string;
}

export async function fetchCharacterStatusTags(
  characterId: string,
): Promise<ApiCharacterStatusTag[]> {
  const { data } = await httpClient.get<ApiCharacterStatusTag[]>(
    `/api/character-vampires/${characterId}/tags`,
  );
  return Array.isArray(data) ? data : [];
}

export async function awakenNewNight(characterId: string): Promise<AwakenNewNightResponse> {
  const { data } = await httpClient.post<AwakenNewNightResponse>(
    `/api/night-cycle/${characterId}/awaken`,
  );
  return data;
}

export async function returnToHaven(characterId: string): Promise<NightStatusResponse> {
  const { data } = await httpClient.post<NightStatusResponse>(
    `/api/night-cycle/${characterId}/return-haven`,
  );
  return data;
}

export async function upgradeHaven(
  characterId: string,
  type: HavenUpgradeType,
): Promise<UpgradeHavenResponse> {
  const { data } = await httpClient.post<UpgradeHavenResponse>(
    `/api/character-vampires/${characterId}/haven/upgrade`,
    { type },
  );
  return data;
}

export async function consumeBloodBag(characterId: string): Promise<ConsumeBloodBagResponse> {
  const { data } = await httpClient.post<ConsumeBloodBagResponse>(
    `/api/character-vampires/${characterId}/haven/consume-blood`,
  );
  return data;
}

export async function hireRetainer(
  characterId: string,
  payload: { retainerId: string; cost: number },
): Promise<HireRetainerResponse> {
  const { data } = await httpClient.post<HireRetainerResponse>(
    `/api/character-vampires/${characterId}/retainers`,
    payload,
  );
  return data;
}

export async function startIdleMission(payload: {
  characterId: string;
  definitionMissionIdleId: string;
}): Promise<ActiveIdleMissionResponse> {
  const { data } = await httpClient.post<ActiveIdleMissionResponse>(
    '/api/missions-idle/start',
    payload,
  );
  return data;
}

export async function resolveIdleMission(
  activeMissionId: string,
): Promise<ResolveIdleMissionResponse> {
  const { data } = await httpClient.post<ResolveIdleMissionResponse>(
    '/api/missions-idle/resolve',
    { activeMissionId },
  );
  return data;
}

export async function cancelIdleMission(
  activeMissionId: string,
): Promise<CancelIdleMissionResponse> {
  const { data } = await httpClient.post<CancelIdleMissionResponse>(
    '/api/missions-idle/cancel',
    { activeMissionId },
  );
  return data;
}

export async function healCharacterInHaven(
  characterId: string,
  method: 'HAVEN_MEND' | 'CLANDESTINE_MEDIC' = 'HAVEN_MEND',
): Promise<{ success: boolean; message: string; character: unknown }> {
  const { data } = await httpClient.post(
    `/api/night-cycle/${characterId}/heal`,
    { method },
  );
  return data;
}
