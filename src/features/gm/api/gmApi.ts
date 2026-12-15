import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import httpClient from '@/shared/api/httpClient';
import type {
  ArenaAssetsResponse,
  CompendiumEquipmentItem,
  CompendiumLocation,
  DefinitionArenaItem,
  DefinitionAttributeItem,
  DefinitionClanItem,
  DefinitionDisciplineItem,
  DefinitionSkillItem,
  GmArenasResponse,
  GmMissionIdle,
  GmOverviewResponse,
  GmPlayerSummary,
  GmStoryAdventure,
  GmStoryChoice,
  GmStoryNode,
  GmStoryTheme,
  HunterCatalog,
  MageCatalog,
  PopulationDetailResponse,
  PopulationListResponse,
  WerewolfCatalog,
  WorldDirectorRuleItem,
  WorldDistrictStateItem,
  WorldNewsFeedItem,
  WorldRelationType,
  WorldSpeciesType,
} from '@/features/gm/types/gmTypes';

export const GM_QUERY_KEYS = {
  overview: ['gm-overview'] as const,
  locations: ['gm-locations'] as const,
  arenas: ['gm-arenas'] as const,
  arenaAssets: ['gm-arena-assets'] as const,
  equipments: ['gm-compendium-equipments'] as const,
  populationList: ['gm-population-list'] as const,
  populationDetail: (species?: string, id?: string) =>
    ['gm-population-detail', species, id] as const,
  players: ['gm-players'] as const,
  missions: ['gm-missions-idle'] as const,
  adventures: ['gm-story-adventures'] as const,
  adventureDetail: (id?: string) => ['gm-story-adventure-detail', id] as const,
  themes: ['gm-story-themes'] as const,
  clans: ['def-clans'] as const,
  attributes: ['def-attributes'] as const,
  skills: ['def-skills'] as const,
  disciplines: ['def-disciplines'] as const,
  werewolfCatalog: ['world-catalog-werewolf'] as const,
  hunterCatalog: ['world-catalog-hunter'] as const,
  mageCatalog: ['world-catalog-mage'] as const,
  wdNews: ['gm-wd-news'] as const,
  wdRules: ['gm-wd-rules'] as const,
  wdDistricts: ['gm-wd-districts'] as const,
};

// ==================== UPLOAD DE MÍDIA ====================

export async function uploadGmImage(
  file: File,
  folder: 'characters' | 'stories' | 'arenas' | 'sprites' = 'characters',
): Promise<string> {
  const formData = new FormData();
  formData.append('folder', folder);
  formData.append('avatar', file);

  const { data } = await httpClient.post<{ url: string }>('/api/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.url;
}

// ==================== OVERVIEW & LOCAIS ====================

export function useGmOverviewQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.overview,
    queryFn: async () => {
      const { data } = await httpClient.get<GmOverviewResponse>('/api/gm/dashboard/overview');
      return data;
    },
  });
}

export function useCompendiumLocationsQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.locations,
    queryFn: async () => {
      const { data } = await httpClient.get<CompendiumLocation[]>('/api/gm/compendium/locations');
      return Array.isArray(data) ? data : [];
    },
    staleTime: 5 * 60_000,
  });
}

export function useUpdateCompendiumLocationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: { arenaBackdropUrl?: string | null; description?: string | null };
    }) => {
      const { data } = await httpClient.put<CompendiumLocation>(
        `/api/gm/compendium/locations/${id}`,
        payload,
      );
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.locations });
    },
  });
}

// ==================== CATÁLOGOS DE REGRAS ====================

export function useDefinitionClansQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.clans,
    queryFn: async () => {
      const { data } = await httpClient.get<DefinitionClanItem[]>('/api/definition-clans');
      return Array.isArray(data) ? data : [];
    },
    staleTime: 10 * 60_000,
  });
}

export function useDefinitionAttributesQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.attributes,
    queryFn: async () => {
      const { data } = await httpClient.get<DefinitionAttributeItem[]>(
        '/api/definition-attributes',
      );
      return Array.isArray(data) ? data : [];
    },
    staleTime: 10 * 60_000,
  });
}

export function useDefinitionSkillsQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.skills,
    queryFn: async () => {
      const { data } = await httpClient.get<DefinitionSkillItem[]>('/api/definition-skills');
      return Array.isArray(data) ? data : [];
    },
    staleTime: 10 * 60_000,
  });
}

export function useDefinitionDisciplinesQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.disciplines,
    queryFn: async () => {
      const { data } = await httpClient.get<DefinitionDisciplineItem[]>(
        '/api/definition-disciplines',
      );
      return Array.isArray(data) ? data : [];
    },
    staleTime: 10 * 60_000,
  });
}

