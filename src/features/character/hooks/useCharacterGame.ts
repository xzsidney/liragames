import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  awakenNewNight,
  cancelIdleMission,
  consumeBloodBag,
  fetchActiveMission,
  fetchAvailableMissions,
  fetchCharacterActivities,
  fetchCharacterDetail,
  fetchCharacterStatusTags,
  fetchNightStatus,
  fetchRadarLocations,
  hireRetainer,
  healCharacterInHaven,
  resolveIdleMission,
  returnToHaven,
  startIdleMission,
  upgradeHaven,
} from '@/features/character/api/characterGameApi';
import type { HavenUpgradeType } from '@/features/character/types/characterDetail';
import { MY_VAMPIRES_QUERY_KEY } from '@/features/vampire/api/vampireApi';

export const characterQueryKeys = {
  detail: (characterId: string) => ['character-detail', characterId] as const,
  nightStatus: (characterId: string) => ['night-status', characterId] as const,
  radarLocations: (characterId: string) => ['radar-locations', characterId] as const,
  availableMissions: (characterId?: string, discoveredOnly?: boolean, category?: string) =>
    [
      'available-idle-missions',
      characterId ?? 'all',
      discoveredOnly ? 'discovered' : 'all',
      category ?? 'all',
    ] as const,
  activeMission: (characterId: string) => ['active-idle-mission', characterId] as const,
  activities: (characterId: string) => ['character-activities', characterId] as const,
  statusTags: (characterId: string) => ['character-status-tags', characterId] as const,
};

export function useCharacterDetailQuery(characterId: string | undefined) {
  return useQuery({
    queryKey: characterQueryKeys.detail(characterId ?? ''),
    queryFn: () => fetchCharacterDetail(characterId!),
    enabled: Boolean(characterId),
  });
}

export function useNightStatusQuery(characterId: string | undefined) {
  return useQuery({
    queryKey: characterQueryKeys.nightStatus(characterId ?? ''),
    queryFn: () => fetchNightStatus(characterId!),
    enabled: Boolean(characterId),
  });
}

export function useRadarLocationsQuery(characterId: string | undefined) {
  return useQuery({
    queryKey: characterQueryKeys.radarLocations(characterId ?? ''),
    queryFn: () => fetchRadarLocations(characterId!),
    enabled: Boolean(characterId),
    staleTime: 60_000,
  });
}

export function useAvailableMissionsQuery(params?: {
  characterId?: string;
  discoveredOnly?: boolean;
  category?: string;
}) {
  return useQuery({
    queryKey: characterQueryKeys.availableMissions(
      params?.characterId,
      params?.discoveredOnly,
      params?.category,
    ),
    queryFn: () => fetchAvailableMissions(params),
    staleTime: 60_000,
  });
}

export function useActiveMissionQuery(characterId: string | undefined) {
  return useQuery({
    queryKey: characterQueryKeys.activeMission(characterId ?? ''),
    queryFn: () => fetchActiveMission(characterId!),
    enabled: Boolean(characterId),
    refetchInterval: (query) => {
      const mission = query.state.data;
      if (
        mission &&
        mission.status === 'IN_PROGRESS' &&
        !mission.readyToResolve &&
        !mission.isPausedBySunHazard
      ) {
        return 5000;
      }
      return false;
    },
  });
}

export function useCharacterActivitiesQuery(characterId: string | undefined) {
  return useQuery({
    queryKey: characterQueryKeys.activities(characterId ?? ''),
    queryFn: () => fetchCharacterActivities(characterId!),
    enabled: Boolean(characterId),
  });
}

export function useCharacterStatusTagsQuery(characterId: string | undefined) {
  return useQuery({
    queryKey: characterQueryKeys.statusTags(characterId ?? ''),
    queryFn: () => fetchCharacterStatusTags(characterId!),
    enabled: Boolean(characterId),
    staleTime: 30_000,
  });
}

export function useAwakenNewNightMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => awakenNewNight(characterId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.activeMission(characterId),
      });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}

export function useReturnToHavenMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => returnToHaven(characterId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.activeMission(characterId),
      });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}

export function useUpgradeHavenMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (type: HavenUpgradeType) => upgradeHaven(characterId, type),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}

export function useConsumeBloodBagMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => consumeBloodBag(characterId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}

export function useHireRetainerMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { retainerId: string; cost: number }) =>
      hireRetainer(characterId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}

export function useStartIdleMissionMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (definitionMissionIdleId: string) =>
      startIdleMission({ characterId, definitionMissionIdleId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.activeMission(characterId),
      });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
    },
  });
}

export function useResolveIdleMissionMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (activeMissionId: string) => resolveIdleMission(activeMissionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.activeMission(characterId),
      });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.activities(characterId) });
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.radarLocations(characterId),
      });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.statusTags(characterId) });
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.availableMissions(characterId, true),
      });
      void queryClient.invalidateQueries({ queryKey: ['world-director-news'] });
      void queryClient.invalidateQueries({ queryKey: ['world-director-districts-state'] });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}

export function useCancelIdleMissionMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (activeMissionId: string) => cancelIdleMission(activeMissionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.activeMission(characterId),
      });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
    },
  });
}

export function useHealInHavenMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (method: 'HAVEN_MEND' | 'CLANDESTINE_MEDIC' = 'HAVEN_MEND') =>
      healCharacterInHaven(characterId, method),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}
