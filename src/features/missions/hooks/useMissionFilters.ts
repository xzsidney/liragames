import { useMemo, useState } from 'react';
import { categorizeMission } from '@/features/character/model/refugeVisuals';
import type { IdleMissionDefinition } from '@/features/character/types/characterDetail';
import {
  inferMissionPillar,
  type MissionPillar,
} from '@/features/missions/model/missionHelpers';

export type MissionCategoryFilter = 'ALL' | 'HUNT' | 'OPERATION' | 'RECON';
export type MissionPillarFilter = 'ALL' | Exclude<MissionPillar, 'GERAL'>;

export interface MissionCategoryCounts {
  ALL: number;
  HUNT: number;
  OPERATION: number;
  RECON: number;
}

export function useMissionFilters(
  missions: IdleMissionDefinition[],
  options: { excludeRecon?: boolean } = {},
) {
  const { excludeRecon = false } = options;
  const [categoryFilter, setCategoryFilter] = useState<MissionCategoryFilter>('ALL');
  const [pillarFilter, setPillarFilter] = useState<MissionPillarFilter>('ALL');

  const baseMissions = useMemo(() => {
    if (!excludeRecon) return missions;
    return missions.filter((m) => categorizeMission(m.category) !== 'RECON');
  }, [missions, excludeRecon]);

  const counts = useMemo<MissionCategoryCounts>(() => {
    let hunt = 0;
    let operation = 0;
    let recon = 0;
    for (const m of baseMissions) {
      const cat = categorizeMission(m.category);
      if (cat === 'HUNT') hunt += 1;
      else if (cat === 'RECON') recon += 1;
      else operation += 1;
    }
    return {
      ALL: baseMissions.length,
      HUNT: hunt,
      OPERATION: operation,
      RECON: recon,
    };
  }, [baseMissions]);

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
    counts,
    filteredMissions,
  };
}
