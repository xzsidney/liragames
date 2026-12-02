import type {
  CompendiumLocation,
  DefinitionAttributeItem,
  DefinitionSkillItem,
  PopulationDetailResponse,
} from '@/features/gm/types/gmTypes';

export interface ParsedDistrictMeta {
  riqueza?: string;
  criminalidade?: string;
  dominio_faccao?: string;
  seguranca_publica?: string;
  visibilidade_midiatica?: string;
  dificuldades?: Record<string, number>;
}

export interface NormalizedStatEntry {
  definitionId: string;
  name: string;
  group: string;
  value: number;
  specialty?: string | null;
}

export function parseLocationAttributes(
  raw: string | Record<string, unknown> | null | undefined,
): ParsedDistrictMeta {
  if (!raw) return {};
  if (typeof raw === 'object') return raw as ParsedDistrictMeta;
  try {
    return JSON.parse(raw) as ParsedDistrictMeta;
  } catch {
    return {};
  }
}

export function buildLocationHierarchy(locations: CompendiumLocation[]) {
  const zones = locations
    .filter((l) => l.level === 2)
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  const districts = locations
    .filter((l) => l.level === 3)
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  const byId = new Map<string, CompendiumLocation>(locations.map((l) => [l.id, l]));

  const getDistrictLabel = (locationId?: string | null): string => {
    if (!locationId) return 'Sem bairro definido';
    const loc = byId.get(locationId);
    if (!loc) return 'Local desconhecido';
    const parent = loc.parentId ? byId.get(loc.parentId) : undefined;
    return parent && parent.level === 2 ? `${loc.name} (${parent.name})` : loc.name;
  };

  const getZoneIdForDistrict = (locationId?: string | null): string | null => {
    if (!locationId) return null;
    const loc = byId.get(locationId);
    return loc?.parentId ?? null;
  };

  return {
    zones,
    districts,
    byId,
    getDistrictLabel,
    getZoneIdForDistrict,
  };
}

export function extractNormalizedStats(
  detail: PopulationDetailResponse,
  allAttributes: DefinitionAttributeItem[] = [],
  allSkills: DefinitionSkillItem[] = [],
): {
  attributes: NormalizedStatEntry[];
  skills: NormalizedStatEntry[];
} {
  const char = detail.character ?? {};
  const attrCatalogMap = new Map(allAttributes.map((a) => [a.id, a]));
  const skillCatalogMap = new Map(allSkills.map((s) => [s.id, s]));

  const rawAttrs: Array<Record<string, any>> =
    detail.species === 'VAMPIRE'
      ? (char.CharacterVampireAttributes ?? [])
      : (detail.attributes ?? []);

  const rawSkills: Array<Record<string, any>> =
    detail.species === 'VAMPIRE'
      ? (char.CharacterVampireSkills ?? [])
      : (detail.skills ?? []);

  const attributes: NormalizedStatEntry[] = rawAttrs.map((row) => {
    const defId = String(row.definitionAttributeId ?? row.DefinitionAttribute?.id ?? row.definitionAttribute?.id ?? '');
    const def = row.DefinitionAttribute ?? row.definitionAttribute ?? attrCatalogMap.get(defId);
    const rawGroup = String(def?.type || attrCatalogMap.get(defId)?.type || 'OUTROS').toUpperCase();
    return {
      definitionId: defId,
      name: String(def?.name ?? attrCatalogMap.get(defId)?.name ?? 'Atributo'),
      group: rawGroup || 'OUTROS',
      value: Number(row.value ?? 1),
    };
  });

  const skills: NormalizedStatEntry[] = rawSkills.map((row) => {
    const defId = String(row.definitionSkillId ?? row.DefinitionSkill?.id ?? row.definitionSkill?.id ?? '');
    const def = row.DefinitionSkill ?? row.definitionSkill ?? skillCatalogMap.get(defId);
    const rawType = String(def?.type || skillCatalogMap.get(defId)?.type || '').trim().toUpperCase();
    const group =
      rawType === 'TALENTOS' || rawType === 'PERICIAS' || rawType === 'CONHECIMENTOS'
        ? rawType
        : 'GERAIS';
    return {
      definitionId: defId,
      name: String(def?.name ?? skillCatalogMap.get(defId)?.name ?? 'Perícia'),
      group,
      value: Number(row.value ?? 0),
      specialty: row.specialty ?? null,
    };
  });

  attributes.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  skills.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  return { attributes, skills };
}

export function formatDots(value: number, max = 5): string {
  const clamped = Math.max(0, Math.min(max, Number(value) || 0));
  return '●'.repeat(clamped) + '○'.repeat(max - clamped);
}

export function formatScheduleLabel(schedule?: string | null): string {
  switch (String(schedule || '').toUpperCase()) {
    case 'DAY':
      return 'Diurno';
    case 'NIGHT':
      return 'Noturno';
    default:
      return 'Dia & Noite';
  }
}

export function formatStatusLabel(status?: string | null): string {
  switch (String(status || 'ALIVE').toUpperCase()) {
    case 'TORPOR':
      return 'Torpor';
    case 'DEAD':
      return 'Morto';
    case 'MISSING':
      return 'Desaparecido';
    case 'IMPRISONED':
      return 'Aprisionado';
    default:
      return 'Ativo';
  }
}

export function formatCurrencyBRL(value?: number | null): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(Number(value ?? 0));
}
