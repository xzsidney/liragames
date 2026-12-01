export interface VampireClanRef {
  name: string;
}

export interface VampirePredatorRef {
  name: string;
}

export interface VampireCharacterSummary {
  id: string;
  userId?: string | null;
  name: string;
  concept: string | null;
  chronicle: string | null;
  sire: string | null;
  generation: number;
  hunger: number;
  humanity: number;
  stains: number;
  healthMax: number;
  healthDamageSuperficial: number;
  healthDamageAggravated: number;
  willpowerMax: number;
  willpowerDamageSuperficial: number;
  willpowerDamageAggravated: number;
  avatarUrl: string | null;
  experienceTotal: number;
  experienceSpent: number;
  money: number;
  isAwake: boolean;
  nightMinutesSpent?: number;
  isRestingInHaven?: boolean;
  currentLocationId?: string | null;
  DefinitionClan?: VampireClanRef | null;
  DefinitionPredator?: VampirePredatorRef | null;
  Haven?: {
    id: string;
    locationId: string;
    securityLevel: number;
    luxuryLevel: number;
    attributes?: unknown;
  } | null;
}

export interface AwakenVampireResponse {
  message: string;
  character: VampireCharacterSummary;
}
