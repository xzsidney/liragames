import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCharacterVampire,
  fetchAvailableSires,
  fetchCreationPackages,
  fetchDefinitionBackgrounds,
  fetchDefinitionClans,
  fetchDefinitionMeritFlaws,
  fetchDefinitionPredators,
} from '@/features/character-creation/api/creationApi';
import {
  fetchDefinitionAttributes,
  fetchDefinitionDisciplines,
  fetchDefinitionSkills,
  uploadAvatarFile,
} from '@/features/sheet/api/sheetApi';
import { MY_VAMPIRES_QUERY_KEY } from '@/features/vampire/api/vampireApi';

export function useCreationCatalogsQuery() {
  return useQuery({
    queryKey: ['character-creation-catalogs'],
    queryFn: async () => {
      const [
        packages,
        clans,
        predators,
        attributes,
        skills,
        backgrounds,
        meritFlaws,
        disciplines,
      ] = await Promise.all([
        fetchCreationPackages(),
        fetchDefinitionClans(),
        fetchDefinitionPredators(),
        fetchDefinitionAttributes(),
        fetchDefinitionSkills(),
        fetchDefinitionBackgrounds(),
        fetchDefinitionMeritFlaws(),
        fetchDefinitionDisciplines(),
      ]);

      return {
        packages,
        clans,
        predators,
        attributes,
        skills,
        backgrounds,
        meritFlaws,
        disciplines,
      };
    },
    staleTime: 10 * 60_000,
  });
}

export function useAvailableSiresQuery(clanId: string) {
  return useQuery({
    queryKey: ['available-sires', clanId],
    queryFn: () => fetchAvailableSires(clanId),
    enabled: Boolean(clanId),
    staleTime: 5 * 60_000,
  });
}

export function useUploadPortraitMutation() {
  return useMutation({
    mutationFn: uploadAvatarFile,
  });
}

export function useCreateVampireMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCharacterVampire,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}
