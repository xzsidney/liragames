import { useMemo, useState } from 'react';
import { categorizeMission } from '@/features/character/model/refugeVisuals';
import type { IdleMissionDefinition } from '@/features/character/types/characterDetail';
import {
  inferMissionPillar,
  type MissionPillar,
} from '@/features/missions/model/missionHelpers';

export type MissionCategoryFilter = 'ALL' | 'HUNT' | 'OPERATION';
export type MissionPillarFilter = 'ALL' | Exclude<MissionPillar, 'GERAL'>;

export function useMissionFilters(
  missions: IdleMissionDefinition[],
  options: { excludeRecon?: boolean } = {},
) {
  const { excludeRecon = true } = options;
  const [categoryFilter, setCategoryFilter] = useState<MissionCategoryFilter>('ALL');
  const [pillarFilter, setPillarFilter] = useState<MissionPillarFilter>('ALL');

  const baseMissions = useMemo(() => {
    if (!excludeRecon) return missions;
    return missions.filter((m) => categorizeMission(m.category) !== 'RECON');
  }, [missions, excludeRecon]);

  const filteredMissions = useMemo(() => {
    return baseMissions.filter((mission) => {
      if (categoryFilter !== 'ALL' && categorizeMission(mission.category) !== categoryFilter) {
        return false;
      }
      if (pillarFilter !== 'ALL' && inferMissionPillar(mission) !== pillarFilter) {
        return false;
      }
      return true;
    });
  }, [baseMissions, categoryFilter, pillarFilter]);

  return {
    categoryFilter,
    setCategoryFilter,
    pillarFilter,
    setPillarFilter,
    baseMissions,
    filteredMissions,
  };
}
