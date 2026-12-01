import httpClient from '@/shared/api/httpClient';
import type {
  CreatedVampireResponse,
  CreateVampirePayload,
  CreationPackage,
  DefinitionBackground,
  DefinitionClan,
  DefinitionMeritFlaw,
  DefinitionPredator,
  SireOption,
} from '@/features/character-creation/types/creationTypes';

export async function fetchCreationPackages(): Promise<CreationPackage[]> {
  const { data } = await httpClient.get<CreationPackage[]>('/api/creation-packages');
  return Array.isArray(data) ? data : [];
}

export async function fetchDefinitionClans(): Promise<DefinitionClan[]> {
  const { data } = await httpClient.get<DefinitionClan[]>('/api/definition-clans');
  return Array.isArray(data) ? data : [];
}

export async function fetchDefinitionPredators(): Promise<DefinitionPredator[]> {
  const { data } = await httpClient.get<DefinitionPredator[]>('/api/definition-predators');
  return Array.isArray(data) ? data : [];
}

export async function fetchDefinitionBackgrounds(): Promise<DefinitionBackground[]> {
  const { data } = await httpClient.get<DefinitionBackground[]>('/api/definition-backgrounds');
  return Array.isArray(data) ? data : [];
}

export async function fetchDefinitionMeritFlaws(): Promise<DefinitionMeritFlaw[]> {
  const { data } = await httpClient.get<DefinitionMeritFlaw[]>('/api/definition-merit-flaws');
  return Array.isArray(data) ? data : [];
}

export async function fetchAvailableSires(clanId: string): Promise<SireOption[]> {
  const { data } = await httpClient.get<SireOption[]>('/api/character-vampires/sires', {
    params: { clanId },
  });
  return Array.isArray(data) ? data : [];
}

export async function createCharacterVampire(
  payload: CreateVampirePayload,
): Promise<CreatedVampireResponse> {
  const { data } = await httpClient.post<CreatedVampireResponse>(
    '/api/character-vampires',
    payload,
  );
  return data;
}
