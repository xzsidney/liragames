export type CreationPackageType = 'PROFESSION' | 'BACKGROUND_BUNDLE' | 'PREDATOR_CHOICE';

export type CreationPackageItemType =
  | 'ATTRIBUTE'
  | 'SKILL'
  | 'BACKGROUND'
  | 'MERIT'
  | 'FLAW'
  | 'CLAN_ALLOWED'
  | 'CLAN_RESTRICTION'
  | 'PREDATOR';

export interface CreationPackageItem {
  id: string;
  packageId: string;
  itemType: CreationPackageItemType;
  referenceId: string;
  amount: number;
}

export interface CreationPackage {
  id: string;
  name: string;
  description: string;
  packageType: CreationPackageType;
  CreationPackageItems?: CreationPackageItem[];
}

export interface DefinitionClan {
  id: string;
  name: string;
  description: string;
  sect: string | null;
  weakness: string;
  disciplines: string;
}

export interface DefinitionPredator {
  id: string;
  name: string;
  description: string;
  huntingPool: string;
  modifiers: string;
}

export interface DefinitionBackground {
  id: string;
  name: string;
  description: string;
  gameStyle?: string;
}

export interface DefinitionMeritFlaw {
  id: string;
  name: string;
  description: string;
  type: 'QUALIDADE' | 'DEFEITO';
  category: 'FISICO' | 'SOCIAL' | 'MENTAL' | 'SOBRENATURAL';
  cost: number;
}

export interface SireOption {
  id: string;
  name: string;
  generation: number;
  concept: string | null;
}

export interface WizardFormState {
  name: string;
  concept: string;
  apparentAge: string;
  avatarUrl: string;
  professionPackageId: string;
  clanId: string;
  sire: string;
  backgroundPackageId: string;
  predatorPackageId: string;
  predatorId: string;
  ambition: string;
  desire: string;
  touchstone: string;
  history: string;
}

export interface CreateVampirePayload {
  name: string;
  concept: string;
  chronicle: string;
  sire: string;
  clanId: string;
  predatorId: string | null;
  generation: number;
  humanity: number;
  hunger: number;
  stains: number;
  healthMax: number;
  willpowerMax: number;
  money: number;
  avatarUrl: string | null;
  ambition: string;
  desire: string;
  history: string;
  attributes: Array<{ definitionAttributeId: string; value: number }>;
  skills: Array<{ definitionSkillId: string; value: number }>;
  backgrounds: Array<{ definitionBackgroundId: string; value: number; details?: string }>;
  meritsFlaws: Array<{ definitionMeritFlawId: string; details?: string }>;
}

export interface CreatedVampireResponse {
  id: string;
  name: string;
  clanId: string;
  money: number;
}
