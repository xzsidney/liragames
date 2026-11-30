import { parseJsonSafe } from '@/features/character/model/refugeVisuals';
import type {
  CharacterDetail,
  RadarLocationNode,
} from '@/features/character/types/characterDetail';

/**
 * Replica a tabela de conversão de dificuldade -> horas noturnas do NightCycleService.
 */
export function getMissionInGameMinutesEstimate(baseDifficulty = 5): number {
  if (baseDifficulty <= 3) return 60;
  if (baseDifficulty <= 5) return 120;
  if (baseDifficulty === 6) return 180;
  if (baseDifficulty <= 9) return 300;
  return 600;
}

export function formatInGameDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  if (safe < 60) return `${safe} min`;
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  return mins === 0 ? `${hours}h` : `${hours}h${String(mins).padStart(2, '0')}`;
}

const DIFFICULTY_LABELS: Record<string, string> = {
  teste_riqueza: 'Riqueza',
  teste_criminalidade: 'Criminalidade',
  teste_seguranca: 'Segurança',
  teste_dominio: 'Domínio',
  teste_visibilidade: 'Visibilidade',
};

export function formatDifficultyKeyLabel(key: string): string {
  if (DIFFICULTY_LABELS[key]) return DIFFICULTY_LABELS[key];
  return key
    .replace(/^teste_/, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

const ALLY_BACKGROUND_NAMES = new Set(['aliados', 'mentor', 'contatos']);

export function hasAllyNetwork(character?: CharacterDetail | null): boolean {
  const backgrounds = character?.CharacterVampireBackgrounds ?? [];
  return backgrounds.some((bg) => {
    const name = (bg.DefinitionBackground?.name ?? '').trim().toLowerCase();
    return ALLY_BACKGROUND_NAMES.has(name) && (bg.value ?? 0) > 0;
  });
}

export function computeZoneDiscoveryStats(zone?: RadarLocationNode | null): {
  total: number;
  discovered: number;
  rumors: number;
} {
  const children = zone?.children ?? [];
  const total = children.length;
  const discovered = children.filter((d) => d.knownStatus === 'DISCOVERED').length;
  return {
    total,
    discovered,
    rumors: Math.max(0, total - discovered),
  };
}

export function parseDistrictDifficultyEntries(
  dificuldades?: Record<string, number> | null,
): Array<{ key: string; label: string; value: number }> {
  const safe = parseJsonSafe<Record<string, unknown>>(dificuldades, {});
  return Object.entries(safe)
    .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
    .map(([key, value]) => ({
      key,
      label: formatDifficultyKeyLabel(key),
      value,
    }));
}
