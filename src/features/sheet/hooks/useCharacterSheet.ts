import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  characterQueryKeys,
  useCharacterDetailQuery,
  useNightStatusQuery,
  useRadarLocationsQuery,
} from '@/features/character/hooks/useCharacterGame';
import { findLocationContext } from '@/features/character/model/radarMapping';
import { extractHavenRetainers } from '@/features/character/model/refugeVisuals';
import {
  buyEquipment,
  deleteCharacter,
  fetchDefinitionAttributes,
  fetchDefinitionDisciplines,
  fetchDefinitionEquipments,
  fetchDefinitionSkills,
  toggleEquipEquipment,
  updateCharacter,
  uploadAvatarFile,
} from '@/features/sheet/api/sheetApi';
import {
  computeHealthCurrent,
  computePillars,
  computeWillpowerCurrent,
  computeXpAvailable,
  countEquippedItems,
  getEquippedItems,
  mergeCanonicalAttributes,
  mergeCanonicalSkills,
  mergeDisciplines,
  validateAvatarFile,
} from '@/features/sheet/model/sheetCalculations';
import type { UpdateCharacterPayload } from '@/features/sheet/types/sheetTypes';
import { MY_VAMPIRES_QUERY_KEY } from '@/features/vampire/api/vampireApi';

export const sheetQueryKeys = {
  definitionAttributes: ['definition-attributes'] as const,
  definitionSkills: ['definition-skills'] as const,
  definitionDisciplines: ['definition-disciplines'] as const,
  definitionEquipments: ['definition-equipments'] as const,
};

/* ===================== Queries de Catálogo ===================== */

export function useDefinitionAttributesQuery() {
  return useQuery({
    queryKey: sheetQueryKeys.definitionAttributes,
    queryFn: fetchDefinitionAttributes,
    staleTime: 1000 * 60 * 30,
  });
}

export function useDefinitionSkillsQuery() {
  return useQuery({
    queryKey: sheetQueryKeys.definitionSkills,
    queryFn: fetchDefinitionSkills,
    staleTime: 1000 * 60 * 30,
  });
}

export function useDefinitionDisciplinesQuery() {
  return useQuery({
    queryKey: sheetQueryKeys.definitionDisciplines,
    queryFn: fetchDefinitionDisciplines,
    staleTime: 1000 * 60 * 30,
  });
}

export function useDefinitionEquipmentsQuery(enabled = true) {
  return useQuery({
    queryKey: sheetQueryKeys.definitionEquipments,
    queryFn: fetchDefinitionEquipments,
    staleTime: 1000 * 60 * 10,
    enabled,
  });
}

/* ===================== Mutações ===================== */

function useInvalidateCharacter(characterId: string) {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
    void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
  };
}

export function useUpdateCharacterMutation(characterId: string) {
  const invalidate = useInvalidateCharacter(characterId);
  return useMutation({
    mutationFn: (payload: UpdateCharacterPayload) => {
      // Proteção do contrato destroy + bulkCreate: nunca enviar coleção vazia.
      const safe: UpdateCharacterPayload = { ...payload };
      if (safe.attributes && safe.attributes.length === 0) delete safe.attributes;
      if (safe.skills && safe.skills.length === 0) delete safe.skills;
      if (safe.disciplines && safe.disciplines.length === 0) delete safe.disciplines;
      return updateCharacter(characterId, safe);
    },
    onSuccess: invalidate,
  });
}

export function useUploadAvatarMutation(characterId: string) {
  const invalidate = useInvalidateCharacter(characterId);
  return useMutation({
    mutationFn: async (file: File) => {
      const validationError = validateAvatarFile(file);
      if (validationError) throw new Error(validationError);
      const { url } = await uploadAvatarFile(file);
      if (!url) throw new Error('O servidor não retornou a URL do retrato.');
      await updateCharacter(characterId, { avatarUrl: url });
      return url;
    },
    onSuccess: invalidate,
  });
}

