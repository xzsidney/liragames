import type {
  CharacterDetail,
  CharacterEquipmentEntry,
} from '@/features/character/types/characterDetail';
import type {
  AttributeKey,
  AttributePayloadItem,
  DefinitionAttributeItem,
  DefinitionDisciplineItem,
  DefinitionSkillItem,
  DisciplinePayloadItem,
  EvolutionResult,
  PillarKey,
  SheetAttribute,
  SheetDiscipline,
  SheetPillars,
  SheetSkill,
  SkillGroup,
  SkillPayloadItem,
  UpdateCharacterPayload,
  V5DieResult,
  V5RollResult,
  V5Verdict,
} from '@/features/sheet/types/sheetTypes';

/* ============================================================================
   Utilitários
   ============================================================================ */

export const TRAIT_MAX = 5;

/** Normaliza nomes para comparação: minúsculo, sem acento e só alfanumérico. */
export function normalizeName(value?: string | null): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function isVampireStyle(gameStyle?: string | null): boolean {
  if (!gameStyle) return true;
  const norm = gameStyle.toUpperCase();
  return norm === 'TODOS' || norm === 'VAMPIRE';
}

/* ============================================================================
   Atributos Canônicos (ordem do Arco Orbital)
   ============================================================================ */

interface CanonicalAttribute {
  key: AttributeKey;
  label: string;
  short: string;
  pillar: PillarKey;
  aliases: string[];
}

export const CANONICAL_ATTRIBUTES: CanonicalAttribute[] = [
  { key: 'forca', label: 'Força', short: 'FOR', pillar: 'FISICO', aliases: ['forca', 'strength'] },
  { key: 'destreza', label: 'Destreza', short: 'DES', pillar: 'FISICO', aliases: ['destreza', 'dexterity'] },
  { key: 'vigor', label: 'Vigor', short: 'VIG', pillar: 'FISICO', aliases: ['vigor', 'stamina'] },
  { key: 'carisma', label: 'Carisma', short: 'CAR', pillar: 'SOCIAL', aliases: ['carisma', 'charisma'] },
  { key: 'manipulacao', label: 'Manipulação', short: 'MAN', pillar: 'SOCIAL', aliases: ['manipulacao', 'manipulation'] },
  {
    key: 'autocontrole',
    label: 'Autocontrole',
    short: 'AUT',
    pillar: 'SOCIAL',
    aliases: ['autocontrole', 'compostura', 'composure', 'autodominio', 'serenidade'],
  },
  { key: 'inteligencia', label: 'Inteligência', short: 'INT', pillar: 'MENTAL', aliases: ['inteligencia', 'intelligence'] },
  { key: 'raciocinio', label: 'Raciocínio', short: 'RAC', pillar: 'MENTAL', aliases: ['raciocinio', 'wits', 'perspicacia'] },
  {
    key: 'determinacao',
    label: 'Determinação',
    short: 'DET',
    pillar: 'MENTAL',
    aliases: ['determinacao', 'resolve', 'perseveranca', 'resolucao'],
  },
];

export function mergeCanonicalAttributes(
  character: CharacterDetail,
  definitionAttributes: DefinitionAttributeItem[],
): SheetAttribute[] {
  const entries = character.CharacterVampireAttributes ?? [];

  return CANONICAL_ATTRIBUTES.map((canon) => {
    const def = definitionAttributes.find((d) => canon.aliases.includes(normalizeName(d.name)));
    const entry =
      (def && entries.find((e) => e.definitionAttributeId === def.id)) ||
      entries.find((e) => canon.aliases.includes(normalizeName(e.DefinitionAttribute?.name)));

    return {
      key: canon.key,
      label: canon.label,
      short: canon.short,
      pillar: canon.pillar,
      definitionAttributeId: def?.id ?? entry?.definitionAttributeId ?? null,
      value: clamp(Number(entry?.value ?? 1), 1, TRAIT_MAX),
    };
  });
}

