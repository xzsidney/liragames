import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { characterQueryKeys } from '@/features/character/hooks/useCharacterGame';
import {
  equipCombatDeck,
  fetchCharacterCombatSkills,
  finishCombatSession,
  startCombatSession,
  unlockCombatSkill,
} from '@/features/combat/api/combatApi';
import type {
  CombatFinishRequest,
  CombatStartRequest,
} from '@/features/combat/types/combatTypes';

export function useCombatSkillsQuery(characterId: string, enabled = true) {
  return useQuery({
    queryKey: ['combatSkills', characterId],
    queryFn: () => fetchCharacterCombatSkills(characterId),
    enabled: Boolean(characterId) && enabled,
  });
}

export function useUnlockCombatSkillMutation(characterId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (combatSkillId: string) =>
      unlockCombatSkill({ characterId, combatSkillId }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['combatSkills', characterId] });
      void qc.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
    },
  });
}

export function useEquipCombatDeckMutation(characterId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (skillIds: string[]) =>
      equipCombatDeck({ characterId, skillIds }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['combatSkills', characterId] });
    },
  });
}

export function useStartCombatMutation() {
  return useMutation({
    mutationFn: (payload: CombatStartRequest) => startCombatSession(payload),
  });
}

export function useFinishCombatMutation(characterId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CombatFinishRequest) => finishCombatSession(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: characterQueryKeys.detail(characterId) });
      void qc.invalidateQueries({ queryKey: characterQueryKeys.activeMission(characterId) });
    },
  });
}
