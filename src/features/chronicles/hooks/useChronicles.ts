import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { characterQueryKeys } from '@/features/character/hooks/useCharacterGame';
import {
  fetchStoryAdventures,
  fetchStoryProgress,
  resetStoryAdventure,
  submitStoryChoice,
} from '@/features/chronicles/api/storyApi';
import type { StoryAdventureProgressResponse } from '@/features/chronicles/types/story';
import { MY_VAMPIRES_QUERY_KEY } from '@/features/vampire/api/vampireApi';

export const storyQueryKeys = {
  adventures: (characterId: string) => ['storyAdventures', characterId] as const,
  progress: (adventureId: string, characterId: string) =>
    ['storyProgress', adventureId, characterId] as const,
};

export function useStoryAdventuresQuery(characterId: string | undefined) {
  return useQuery({
    queryKey: storyQueryKeys.adventures(characterId ?? ''),
    queryFn: () => fetchStoryAdventures(characterId!),
    enabled: Boolean(characterId),
  });
}

export function useStoryProgressQuery(
  adventureId: string | null | undefined,
  characterId: string | undefined,
) {
  return useQuery({
    queryKey: storyQueryKeys.progress(adventureId ?? '', characterId ?? ''),
    queryFn: () => fetchStoryProgress(adventureId!, characterId!),
    enabled: Boolean(adventureId && characterId),
  });
}

export function useStoryChoiceMutation(characterId: string, adventureId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (choiceId: string) =>
      submitStoryChoice({ characterId, adventureId, choiceId }),
    onSuccess: (data) => {
      queryClient.setQueryData<StoryAdventureProgressResponse | undefined>(
        storyQueryKeys.progress(adventureId, characterId),
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            progress: data.progress ?? prev.progress,
            currentNode: data.newNode ?? prev.currentNode,
          };
        },
      );
      void queryClient.invalidateQueries({
        queryKey: storyQueryKeys.adventures(characterId),
      });
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.detail(characterId),
      });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.activities(characterId),
      });
    },
  });
}

export function useResetStoryMutation(characterId: string, adventureId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (targetAdventureId?: string) =>
      resetStoryAdventure({
        characterId,
        adventureId: targetAdventureId ?? adventureId,
      }),
    onSuccess: (data, targetAdventureId) => {
      const resolvedId = targetAdventureId ?? adventureId;
      queryClient.setQueryData<StoryAdventureProgressResponse | undefined>(
        storyQueryKeys.progress(resolvedId, characterId),
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            progress: data.progress ?? prev.progress,
            currentNode: data.currentNode ?? prev.currentNode,
          };
        },
      );
      void queryClient.invalidateQueries({
        queryKey: storyQueryKeys.progress(resolvedId, characterId),
      });
      void queryClient.invalidateQueries({
        queryKey: storyQueryKeys.adventures(characterId),
      });
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.detail(characterId),
      });
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
      void queryClient.invalidateQueries({
        queryKey: characterQueryKeys.activities(characterId),
      });
    },
  });
}