export function getAttributeValue(attributes: SheetAttribute[], key: AttributeKey): number {
  return attributes.find((a) => a.key === key)?.value ?? 1;
}

/* ============================================================================
   Perícias Canônicas V5 (27) agrupadas em Físicas / Sociais / Mentais
   ============================================================================ */

interface CanonicalSkill {
  key: string;
  label: string;
  group: SkillGroup;
  aliases: string[];
}

export const SKILL_GROUPS: SkillGroup[] = ['Físicas', 'Sociais', 'Mentais'];

export const CANONICAL_SKILLS: CanonicalSkill[] = [
  // Físicas
  { key: 'armas_brancas', label: 'Armas Brancas', group: 'Físicas', aliases: ['armasbrancas', 'armabranca', 'melee', 'combatecorpoacorpo'] },
  { key: 'armas_fogo', label: 'Armas de Fogo', group: 'Físicas', aliases: ['armasdefogo', 'armadefogo', 'firearms'] },
  { key: 'atletismo', label: 'Atletismo', group: 'Físicas', aliases: ['atletismo', 'athletics', 'esportes'] },
  { key: 'briga', label: 'Briga', group: 'Físicas', aliases: ['briga', 'brawl'] },
  { key: 'conducao', label: 'Condução', group: 'Físicas', aliases: ['conducao', 'drive', 'direcao', 'dirigir', 'pilotagem'] },
  { key: 'furtividade', label: 'Furtividade', group: 'Físicas', aliases: ['furtividade', 'stealth'] },
  { key: 'furto', label: 'Furto', group: 'Físicas', aliases: ['furto', 'larceny', 'ladroagem', 'roubo', 'crime'] },
  { key: 'oficios', label: 'Ofícios', group: 'Físicas', aliases: ['oficios', 'oficio', 'craft', 'crafts', 'artesanato'] },
  { key: 'sobrevivencia', label: 'Sobrevivência', group: 'Físicas', aliases: ['sobrevivencia', 'survival'] },
  // Sociais
  { key: 'empatia_animais', label: 'Empatia c/ Animais', group: 'Sociais', aliases: ['empatiacomanimais', 'empatiaanimal', 'animalken', 'tratocomanimais', 'empatiacomanimal'] },
  { key: 'etiqueta', label: 'Etiqueta', group: 'Sociais', aliases: ['etiqueta', 'etiquette'] },
  { key: 'intuicao', label: 'Intuição', group: 'Sociais', aliases: ['intuicao', 'insight', 'empatia', 'perspicaciasocial'] },
  { key: 'intimidacao', label: 'Intimidação', group: 'Sociais', aliases: ['intimidacao', 'intimidation'] },
  { key: 'lideranca', label: 'Liderança', group: 'Sociais', aliases: ['lideranca', 'leadership'] },
  { key: 'manha', label: 'Manha', group: 'Sociais', aliases: ['manha', 'streetwise', 'malandragem'] },
  { key: 'performance', label: 'Performance', group: 'Sociais', aliases: ['performance', 'expressao', 'atuacao'] },
  { key: 'persuasao', label: 'Persuasão', group: 'Sociais', aliases: ['persuasao', 'persuasion'] },
  { key: 'labia', label: 'Lábia', group: 'Sociais', aliases: ['labia', 'subterfugio', 'subterfuge', 'labiasubterfugio'] },
  // Mentais
  { key: 'erudicao', label: 'Erudição', group: 'Mentais', aliases: ['erudicao', 'academics', 'academicos', 'academia'] },
  { key: 'prontidao', label: 'Prontidão', group: 'Mentais', aliases: ['prontidao', 'awareness', 'percepcao', 'consciencia'] },
  { key: 'financas', label: 'Finanças', group: 'Mentais', aliases: ['financas', 'finance', 'financa'] },
  { key: 'investigacao', label: 'Investigação', group: 'Mentais', aliases: ['investigacao', 'investigation'] },
  { key: 'medicina', label: 'Medicina', group: 'Mentais', aliases: ['medicina', 'medicine'] },
  { key: 'ocultismo', label: 'Ocultismo', group: 'Mentais', aliases: ['ocultismo', 'occult'] },
  { key: 'politica', label: 'Política', group: 'Mentais', aliases: ['politica', 'politics'] },
  { key: 'ciencia', label: 'Ciência', group: 'Mentais', aliases: ['ciencia', 'ciencias', 'science'] },
  { key: 'tecnologia', label: 'Tecnologia', group: 'Mentais', aliases: ['tecnologia', 'technology', 'computador', 'informatica'] },
];

