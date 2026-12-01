import { useMutation, useQueryClient } from '@tanstack/react-query';
import { characterQueryKeys } from '@/features/character/hooks/useCharacterGame';
import { MY_VAMPIRES_QUERY_KEY } from '@/features/vampire/api/vampireApi';
import httpClient from '@/shared/api/httpClient';

export interface EstablishInitialHavenPayload {
  locationId: string;
  refugeTypeId: 'rua' | 'esgoto' | 'mata' | 'galpao' | 'kitnet';
}

export interface EstablishInitialHavenResponse {
  message: string;
  characterMoney: number;
  location: { id: string; name: string };
}

export async function establishInitialHaven(
  characterId: string,
  payload: EstablishInitialHavenPayload,
): Promise<EstablishInitialHavenResponse> {
  const { data } = await httpClient.post<EstablishInitialHavenResponse>(
    `/api/character-vampires/${characterId}/haven`,
    payload,
  );
  return data;
}

export function useEstablishInitialHavenMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: EstablishInitialHavenPayload) =>
      establishInitialHaven(characterId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.radarLocations(characterId) });
    },
  });
}
