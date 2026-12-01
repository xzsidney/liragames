import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import {
  characterQueryKeys,
  useActiveMissionQuery,
  useAwakenNewNightMutation,
  useCancelIdleMissionMutation,
  useResolveIdleMissionMutation,
  useReturnToHavenMutation,
  useStartIdleMissionMutation,
} from '@/features/character/hooks/useCharacterGame';
import {
  bookHotelShelter,
  calculateTransit,
  executeTravel,
  huntSewerRats,
  startExploreRun,
  startReconMission,
  takeEmergencyShelter,
} from '@/features/map/api/mapApi';
import type {
  EmergencyShelterType,
  HotelTierStars,
  TransitModeId,
} from '@/features/map/types/mapTypes';
import { MY_VAMPIRES_QUERY_KEY } from '@/features/vampire/api/vampireApi';

export const mapQueryKeys = {
  transit: (
    fromLocationId: string | null,
    toLocationId: string | null,
    characterId?: string | null,
  ) =>
    [
      'map-transit',
      fromLocationId ?? 'none',
      toLocationId ?? 'none',
      characterId ?? 'anon',
    ] as const,
};

export function invalidateMapQueries(queryClient: QueryClient, characterId: string): void {
  void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
  void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
  void queryClient.invalidateQueries({ queryKey: characterQueryKeys.radarLocations(characterId) });
  void queryClient.invalidateQueries({ queryKey: characterQueryKeys.activeMission(characterId) });
  void queryClient.invalidateQueries({ queryKey: characterQueryKeys.activities(characterId) });
  void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
}

export function useTransitQuery(
  fromLocationId: string | null | undefined,
  toLocationId: string | null | undefined,
  characterId?: string | null,
  enabled = true,
) {
  return useQuery({
    queryKey: mapQueryKeys.transit(
      fromLocationId ?? null,
      toLocationId ?? null,
      characterId ?? null,
    ),
    queryFn: () =>
      calculateTransit(
        fromLocationId ?? null,
        toLocationId!,
        characterId ?? undefined,
      ),
    enabled: Boolean(enabled && toLocationId),
    staleTime: 30_000,
  });
}

export function useTravelMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { toLocationId: string; modeId: TransitModeId }) =>
      executeTravel(characterId, payload),
    onSuccess: (res) => {
      if (res.nightStatus) {
        queryClient.setQueryData(
          characterQueryKeys.nightStatus(characterId),
          res.nightStatus,
        );
      }
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.nightStatus(characterId) });
      void queryClient.invalidateQueries({ queryKey: characterQueryKeys.radarLocations(characterId) });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}

export function useStartReconMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (locationId: string) => startReconMission(locationId, characterId),
    onSuccess: () => {
      invalidateMapQueries(queryClient, characterId);
    },
  });
}

export function useStartExploreRunMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (locationId: string) => startExploreRun(locationId, characterId),
    onSuccess: () => {
      invalidateMapQueries(queryClient, characterId);
    },
  });
}

export function useBookHotelMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (stars: HotelTierStars) => bookHotelShelter(characterId, stars),
    onSuccess: () => {
      invalidateMapQueries(queryClient, characterId);
    },
  });
}

export function useHuntSewerRatsMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => huntSewerRats(characterId),
    onSuccess: () => {
      invalidateMapQueries(queryClient, characterId);
    },
  });
}

export function useEmergencyShelterMutation(characterId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (shelterType: EmergencyShelterType) =>
      takeEmergencyShelter(characterId, shelterType),
    onSuccess: () => {
      invalidateMapQueries(queryClient, characterId);
    },
  });
}

export {
  useActiveMissionQuery,
  useAwakenNewNightMutation,
  useCancelIdleMissionMutation,
  useResolveIdleMissionMutation,
  useReturnToHavenMutation,
  useStartIdleMissionMutation,
};