/** Mapeia as categorias legadas do apilira para os 3 grupos limpos do livro. */
export function mapSkillTypeToGroup(type?: string | null): SkillGroup {
  switch ((type ?? '').toUpperCase()) {
    case 'TALENTOS':
      return 'Sociais';
    case 'CONHECIMENTOS':
      return 'Mentais';
    case 'PERICIAS':
    default:
      return 'Físicas';
  }
}

export function mergeCanonicalSkills(
  character: CharacterDetail,
  definitionSkills: DefinitionSkillItem[],
): SheetSkill[] {
  const entries = character.CharacterVampireSkills ?? [];
  const defs = definitionSkills.filter((d) => isVampireStyle(d.gameStyle));
  const usedDefIds = new Set<string>();
  const usedEntryIds = new Set<string>();

  const canonical: SheetSkill[] = CANONICAL_SKILLS.map((canon) => {
    const def = defs.find(
      (d) => !usedDefIds.has(d.id) && canon.aliases.includes(normalizeName(d.name)),
    );
    if (def) usedDefIds.add(def.id);

    const entry =
      (def && entries.find((e) => e.definitionSkillId === def.id)) ||
      entries.find(
        (e) =>
          !usedEntryIds.has(e.definitionSkillId) &&
          canon.aliases.includes(normalizeName(e.DefinitionSkill?.name)),
      );
    if (entry) usedEntryIds.add(entry.definitionSkillId);

    return {
      key: canon.key,
      label: def?.name ?? canon.label,
      group: canon.group,
      definitionSkillId: def?.id ?? entry?.definitionSkillId ?? null,
      value: clamp(Number(entry?.value ?? 0), 0, TRAIT_MAX),
      specialty: entry?.specialty ?? null,
    };
  });

  // Perícias extras do catálogo que não pertencem à lista canônica
  const extrasFromDefs: SheetSkill[] = defs
    .filter((d) => !usedDefIds.has(d.id))
    .map((d) => {
      const entry = entries.find((e) => e.definitionSkillId === d.id);
      if (entry) usedEntryIds.add(entry.definitionSkillId);
      return {
        key: `def_${d.id}`,
        label: d.name,
        group: mapSkillTypeToGroup(d.type),
        definitionSkillId: d.id,
        value: clamp(Number(entry?.value ?? 0), 0, TRAIT_MAX),
        specialty: entry?.specialty ?? null,
      };
    });

  // Perícias que o personagem possui mas o catálogo não retornou
  const orphanEntries: SheetSkill[] = entries
    .filter((e) => !usedEntryIds.has(e.definitionSkillId))
    .map((e) => ({
      key: `entry_${e.definitionSkillId}`,
      label: e.DefinitionSkill?.name ?? 'Perícia',
      group: mapSkillTypeToGroup(e.DefinitionSkill?.type),
      definitionSkillId: e.definitionSkillId,
      value: clamp(Number(e.value ?? 0), 0, TRAIT_MAX),
      specialty: e.specialty ?? null,
    }));

  const all = [...canonical, ...extrasFromDefs, ...orphanEntries];
  return SKILL_GROUPS.flatMap((group) => all.filter((s) => s.group === group));
}

/* ============================================================================
   Disciplinas
   ============================================================================ */