export function useBuyEquipmentMutation(characterId: string) {
  const invalidate = useInvalidateCharacter(characterId);
  return useMutation({
    mutationFn: (definitionEquipmentId: string) => buyEquipment(characterId, definitionEquipmentId),
    onSuccess: invalidate,
  });
}

export function useToggleEquipMutation(characterId: string) {
  const invalidate = useInvalidateCharacter(characterId);
  return useMutation({
    mutationFn: (definitionEquipmentId: string) =>
      toggleEquipEquipment(characterId, definitionEquipmentId),
    onSuccess: invalidate,
  });
}

export function useDeleteCharacterMutation() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (characterId: string) => deleteCharacter(characterId),
    onSuccess: (_data, characterId) => {
      queryClient.removeQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
      navigate('/vampire', { replace: true });
    },
  });
}

/* ===================== View-Model Composto da Ficha ===================== */

/**
 * Agrega personagem + catálogos + contexto de localização e calcula todos os
 * derivados V5 (sem nenhuma dependência visual). Reutilizável no Modo Livro 4G.
 */
export function useCharacterSheet(characterId: string) {
  const characterQuery = useCharacterDetailQuery(characterId);
  const nightQuery = useNightStatusQuery(characterId);
  const radarQuery = useRadarLocationsQuery(characterId);
  const attributesQuery = useDefinitionAttributesQuery();
  const skillsQuery = useDefinitionSkillsQuery();
  const disciplinesQuery = useDefinitionDisciplinesQuery();

  const character = characterQuery.data ?? null;
  const nightStatus = nightQuery.data ?? null;
  const zones = radarQuery.data;
  const defAttributes = attributesQuery.data;
  const defSkills = skillsQuery.data;
  const defDisciplines = disciplinesQuery.data;

  const sheet = useMemo(() => {
    if (!character) return null;

    const attributes = mergeCanonicalAttributes(character, defAttributes ?? []);
    const skills = mergeCanonicalSkills(character, defSkills ?? []);
    const disciplines = mergeDisciplines(character, defDisciplines ?? []);
    const pillars = computePillars(attributes);
    const xpAvailable = computeXpAvailable(character);

    const radarZones = zones ?? [];
    const currentLocId = nightStatus?.currentLocation?.id ?? character.currentLocationId ?? null;
    const havenLocId = nightStatus?.havenLocation?.id ?? character.Haven?.locationId ?? null;
    const currentCtx = findLocationContext(radarZones, currentLocId);
    const havenCtx = findLocationContext(radarZones, havenLocId);

    const currentLocationName =
      nightStatus?.currentLocation?.name ?? currentCtx?.district.name ?? '—';
    const havenName =
      nightStatus?.havenLocation?.name ??
      character.Haven?.DefinitionLocation?.name ??
      havenCtx?.district.name ??
      'Sem Refúgio';

    const retainers = extractHavenRetainers(character.Haven);

    return {
      attributes,
      skills,
      disciplines,
      pillars,
      xpAvailable,
      healthCurrent: computeHealthCurrent(character),
      willpowerCurrent: computeWillpowerCurrent(character),
      currentLocationName,
      havenName,
      securityLevel: character.Haven?.securityLevel ?? 0,
      luxuryLevel: character.Haven?.luxuryLevel ?? 0,
      hasDriver: retainers.includes('ret_driver'),
      equippedItems: getEquippedItems(character),
      equippedCount: countEquippedItems(character),
    };
  }, [character, nightStatus, zones, defAttributes, defSkills, defDisciplines]);

  return {
    characterQuery,
    character,
    sheet,
    catalogs: {
      definitionDisciplines: defDisciplines ?? [],
      isLoading: attributesQuery.isLoading || skillsQuery.isLoading || disciplinesQuery.isLoading,
    },
  };
}

export type CharacterSheetViewModel = NonNullable<ReturnType<typeof useCharacterSheet>['sheet']>;
