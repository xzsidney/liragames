import type { DefinitionEquipmentDetail } from '@/features/character/types/characterDetail';

/* ============================================================================
   Tipos de Catálogo (Dicionário de Regras do apilira)
   ============================================================================ */

export interface DefinitionAttributeItem {
  id: string;
  name: string;
  description?: string | null;
  type: 'FISICO' | 'SOCIAL' | 'MENTAL' | string;
  gameStyle?: string | null;
}

export interface DefinitionSkillItem {
  id: string;
  name: string;
  description?: string | null;
  type: 'TALENTOS' | 'PERICIAS' | 'CONHECIMENTOS' | string;
  gameStyle?: string | null;
}

export interface DefinitionDisciplinePowerItem {
  id: string;
  name: string;
  level: number;
  description?: string | null;
}

export interface DefinitionDisciplineItem {
  id: string;
  name: string;
  description?: string | null;
  gameStyle?: string | null;
  DefinitionDisciplinePowers?: DefinitionDisciplinePowerItem[];
}

export type DefinitionEquipmentItem = DefinitionEquipmentDetail;

/* ============================================================================
   Contratos de Mutação (PUT /api/character-vampires/:id)
   ============================================================================ */

export interface AttributePayloadItem {
  definitionAttributeId: string;
  value: number;
}

export interface SkillPayloadItem {
  definitionSkillId: string;
  value: number;
  specialty: string | null;
}

export interface DisciplinePayloadItem {
  definitionDisciplineId: string;
  value: number;
}

/**
 * Corpo aceito pelo `updateCharacterVampire` do apilira.
 * ATENÇÃO: `attributes`, `skills` e `disciplines` disparam destroy + bulkCreate
 * da coleção inteira — sempre envie o array COMPLETO ou omita a chave.
 */
export interface UpdateCharacterPayload {
  name?: string;
  concept?: string | null;
  sire?: string | null;
  ambition?: string | null;
  desire?: string | null;
  history?: string | null;
  avatarUrl?: string | null;
  experienceSpent?: number;
  healthMax?: number;
  willpowerMax?: number;
  attributes?: AttributePayloadItem[];
  skills?: SkillPayloadItem[];
  disciplines?: DisciplinePayloadItem[];
}

export interface UpdateCharacterResponse {
  message: string;
  character: unknown;
}

export interface UploadAvatarResponse {
  url: string;
}

export interface BuyEquipmentResponse {
  item: unknown;
  newMoney: number;
  pricePaid: number;
  message: string;
}

/* ============================================================================
   View-Models Puros da Ficha
   ============================================================================ */

export type AttributeKey =
  | 'forca'
  | 'destreza'
  | 'vigor'
  | 'carisma'
  | 'manipulacao'
  | 'autocontrole'
  | 'inteligencia'
  | 'raciocinio'
  | 'determinacao';

export type PillarKey = 'FISICO' | 'SOCIAL' | 'MENTAL';

export interface SheetAttribute {
  key: AttributeKey;
  label: string;
  short: string;
  pillar: PillarKey;
  definitionAttributeId: string | null;
  value: number;
}

export type SkillGroup = 'Físicas' | 'Sociais' | 'Mentais';

export interface SheetSkill {
  key: string;
  label: string;
  group: SkillGroup;
  definitionSkillId: string | null;
  value: number;
  specialty: string | null;
}

export interface SheetDiscipline {
  definitionDisciplineId: string;
  name: string;
  value: number;
  description?: string | null;
}

export interface SheetPillars {
  fisico: number;
  social: number;
  mental: number;
}

export type EvolutionResult =
  | {
      ok: true;
      payload: UpdateCharacterPayload;
      cost: number;
      label: string;
      nextValue: number;
    }
  | {
      ok: false;
      reason: string;
    };

export type V5Verdict =
  | 'MESSY_CRITICAL'
  | 'CRITICAL'
  | 'SUCCESS'
  | 'BESTIAL_FAILURE'
  | 'TOTAL_FAILURE'
  | 'FAILURE';

export interface V5DieResult {
  face: number;
  isHunger: boolean;
  isSuccess: boolean;
}

export interface V5RollResult {
  pool: number;
  normalDice: number;
  hungerDice: number;
  difficulty: number;
  dice: V5DieResult[];
  baseSuccesses: number;
  criticalPairs: number;
  totalSuccesses: number;
  margin: number;
  isSuccess: boolean;
  isCritical: boolean;
  isMessyCritical: boolean;
  isBestialFailure: boolean;
  verdict: V5Verdict;
}