export interface MergedDisciplines {
  awakened: SheetDiscipline[];
  available: DefinitionDisciplineItem[];
}

export function mergeDisciplines(
  character: CharacterDetail,
  definitionDisciplines: DefinitionDisciplineItem[],
): MergedDisciplines {
  const entries = character.CharacterVampireDisciplines ?? [];

  const awakened: SheetDiscipline[] = entries
    .filter((e) => Number(e.value) > 0)
    .map((e) => {
      const def = definitionDisciplines.find((d) => d.id === e.definitionDisciplineId);
      return {
        definitionDisciplineId: e.definitionDisciplineId,
        name: e.DefinitionDiscipline?.name ?? def?.name ?? 'Disciplina',
        value: clamp(Number(e.value), 0, TRAIT_MAX),
        description: def?.description ?? null,
      };
    })
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, 'pt-BR'));

  const awakenedIds = new Set(awakened.map((d) => d.definitionDisciplineId));
  const available = definitionDisciplines
    .filter((d) => isVampireStyle(d.gameStyle) && !awakenedIds.has(d.id))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  return { awakened, available };
}

/* ============================================================================
   Pilares & Derivados
   ============================================================================ */

export function computePillars(attributes: SheetAttribute[]): SheetPillars {
  const v = (key: AttributeKey) => getAttributeValue(attributes, key);
  return {
    fisico: Math.max(1, Math.round((v('forca') + v('destreza') + v('vigor')) / 3)),
    social: Math.max(1, Math.round((v('carisma') + v('manipulacao') + v('autocontrole')) / 3)),
    mental: Math.max(1, Math.round((v('inteligencia') + v('raciocinio') + v('determinacao')) / 3)),
  };
}

export function computeXpAvailable(character: Pick<CharacterDetail, 'experienceTotal' | 'experienceSpent'>): number {
  return Math.max(0, (character.experienceTotal || 0) - (character.experienceSpent || 0));
}

export function computeHealthMax(vigor: number): number {
  return 3 + vigor;
}

export function computeWillpowerMax(determinacao: number, autocontrole: number): number {
  return determinacao + autocontrole;
}

export function computeHealthCurrent(character: CharacterDetail): number {
  return Math.max(
    0,
    (character.healthMax || 0) -
      (character.healthDamageSuperficial || 0) -
      (character.healthDamageAggravated || 0),
  );
}

export function computeWillpowerCurrent(character: CharacterDetail): number {
  return Math.max(
    0,
    (character.willpowerMax || 0) -
      (character.willpowerDamageSuperficial || 0) -
      (character.willpowerDamageAggravated || 0),
  );
}

export type DamageBoxState = 'healthy' | 'superficial' | 'aggravated';

/** Monta as caixas de dano V5: agravado primeiro, depois superficial, depois saudáveis. */
export function buildDamageTrack(max: number, superficial: number, aggravated: number): DamageBoxState[] {
  const total = Math.max(0, Math.floor(max));
  const agg = clamp(Math.floor(aggravated || 0), 0, total);
  const sup = clamp(Math.floor(superficial || 0), 0, total - agg);
  return Array.from({ length: total }, (_, i) => {
    if (i < agg) return 'aggravated';
    if (i < agg + sup) return 'superficial';
    return 'healthy';
  });
}

/* ============================================================================
   Custos de Evolução com XP (padrão V5)
   ============================================================================ */

export function attributeUpgradeCost(current: number): number {
  return (current + 1) * 5;
}

export function skillUpgradeCost(current: number): number {
  return (current + 1) * 3;
}

export function disciplineUpgradeCost(current: number): number {
  return (current + 1) * 5;
}

/* ============================================================================
   Construtores de Payload de Evolução (coleções SEMPRE completas)
   ============================================================================ */