export function useWerewolfCatalogQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.werewolfCatalog,
    queryFn: async () => {
      const { data } = await httpClient.get<WerewolfCatalog>('/api/world/catalogs/werewolf');
      return data;
    },
    staleTime: 10 * 60_000,
  });
}

export function useHunterCatalogQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.hunterCatalog,
    queryFn: async () => {
      const { data } = await httpClient.get<HunterCatalog>('/api/world/catalogs/hunter');
      return data;
    },
    staleTime: 10 * 60_000,
  });
}

export function useMageCatalogQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.mageCatalog,
    queryFn: async () => {
      const { data } = await httpClient.get<MageCatalog>('/api/world/catalogs/mage');
      return data;
    },
    staleTime: 10 * 60_000,
  });
}

// ==================== POPULAÇÃO MULTI-ESPÉCIE ====================

export function usePopulationListQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.populationList,
    queryFn: async () => {
      const { data } = await httpClient.get<PopulationListResponse>('/api/gm/population');
      return data;
    },
  });
}

export function usePopulationDetailQuery(
  species?: WorldSpeciesType | null,
  id?: string | null,
) {
  return useQuery({
    queryKey: GM_QUERY_KEYS.populationDetail(species ?? undefined, id ?? undefined),
    queryFn: async () => {
      const { data } = await httpClient.get<PopulationDetailResponse>(
        `/api/gm/population/${species}/${id}`,
      );
      return data;
    },
    enabled: Boolean(species && id),
  });
}

export function useCreatePopulationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      species,
      payload,
    }: {
      species: WorldSpeciesType;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await httpClient.post<PopulationDetailResponse>(
        `/api/gm/population/${species}`,
        payload,
      );
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.populationList });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.overview });
    },
  });
}

export function useUpdatePopulationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      species,
      id,
      payload,
    }: {
      species: WorldSpeciesType;
      id: string;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await httpClient.put<PopulationDetailResponse>(
        `/api/gm/population/${species}/${id}`,
        payload,
      );
      return data;
    },
    onSuccess: (updated, variables) => {
      queryClient.setQueryData(
        GM_QUERY_KEYS.populationDetail(variables.species, variables.id),
        updated,
      );
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.populationList });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.overview });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.players });
    },
  });
}

export function useDeletePopulationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      species,
      id,
    }: {
      species: WorldSpeciesType;
      id: string;
    }) => {
      await httpClient.delete(`/api/gm/population/${species}/${id}`);
    },
    onSuccess: (_res, variables) => {
      queryClient.removeQueries({
        queryKey: GM_QUERY_KEYS.populationDetail(variables.species, variables.id),
      });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.populationList });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.overview });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.players });
    },
  });
}

export function useCreateRelationshipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      sourceType: WorldSpeciesType;
      sourceId: string;
      targetType: WorldSpeciesType;
      targetId: string;
      relationType: WorldRelationType;
      affinity?: number;
      notesJson?: Record<string, unknown> | null;
    }) => {
      const { data } = await httpClient.post('/api/gm/population/relationships', payload);
      return data;
    },
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({
        queryKey: GM_QUERY_KEYS.populationDetail(vars.sourceType, vars.sourceId),
      });
      void queryClient.invalidateQueries({
        queryKey: GM_QUERY_KEYS.populationDetail(vars.targetType, vars.targetId),
      });
    },
  });
}

export function useDeleteRelationshipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      relationshipId,
    }: {
      relationshipId: string;
      species: WorldSpeciesType;
      entityId: string;
    }) => {
      await httpClient.delete(`/api/gm/population/relationships/${relationshipId}`);
    },
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({
        queryKey: GM_QUERY_KEYS.populationDetail(vars.species, vars.entityId),
      });
    },
  });
}

// ==================== JOGADORES ====================

export function useGmPlayersQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.players,
    queryFn: async () => {
      const { data } = await httpClient.get<GmPlayerSummary[]>('/api/gm/players');
      return Array.isArray(data) ? data : [];
    },
  });
}

export function useGrantPlayerLocationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      characterId,
      locationId,
      status,
    }: {
      characterId: string;
      locationId: string;
      status: 'RUMOR' | 'DISCOVERED';
    }) => {
      const { data } = await httpClient.post(`/api/gm/players/${characterId}/locations`, {
        locationId,
        status,
      });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.players });
    },
  });
}

// ==================== MISSÕES AFK ====================

export function useGmMissionsQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.missions,
    queryFn: async () => {
      const { data } = await httpClient.get<GmMissionIdle[]>('/api/gm/missions-idle');
      return Array.isArray(data) ? data : [];
    },
  });
}

export function useCreateGmMissionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { data } = await httpClient.post<GmMissionIdle>('/api/gm/missions-idle', payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.missions });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.overview });
    },
  });
}

