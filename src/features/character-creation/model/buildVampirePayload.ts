import type {
  CreateVampirePayload,
  CreationPackage,
  DefinitionBackground,
  DefinitionClan,
  DefinitionMeritFlaw,
  DefinitionPredator,
  WizardFormState,
} from '@/features/character-creation/types/creationTypes';
import type {
  DefinitionAttributeItem,
  DefinitionDisciplineItem,
  DefinitionSkillItem,
} from '@/features/sheet/types/sheetTypes';

export interface CreationCatalogs {
  packages: CreationPackage[];
  clans: DefinitionClan[];
  predators: DefinitionPredator[];
  attributes: DefinitionAttributeItem[];
  skills: DefinitionSkillItem[];
  backgrounds: DefinitionBackground[];
  meritFlaws: DefinitionMeritFlaw[];
  disciplines: DefinitionDisciplineItem[];
}

export interface ComputedVampirePreview {
  attributes: Array<{ id: string; name: string; type: string; value: number }>;
  skills: Array<{ id: string; name: string; type: string; value: number }>;
  backgrounds: Array<{ id: string; name: string; value: number }>;
  meritsFlaws: Array<{ id: string; name: string; type: 'QUALIDADE' | 'DEFEITO' }>;
  resolvedPredatorId: string | null;
  resolvedPredatorName: string;
  healthMax: number;
  willpowerMax: number;
  clanDisciplinesPreview: Array<{ name: string; value: number }>;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function isClanCompatibleWithProfession(
  clanId: string,
  professionPkg?: CreationPackage | null,
): { compatible: boolean; restricted: boolean } {
  if (!professionPkg?.CreationPackageItems?.length) {
    return { compatible: true, restricted: false };
  }

  const allowed = professionPkg.CreationPackageItems.filter(
    (item) => item.itemType === 'CLAN_ALLOWED',
  );
  const restricted = professionPkg.CreationPackageItems.filter(
    (item) => item.itemType === 'CLAN_RESTRICTION',
  );

  if (restricted.some((item) => item.referenceId === clanId)) {
    return { compatible: false, restricted: true };
  }

  if (allowed.length > 0) {
    return {
      compatible: allowed.some((item) => item.referenceId === clanId),
      restricted: false,
    };
  }

  return { compatible: true, restricted: false };
}

export function resolvePredatorIdFromPackage(
  predatorPkg?: CreationPackage | null,
): string | null {
  const item = predatorPkg?.CreationPackageItems?.find((i) => i.itemType === 'PREDATOR');
  return item?.referenceId ?? null;
}

export function computeVampirePreview(
  state: WizardFormState,
  catalogs: CreationCatalogs,
): ComputedVampirePreview {
  const selectedPackages = [
    catalogs.packages.find((p) => p.id === state.professionPackageId),
    catalogs.packages.find((p) => p.id === state.backgroundPackageId),
    catalogs.packages.find((p) => p.id === state.predatorPackageId),
  ].filter((p): p is CreationPackage => Boolean(p));

  const attrMap = new Map<string, number>();
  for (const attr of catalogs.attributes) {
    attrMap.set(attr.id, 1);
  }

  const skillMap = new Map<string, number>();
  const bgMap = new Map<string, number>();
  const meritFlawSet = new Set<string>();

  for (const pkg of selectedPackages) {
    for (const item of pkg.CreationPackageItems ?? []) {
      const amount = Number(item.amount) || 0;
      if (item.itemType === 'ATTRIBUTE') {
        const cur = attrMap.get(item.referenceId) ?? 1;
        attrMap.set(item.referenceId, Math.min(5, Math.max(1, cur + amount)));
      } else if (item.itemType === 'SKILL') {
        const cur = skillMap.get(item.referenceId) ?? 0;
        skillMap.set(item.referenceId, Math.min(5, Math.max(0, cur + amount)));
      } else if (item.itemType === 'BACKGROUND') {
        const cur = bgMap.get(item.referenceId) ?? 0;
        bgMap.set(item.referenceId, Math.min(5, Math.max(0, cur + amount)));
      } else if (item.itemType === 'MERIT' || item.itemType === 'FLAW') {
        meritFlawSet.add(item.referenceId);
      }
    }
  }

  const attributes = catalogs.attributes.map((attr) => ({
    id: attr.id,
    name: attr.name,
    type: attr.type,
    value: attrMap.get(attr.id) ?? 1,
  }));

  const skills = catalogs.skills
    .filter((s) => (skillMap.get(s.id) ?? 0) > 0)
    .map((s) => ({
      id: s.id,
      name: s.name,
      type: s.type,
      value: skillMap.get(s.id) ?? 0,
    }));

  const backgrounds = Array.from(bgMap.entries())
    .filter(([, val]) => val > 0)
    .map(([id, value]) => {
      const def = catalogs.backgrounds.find((b) => b.id === id);
      return {
        id,
        name: def?.name ?? 'Antecedente',
        value,
      };
    });

  const meritsFlaws = Array.from(meritFlawSet).map((id) => {
    const def = catalogs.meritFlaws.find((m) => m.id === id);
    return {
      id,
      name: def?.name ?? 'Traço',
      type: def?.type ?? 'QUALIDADE',
    };
  });

  const findAttrVal = (aliases: string[], fallback = 1) => {
    const found = attributes.find((a) => aliases.includes(normalizeText(a.name)));
    return found?.value ?? fallback;
  };

  const vigor = findAttrVal(['vigor', 'stamina'], 1);
  const resolve = findAttrVal(['determinacao', 'resolve'], 1);
  const composure = findAttrVal(['autocontrole', 'composure'], 1);

  const healthMax = 3 + vigor;
  const willpowerMax = resolve + composure;

  const selectedPredatorPkg = catalogs.packages.find((p) => p.id === state.predatorPackageId);
  const pkgPredatorId = resolvePredatorIdFromPackage(selectedPredatorPkg);
  const resolvedPredatorId = state.predatorId || pkgPredatorId || null;
  const predatorDef = catalogs.predators.find((p) => p.id === resolvedPredatorId);

  const clan = catalogs.clans.find((c) => c.id === state.clanId);
  const clanDisciplinesPreview: Array<{ name: string; value: number }> = [];
  if (clan?.disciplines) {
    const names = clan.disciplines
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (names[0]) clanDisciplinesPreview.push({ name: names[0], value: 2 });
    if (names[1]) clanDisciplinesPreview.push({ name: names[1], value: 1 });
  }

  return {
    attributes,
    skills,
    backgrounds,
    meritsFlaws,
    resolvedPredatorId,
    resolvedPredatorName: predatorDef?.name ?? selectedPredatorPkg?.name ?? 'Não definido',
    healthMax,
    willpowerMax,
    clanDisciplinesPreview,
  };
}

export function buildVampirePayload(
  state: WizardFormState,
  catalogs: CreationCatalogs,
): CreateVampirePayload {
  const preview = computeVampirePreview(state, catalogs);

  const historyParts = [
    state.apparentAge.trim() ? `Idade Aparente: ${state.apparentAge.trim()}` : '',
    state.touchstone.trim() ? `Pilar Humano (Touchstone): ${state.touchstone.trim()}` : '',
    state.history.trim(),
  ].filter(Boolean);

  return {
    name: state.name.trim(),
    concept: state.concept.trim(),
    chronicle: 'Nocturna: São Paulo',
    sire: state.sire.trim() || 'Desconhecido',
    clanId: state.clanId,
    predatorId: preview.resolvedPredatorId,
    generation: 12,
    humanity: 7,
    hunger: 1,
    stains: 0,
    healthMax: preview.healthMax,
    willpowerMax: preview.willpowerMax,
    money: 500,
    avatarUrl: state.avatarUrl.trim() || null,
    ambition: state.ambition.trim(),
    desire: state.desire.trim(),
    history: historyParts.join('\n\n'),
    attributes: preview.attributes.map((a) => ({
      definitionAttributeId: a.id,
      value: a.value,
    })),
    skills: preview.skills.map((s) => ({
      definitionSkillId: s.id,
      value: s.value,
    })),
    backgrounds: preview.backgrounds.map((b) => ({
      definitionBackgroundId: b.id,
      value: b.value,
    })),
    meritsFlaws: preview.meritsFlaws.map((m) => ({
      definitionMeritFlawId: m.id,
    })),
  };
}