export function buildAttributeEvolution(
  character: CharacterDetail,
  attributes: SheetAttribute[],
  key: AttributeKey,
): EvolutionResult {
  const target = attributes.find((a) => a.key === key);
  if (!target) return { ok: false, reason: 'Atributo desconhecido.' };
  if (!target.definitionAttributeId) {
    return { ok: false, reason: `${target.label} não está catalogado no servidor.` };
  }
  if (target.value >= TRAIT_MAX) return { ok: false, reason: `${target.label} já está no máximo.` };

  const cost = attributeUpgradeCost(target.value);
  const xp = computeXpAvailable(character);
  if (xp < cost) return { ok: false, reason: `XP insuficiente (${xp}/${cost}).` };

  const nextValue = target.value + 1;

  // Base: todas as entradas reais do personagem (preserva atributos fora do cânone)
  const map = new Map<string, number>();
  for (const entry of character.CharacterVampireAttributes ?? []) {
    map.set(entry.definitionAttributeId, clamp(Number(entry.value), 1, TRAIT_MAX));
  }
  // Garante os 9 canônicos que possuem ID real
  for (const attr of attributes) {
    if (attr.definitionAttributeId && !map.has(attr.definitionAttributeId)) {
      map.set(attr.definitionAttributeId, attr.value);
    }
  }
  map.set(target.definitionAttributeId, nextValue);

  const list: AttributePayloadItem[] = Array.from(map, ([definitionAttributeId, value]) => ({
    definitionAttributeId,
    value,
  }));
  if (list.length === 0) return { ok: false, reason: 'Coleção de atributos vazia — operação abortada.' };

  const nextAttrs = attributes.map((a) => (a.key === key ? { ...a, value: nextValue } : a));
  const payload: UpdateCharacterPayload = {
    attributes: list,
    experienceSpent: (character.experienceSpent || 0) + cost,
  };
  if (key === 'vigor') {
    payload.healthMax = computeHealthMax(nextValue);
  }
  if (key === 'determinacao' || key === 'autocontrole') {
    payload.willpowerMax = computeWillpowerMax(
      getAttributeValue(nextAttrs, 'determinacao'),
      getAttributeValue(nextAttrs, 'autocontrole'),
    );
  }

  return { ok: true, payload, cost, label: target.label, nextValue };
}

export function buildSkillEvolution(
  character: CharacterDetail,
  skills: SheetSkill[],
  skillKey: string,
): EvolutionResult {
  const target = skills.find((s) => s.key === skillKey);
  if (!target) return { ok: false, reason: 'Perícia desconhecida.' };
  if (!target.definitionSkillId) {
    return { ok: false, reason: `${target.label} não está catalogada no servidor.` };
  }
  if (target.value >= TRAIT_MAX) return { ok: false, reason: `${target.label} já está no máximo.` };

  const cost = skillUpgradeCost(target.value);
  const xp = computeXpAvailable(character);
  if (xp < cost) return { ok: false, reason: `XP insuficiente (${xp}/${cost}).` };

  const nextValue = target.value + 1;

  const map = new Map<string, SkillPayloadItem>();
  for (const entry of character.CharacterVampireSkills ?? []) {
    map.set(entry.definitionSkillId, {
      definitionSkillId: entry.definitionSkillId,
      value: clamp(Number(entry.value), 0, TRAIT_MAX),
      specialty: entry.specialty ?? null,
    });
  }
  const existing = map.get(target.definitionSkillId);
  map.set(target.definitionSkillId, {
    definitionSkillId: target.definitionSkillId,
    value: nextValue,
    specialty: existing?.specialty ?? target.specialty ?? null,
  });

  const list = Array.from(map.values());
  if (list.length === 0) return { ok: false, reason: 'Coleção de perícias vazia — operação abortada.' };

  return {
    ok: true,
    payload: { skills: list, experienceSpent: (character.experienceSpent || 0) + cost },
    cost,
    label: target.label,
    nextValue,
  };
}