export function useUpdateGmMissionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await httpClient.put<GmMissionIdle>(
        `/api/gm/missions-idle/${id}`,
        payload,
      );
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.missions });
    },
  });
}

export function useDeleteGmMissionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await httpClient.delete(`/api/gm/missions-idle/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.missions });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.overview });
    },
  });
}

export function useCreateMissionActionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      missionId,
      payload,
    }: {
      missionId: string;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await httpClient.post(
        `/api/gm/missions-idle/${missionId}/actions`,
        payload,
      );
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.missions });
    },
  });
}

export function useUpdateMissionActionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      actionId,
      payload,
    }: {
      actionId: string;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await httpClient.put(
        `/api/gm/missions-idle/actions/${actionId}`,
        payload,
      );
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.missions });
    },
  });
}

export function useDeleteMissionActionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (actionId: string) => {
      await httpClient.delete(`/api/gm/missions-idle/actions/${actionId}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.missions });
    },
  });
}

// ==================== CRÔNICAS SOLO ====================

export function useGmAdventuresQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.adventures,
    queryFn: async () => {
      const { data } = await httpClient.get<GmStoryAdventure[]>('/api/gm/story/adventures');
      return Array.isArray(data) ? data : [];
    },
  });
}

export function useGmAdventureDetailQuery(adventureId?: string | null) {
  return useQuery({
    queryKey: GM_QUERY_KEYS.adventureDetail(adventureId ?? undefined),
    queryFn: async () => {
      const { data } = await httpClient.get<GmStoryAdventure>(
        `/api/gm/story/adventures/${adventureId}`,
      );
      return data;
    },
    enabled: Boolean(adventureId),
  });
}

export function useGmStoryThemesQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.themes,
    queryFn: async () => {
      const { data } = await httpClient.get<GmStoryTheme[]>('/api/gm/story/themes');
      return Array.isArray(data) ? data : [];
    },
    staleTime: 5 * 60_000,
  });
}

export function useCreateAdventureMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      title: string;
      description?: string;
      maxCompletions?: number | null;
      exclusiveGroup?: string | null;
    }) => {
      const { data } = await httpClient.post<GmStoryAdventure>(
        '/api/gm/story/adventures',
        payload,
      );
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.adventures });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.overview });
    },
  });
}

export function useUpdateAdventureMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await httpClient.put<GmStoryAdventure>(
        `/api/gm/story/adventures/${id}`,
        payload,
      );
      return data;
    },
    onSuccess: (_res, vars) => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.adventures });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.adventureDetail(vars.id) });
    },
  });
}

export function useDeleteAdventureMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await httpClient.delete(`/api/gm/story/adventures/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.adventures });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.overview });
    },
  });
}

export function useCreateStoryNodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { data } = await httpClient.post<GmStoryNode>('/api/gm/story/nodes', payload);
      return data;
    },
    onSuccess: (node) => {
      void queryClient.invalidateQueries({
        queryKey: GM_QUERY_KEYS.adventureDetail(node.adventureId),
      });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.adventures });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.overview });
    },
  });
}

export function useUpdateStoryNodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      adventureId: string;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await httpClient.put<GmStoryNode>(`/api/gm/story/nodes/${id}`, payload);
      return data;
    },
    onSuccess: (_res, vars) => {
      void queryClient.invalidateQueries({
        queryKey: GM_QUERY_KEYS.adventureDetail(vars.adventureId),
      });
    },
  });
}



export function useDeleteStoryNodeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string; adventureId: string }) => {
      await httpClient.delete(`/api/gm/story/nodes/${id}`);
    },
    onSuccess: (_res, vars) => {
      void queryClient.invalidateQueries({
        queryKey: GM_QUERY_KEYS.adventureDetail(vars.adventureId),
      });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.adventures });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.overview });
    },
  });
}

export function useCreateStoryChoiceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      payload,
    }: {
      adventureId: string;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await httpClient.post<GmStoryChoice>('/api/gm/story/choices', payload);
      return data;
    },
    onSuccess: (_res, vars) => {
      void queryClient.invalidateQueries({
        queryKey: GM_QUERY_KEYS.adventureDetail(vars.adventureId),
      });
    },
  });
}



export function useUpdateStoryChoiceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      adventureId: string;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await httpClient.put<GmStoryChoice>(
        `/api/gm/story/choices/${id}`,
        payload,
      );
      return data;
    },
    onSuccess: (_res, vars) => {
      void queryClient.invalidateQueries({
        queryKey: GM_QUERY_KEYS.adventureDetail(vars.adventureId),
      });
    },
  });
}



export function useDeleteStoryChoiceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string; adventureId: string }) => {
      await httpClient.delete(`/api/gm/story/choices/${id}`);
    },
    onSuccess: (_res, vars) => {
      void queryClient.invalidateQueries({
        queryKey: GM_QUERY_KEYS.adventureDetail(vars.adventureId),
      });
    },
  });
}



// ==================== COMPÊNDIO DE EQUIPAMENTOS ====================

export function useCompendiumEquipmentsQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.equipments,
    queryFn: async () => {
      const { data } = await httpClient.get<CompendiumEquipmentItem[]>('/api/gm/compendium/equipments');
      return Array.isArray(data) ? data : [];
    },
    staleTime: 10 * 60_000,
  });
}

// ==================== WORLD DIRECTOR (GM) ====================

export function useGmWorldDirectorNewsQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.wdNews,
    queryFn: async () => {
      const { data } = await httpClient.get<WorldNewsFeedItem[]>('/api/world/news?limit=50');
      return Array.isArray(data) ? data : [];
    },
  });
}

export function useGmPublishNewsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      channel: string;
      severity: string;
      districtId?: string | null;
      headline: string;
      body: string;
      expiresInHours?: number;
    }) => {
      const { data } = await httpClient.post<WorldNewsFeedItem>('/api/gm/world-director/news', payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.wdNews });
    },
  });
}

export function useGmDeleteNewsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await httpClient.delete(`/api/gm/world-director/news/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.wdNews });
    },
  });
}

export function useGmWorldDirectorRulesQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.wdRules,
    queryFn: async () => {
      const { data } = await httpClient.get<WorldDirectorRuleItem[]>('/api/gm/world-director/rules');
      return Array.isArray(data) ? data : [];
    },
  });
}

export function useGmCreateRuleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { data } = await httpClient.post<WorldDirectorRuleItem>('/api/gm/world-director/rules', payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.wdRules });
    },
  });
}

export function useGmUpdateRuleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Record<string, unknown> }) => {
      const { data } = await httpClient.put<WorldDirectorRuleItem>(`/api/gm/world-director/rules/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.wdRules });
    },
  });
}

export function useGmDeleteRuleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await httpClient.delete(`/api/gm/world-director/rules/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.wdRules });
    },
  });
}

export function useGmWorldDirectorDistrictsQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.wdDistricts,
    queryFn: async () => {
      const { data } = await httpClient.get<WorldDistrictStateItem[]>('/api/gm/world-director/districts');
      return Array.isArray(data) ? data : [];
    },
  });
}

export function useGmUpdateDistrictStateMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      districtId,
      payload,
    }: {
      districtId: string;
      payload: { heatLevel?: number; scarcity?: number };
    }) => {
      const { data } = await httpClient.put<WorldDistrictStateItem>(
        `/api/gm/world-director/districts/${districtId}`,
        payload,
      );
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.wdDistricts });
    },
  });
}

export function useGmRunMaintenanceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await httpClient.post<{
        expiredTags: number;
        cooledDistricts: number;
        repopulatedMortals: number;
      }>('/api/gm/world-director/maintenance');
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.wdDistricts });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.populationList });
    },
  });
}

// ==================== ARENAS MODULARES & SPRITES ====================

export function useGmArenasQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.arenas,
    queryFn: async () => {
      const { data } = await httpClient.get<GmArenasResponse>('/api/gm/arenas');
      return data;
    },
  });
}

export function useGmArenaAssetsQuery() {
  return useQuery({
    queryKey: GM_QUERY_KEYS.arenaAssets,
    queryFn: async () => {
      const { data } = await httpClient.get<ArenaAssetsResponse>('/api/gm/arenas/assets');
      return data;
    },
  });
}

export function useCreateGmArenaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<DefinitionArenaItem>) => {
      const { data } = await httpClient.post<DefinitionArenaItem>('/api/gm/arenas', payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.arenas });
    },
  });
}

export function useUpdateGmArenaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<DefinitionArenaItem>;
    }) => {
      const { data } = await httpClient.put<DefinitionArenaItem>(`/api/gm/arenas/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.arenas });
    },
  });
}

export function useDeleteGmArenaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await httpClient.delete(`/api/gm/arenas/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.arenas });
    },
  });
}

export function useBindGmArenaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      targetType: 'LOCATION' | 'MISSION_ACTION' | 'STORY_CHOICE';
      targetId: string;
      arenaId: string | null;
    }) => {
      const { data } = await httpClient.patch('/api/gm/arenas/bind', payload);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.arenas });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.locations });
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.missions });
    },
  });
}

export function useUpdateNpcCombatSpriteMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      species,
      id,
      combatSpriteUrl,
    }: {
      species: WorldSpeciesType;
      id: string;
      combatSpriteUrl: string | null;
    }) => {
      const { data } = await httpClient.patch(`/api/gm/arenas/npc/${species}/${id}/sprite`, {
        combatSpriteUrl,
      });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: GM_QUERY_KEYS.populationList });
    },
  });
}
