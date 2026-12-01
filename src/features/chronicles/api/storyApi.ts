import httpClient from '@/shared/api/httpClient';
import type {
  StoryAdventureProgressResponse,
  StoryAdventureSummary,
  StoryChoiceResponse,
  StoryResetResponse,
} from '@/features/chronicles/types/story';

export async function fetchStoryAdventures(
  characterId: string,
): Promise<StoryAdventureSummary[]> {
  const { data } = await httpClient.get<StoryAdventureSummary[]>('/api/story/adventures', {
    params: { characterId },
  });
  return Array.isArray(data) ? data : [];
}

export async function fetchStoryProgress(
  adventureId: string,
  characterId: string,
): Promise<StoryAdventureProgressResponse> {
  const { data } = await httpClient.get<StoryAdventureProgressResponse>(
    `/api/story/adventures/${adventureId}/progress/${characterId}`,
  );
  return data;
}

export async function submitStoryChoice(payload: {
  characterId: string;
  adventureId: string;
  choiceId: string;
}): Promise<StoryChoiceResponse> {
  const { data } = await httpClient.post<StoryChoiceResponse>(
    '/api/story/adventures/choice',
    payload,
  );
  return data;
}

export async function resetStoryAdventure(payload: {
  characterId: string;
  adventureId: string;
}): Promise<StoryResetResponse> {
  const { data } = await httpClient.post<StoryResetResponse>(
    '/api/story/adventures/reset',
    payload,
  );
  return data;
}