export function buildDisciplineEvolution(
  character: CharacterDetail,
  definitionDisciplineId: string,
  displayName: string,
): EvolutionResult {
  if (!definitionDisciplineId) return { ok: false, reason: 'Disciplina inválida.' };

  const map = new Map<string, number>();
  for (const entry of character.CharacterVampireDisciplines ?? []) {
    map.set(entry.definitionDisciplineId, clamp(Number(entry.value), 0, TRAIT_MAX));
  }
  const current = map.get(definitionDisciplineId) ?? 0;
  if (current >= TRAIT_MAX) return { ok: false, reason: `${displayName} já está no máximo.` };

  const cost = disciplineUpgradeCost(current);
  const xp = computeXpAvailable(character);
  if (xp < cost) return { ok: false, reason: `XP insuficiente (${xp}/${cost}).` };

  const nextValue = current + 1;
  map.set(definitionDisciplineId, nextValue);

  const list: DisciplinePayloadItem[] = Array.from(map, ([id, value]) => ({
    definitionDisciplineId: id,
    value,
  }));
  if (list.length === 0) return { ok: false, reason: 'Coleção de disciplinas vazia — operação abortada.' };

  return {
    ok: true,
    payload: { disciplines: list, experienceSpent: (character.experienceSpent || 0) + cost },
    cost,
    label: displayName,
    nextValue,
  };
}

/* ============================================================================
   Rolador D10 V5
   ============================================================================ */

function rollD10(rng: () => number): number {
  return Math.floor(rng() * 10) + 1;
}

export function rollV5Pool(
  totalPool: number,
  hunger: number,
  difficulty: number,
  rng: () => number = Math.random,
): V5RollResult {
  const pool = Math.max(1, Math.floor(totalPool || 0));
  const hungerDice = Math.min(pool, clamp(Math.floor(hunger || 0), 0, 5));
  const normalDice = pool - hungerDice;
  const diff = Math.max(0, Math.floor(difficulty || 0));

  const dice: V5DieResult[] = [];
  for (let i = 0; i < normalDice; i += 1) {
    const face = rollD10(rng);
    dice.push({ face, isHunger: false, isSuccess: face >= 6 });
  }
  for (let i = 0; i < hungerDice; i += 1) {
    const face = rollD10(rng);
    dice.push({ face, isHunger: true, isSuccess: face >= 6 });
  }

  const baseSuccesses = dice.filter((d) => d.isSuccess).length;
  const tens = dice.filter((d) => d.face === 10);
  const criticalPairs = Math.floor(tens.length / 2);
  const totalSuccesses = baseSuccesses + criticalPairs * 2;
  const isSuccess = totalSuccesses >= diff;
  const isCritical = isSuccess && criticalPairs > 0;
  const hungerTen = dice.some((d) => d.isHunger && d.face === 10);
  const hungerOne = dice.some((d) => d.isHunger && d.face === 1);
  const isMessyCritical = isCritical && hungerTen;
  const isBestialFailure = !isSuccess && hungerOne;

  let verdict: V5Verdict;
  if (isMessyCritical) verdict = 'MESSY_CRITICAL';
  else if (isCritical) verdict = 'CRITICAL';
  else if (isSuccess) verdict = 'SUCCESS';
  else if (isBestialFailure) verdict = 'BESTIAL_FAILURE';
  else if (totalSuccesses === 0) verdict = 'TOTAL_FAILURE';
  else verdict = 'FAILURE';

  return {
    pool,
    normalDice,
    hungerDice,
    difficulty: diff,
    dice,
    baseSuccesses,
    criticalPairs,
    totalSuccesses,
    margin: totalSuccesses - diff,
    isSuccess,
    isCritical,
    isMessyCritical,
    isBestialFailure,
    verdict,
  };
}

