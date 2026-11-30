import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import httpClient from '@/shared/api/httpClient';
import type {
  AwakenVampireResponse,
  VampireCharacterSummary,
} from '@/features/vampire/types/vampire';
import { useAuthStore } from '@/stores/authStore';

export const MY_VAMPIRES_QUERY_KEY = ['my-vampires'] as const;

export async function fetchMyVampires(): Promise<VampireCharacterSummary[]> {
  const { data } = await httpClient.get<VampireCharacterSummary[]>(
    '/api/character-vampires/my-characters',
  );
  return Array.isArray(data) ? data : [];
}

export async function deleteVampire(id: string): Promise<void> {
  await httpClient.delete(`/api/character-vampires/${id}`);
}

export async function awakenVampire(id: string): Promise<AwakenVampireResponse> {
  const { data } = await httpClient.post<AwakenVampireResponse>(
    `/api/character-vampires/${id}/awaken`,
  );
  return data;
}

export function useMyVampiresQuery() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: [...MY_VAMPIRES_QUERY_KEY, userId],
    queryFn: fetchMyVampires,
    enabled: Boolean(isAuthenticated && userId),
  });
}

export function useDeleteVampireMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteVampire,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}

export function useAwakenVampireMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: awakenVampire,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_VAMPIRES_QUERY_KEY });
    },
  });
}
