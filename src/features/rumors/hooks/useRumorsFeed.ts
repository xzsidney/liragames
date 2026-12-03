import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  useCharacterActivitiesQuery,
  useCharacterDetailQuery,
  useCharacterStatusTagsQuery,
  useNightStatusQuery,
  useRadarLocationsQuery,
} from '@/features/character/hooks/useCharacterGame';
import {
  buildRumorsFeed,
  fetchRealWorldDistrictsState,
  fetchRealWorldNews,
} from '@/features/rumors/api/rumorsAdapter';
import type { NewsChannel, NewsSeverity } from '@/features/rumors/types/rumors';

export function useRumorsFeed(characterId: string) {
  const [channelFilter, setChannelFilter] = useState<'ALL' | NewsChannel>('ALL');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | NewsSeverity>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const characterQuery = useCharacterDetailQuery(characterId);
  const nightQuery = useNightStatusQuery(characterId);
  const radarQuery = useRadarLocationsQuery(characterId);
  const activitiesQuery = useCharacterActivitiesQuery(characterId);
  const tagsQuery = useCharacterStatusTagsQuery(characterId);
  const worldNewsQuery = useQuery({
    queryKey: ['world-director-news'],
    queryFn: fetchRealWorldNews,
    staleTime: 30_000,
  });
  const districtsStateQuery = useQuery({
    queryKey: ['world-director-districts-state'],
    queryFn: fetchRealWorldDistrictsState,
    staleTime: 30_000,
  });

  const character = characterQuery.data ?? null;
  const nightStatus = nightQuery.data ?? null;
  const zones = radarQuery.data ?? [];
  const activities = activitiesQuery.data ?? [];

  const feedSnapshot = useMemo(
    () =>
      buildRumorsFeed({
        activities,
        character,
        apiNews: worldNewsQuery.data,
        apiTags: tagsQuery.data,
        districtStates: districtsStateQuery.data,
      }),
    [activities, character, worldNewsQuery.data, tagsQuery.data, districtsStateQuery.data],
  );

  const filteredNews = useMemo(() => {
    const queryNorm = searchQuery.trim().toLowerCase();

    return feedSnapshot.news.filter((item) => {
      if (channelFilter !== 'ALL' && item.channel !== channelFilter) return false;
      if (severityFilter !== 'ALL' && item.severity !== severityFilter) return false;
      if (queryNorm) {
        const haystack = [
          item.headline,
          item.body,
          item.districtName ?? '',
          ...(item.tags ?? []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(queryNorm)) return false;
      }
      return true;
    });
  }, [feedSnapshot.news, channelFilter, severityFilter, searchQuery]);

  const mapStats = useMemo(() => {
    let discovered = 0;
    let total = 0;
    for (const z of zones) {
      for (const d of z.children ?? []) {
        total += 1;
        if (d.knownStatus === 'DISCOVERED') {
          discovered += 1;
        }
      }
    }
    return {
      discovered,
      total: total > 0 ? total : 48,
    };
  }, [zones]);

  return {
    character,
    nightStatus,
    zones,
    feedSnapshot,
    filteredNews,
    mapStats,
    channelFilter,
    setChannelFilter,
    severityFilter,
    setSeverityFilter,
    searchQuery,
    setSearchQuery,
    isLoading:
      characterQuery.isLoading ||
      activitiesQuery.isLoading ||
      worldNewsQuery.isLoading ||
      tagsQuery.isLoading,
  };
}