export const V5_VERDICT_COPY: Record<V5Verdict, { title: string; description: string; tone: 'gold' | 'green' | 'red' | 'crimson' | 'muted' }> = {
  MESSY_CRITICAL: {
    title: 'Crítico Despudorado',
    description: 'Sucesso espetacular — mas a Besta guiou suas mãos. Uma Compulsão do clã pode surgir.',
    tone: 'crimson',
  },
  CRITICAL: {
    title: 'Sucesso Crítico',
    description: 'Um par de 10 rompe o véu: o resultado excede todas as expectativas.',
    tone: 'gold',
  },
  SUCCESS: {
    title: 'Sucesso',
    description: 'Você alcança a dificuldade exigida.',
    tone: 'green',
  },
  BESTIAL_FAILURE: {
    title: 'Falha Bestial',
    description: 'Um Dado de Fome caiu em 1. A Besta reage à frustração — Compulsão ou consequência sombria.',
    tone: 'red',
  },
  TOTAL_FAILURE: {
    title: 'Falha Total',
    description: 'Nenhum sucesso. A noite se fecha contra você.',
    tone: 'muted',
  },
  FAILURE: {
    title: 'Falha',
    description: 'Os sucessos não bastaram. Você pode vencer a um custo, se o Narrador permitir.',
    tone: 'muted',
  },
};

/* ============================================================================
   Arsenal & Mercado Negro
   ============================================================================ */

/** Espelha exatamente a regra de preço do `buyEquipment` do apilira (exibição apenas). */
export function parseEquipmentPrice(cost?: string | null): number {
  if (!cost) return 300;
  const cleanNum = cost.replace(/\D/g, '');
  if (cleanNum && parseInt(cleanNum, 10) > 0) {
    return parseInt(cleanNum, 10);
  }
  const dotCount = (cost.match(/●/g) || []).length;
  if (dotCount === 1) return 500;
  if (dotCount === 2) return 1500;
  if (dotCount === 3) return 4000;
  if (dotCount === 4) return 10000;
  if (dotCount >= 5) return 25000;
  return 300;
}

export const EQUIPMENT_TYPE_LABELS: Record<string, string> = {
  ARMA_FOGO: 'Arma de Fogo',
  ARMA_BRANCA: 'Arma Branca',
  ARMA_ARREMESSO: 'Arremesso',
  EXPLOSIVO: 'Explosivo',
  ARMADURA: 'Armadura',
  OUTROS: 'Outros',
};

export function getEquippedItems(character: CharacterDetail): CharacterEquipmentEntry[] {
  return (character.CharacterVampireEquipments ?? []).filter((e) => e.equipped);
}

export function countEquippedItems(character: CharacterDetail): number {
  return getEquippedItems(character).reduce((sum, e) => sum + Math.max(1, e.quantity || 1), 0);
}

/* ============================================================================
   Upload de Retrato
   ============================================================================ */

export const AVATAR_ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

export function validateAvatarFile(file: File): string | null {
  if (!AVATAR_ALLOWED_TYPES.includes(file.type)) {
    return 'Formato inválido. Use JPG, PNG ou WEBP.';
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return 'Arquivo acima de 5 MB.';
  }
  return null;
}

/* ============================================================================
   Formatação
   ============================================================================ */

export function formatMoneyBRL(value?: number | null): string {
  return `R$ ${Number(value ?? 0).toLocaleString('pt-BR')}`;
}

/** Posições (% do palco) dos 9 medalhões ao longo do arco elíptico do protótipo. */
export function computeOrbitalPositions(count = 9): Array<{ x: number; y: number }> {
  const viewW = 680;
  const viewH = 520;
  const cx = 290;
  const cy = 268;
  const rx = 232;
  const ry = 184;
  const startDeg = 202;
  const spanDeg = 232;
  const step = count > 1 ? spanDeg / (count - 1) : 0;

  return Array.from({ length: count }, (_, i) => {
    const t = ((startDeg + step * i) * Math.PI) / 180;
    return {
      x: ((cx + rx * Math.cos(t)) / viewW) * 100,
      y: ((cy + ry * Math.sin(t)) / viewH) * 100,
    };
  });
}
