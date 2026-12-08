import type { VampireCharacterSummary } from '@/features/vampire/types/vampire';

export interface CharacterHavenAttributes {
  retainers?: string[];
  [key: string]: unknown;
}

export interface CharacterHavenLocationRef {
  id: string;
  name: string;
  level: number;
}

export type HavenUpgradeType =
  | 'security'
  | 'luxury'
  | 'obscurity'
  | 'size'
  | 'escape_routes'
  | 'network'
  | 'domain';

export interface CharacterHaven {
  id: string;
  characterId: string;
  locationId: string;
  securityLevel: number;
  luxuryLevel: number;
  obscurityLevel?: number;
  sizeLevel?: number;
  escapeRoutesLevel?: number;
  networkLevel?: number;
  domainLevel?: number;
  attributes?: CharacterHavenAttributes | string | null;
  DefinitionLocation?: CharacterHavenLocationRef | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface BloodPotencyDetail {
  level: number;
  bloodSurge: string;
  mendAmount: string;
  disciplineBonus: string;
  baneSeverity: number;
  feedingPenalty: string;
}

export interface CharacterAttributeEntry {
  characterVampireId: string;
  definitionAttributeId: string;
  value: number;
  DefinitionAttribute?: {
    name: string;
    type: string;
  } | null;
}

export interface CharacterSkillEntry {
  characterVampireId: string;
  definitionSkillId: string;
  value: number;
  specialty?: string | null;
  DefinitionSkill?: {
    name: string;
    type: string;
  } | null;
}

export interface CharacterDisciplineEntry {
  characterVampireId: string;
  definitionDisciplineId: string;
  value: number;
  DefinitionDiscipline?: {
    name: string;
  } | null;
}

export interface CharacterPowerEntry {
  characterVampireId: string;
  definitionDisciplinePowerId: string;
  DefinitionDisciplinePower?: {
    name: string;
    level: number;
  } | null;
}

export interface CharacterBackgroundEntry {
  characterVampireId: string;
  definitionBackgroundId: string;
  value: number;
  details?: string | null;
  DefinitionBackground?: {
    name: string;
    description?: string | null;
  } | null;
}

export interface CharacterMeritFlawEntry {
  characterVampireId: string;
  definitionMeritFlawId: string;
  details?: string | null;
  DefinitionMeritFlaw?: {
    name: string;
    description?: string | null;
    type?: string | null;
  } | null;
}

export interface DefinitionEquipmentDetail {
  id: string;
  name: string;
  description: string;
  type: 'ARMA_FOGO' | 'ARMA_BRANCA' | 'ARMA_ARREMESSO' | 'EXPLOSIVO' | 'ARMADURA' | 'OUTROS';
  damage?: string | null;
  concealment?: string | null;
  range?: number | null;
  rateOfFire?: number | null;
  clip?: string | null;
  minimumStrength?: number | null;
  armorLevel?: number | null;
  armorPenalty?: number | null;
  cost?: string | null;
  gameStyle?: string;
}

export interface CharacterEquipmentEntry {
  characterVampireId: string;
  definitionEquipmentId: string;
  quantity: number;
  equipped: boolean;
  DefinitionEquipment?: DefinitionEquipmentDetail | null;
}

export interface CharacterDetail extends VampireCharacterSummary {
  clanId?: string | null;
  predatorId?: string | null;
  resonanceId?: string | null;
  bloodPotencyId?: string | null;
  ambition?: string | null;
  desire?: string | null;
  history?: string | null;
  appearance?: string | null;
  distinguishingFeatures?: string | null;
  chronicleTenets?: string | null;
  currentLocationId?: string | null;
  emergencyHavenType?: string;
  lastNightCycleDate?: string;
  DefinitionClan?: {
    name: string;
    weakness?: string | null;
  } | null;
  DefinitionResonance?: {
    name: string;
  } | null;
  DefinitionBloodPotency?: BloodPotencyDetail | null;
  CharacterVampireAttributes?: CharacterAttributeEntry[];
  CharacterVampireSkills?: CharacterSkillEntry[];
  CharacterVampireDisciplines?: CharacterDisciplineEntry[];
  CharacterVampirePowers?: CharacterPowerEntry[];
  CharacterVampireBackgrounds?: CharacterBackgroundEntry[];
  CharacterVampireMeritFlaws?: CharacterMeritFlawEntry[];
  CharacterVampireEquipments?: CharacterEquipmentEntry[];
  Haven?: CharacterHaven | null;
}

export interface NightLocationRef {
  id: string;
  name: string;
  zoneName?: string;
}

export interface NightStatusResponse {
  nightMinutesSpent: number;
  currentHourFormatted: string;
  hoursRemaining: number;
  isDaytime: boolean;
  isRestingInHaven: boolean;
  emergencyHavenType: string;
  isSunHazardActive: boolean;
  currentLocation: NightLocationRef | null;
  havenLocation: NightLocationRef | null;
}

export interface AwakenNewNightResponse {
  character: CharacterDetail;
  rouseSuccess: boolean;
  diceRoll: number;
  hungerIncreased: boolean;
  willpowerHealed: number;
}

export interface UpgradeHavenResponse {
  message: string;
  haven: CharacterHaven;
  newMoney: number;
}

export interface ConsumeBloodBagResponse {
  message: string;
  hunger: number;
}

export interface HireRetainerResponse {
  message: string;
  retainers: string[];
  newMoney: number;
}

export interface MissionIdleAction {
  id: string;
  stepOrder: number;
  name: string;
  difficulty: number;
  attributeReq?: string | null;
  skillReq?: string | null;
  description?: string | null;
}

export interface MissionRewards {
  exp?: number;
  money?: number;
  hunger?: number;
  humanity?: number;
  healthDamageSuperficial?: number;
  willpowerDamageSuperficial?: number;
  equipmentDropId?: string;
  attributeBonus?: { name: string; value: number };
  skillBonus?: { name: string; value: number };
  [key: string]: unknown;
}

export interface MissionPenalties {
  hunger?: number;
  money?: number;
  stains?: number;
  humanity?: number;
  healthDamageSuperficial?: number;
  healthDamageAggravated?: number;
  willpowerDamageSuperficial?: number;
  willpowerDamageAggravated?: number;
  lostEquipmentId?: string;
  [key: string]: unknown;
}

export type WeatherType =
  | 'rain'
  | 'storm'
  | 'heavy_wind'
  | 'falling_leaves'
  | 'fog'
  | 'snow'
  | 'clear_night'
  | 'sunny'
  | 'overcast_day';

export type MissionTier = 1 | 2 | 3 | 4;

export interface MissionRequirementItem {
  type: 'DISTRICT' | 'ATTRIBUTE' | 'SKILL' | 'MISSION';
  label: string;
  met: boolean;
  current?: number;
  required?: number;
}

export interface MissionProgressionResult {
  tier: MissionTier;
  tierLabel: string;
  isUnlocked: boolean;
  requirements: MissionRequirementItem[];
  completedCount: number;
}

export interface IdleMissionDefinition {
  id: string;
  locationId?: string | null;
  locationName?: string | null;
  title: string;
  description: string;
  durationMinutes: number;
  baseDifficulty: number;
  category: string;
  maxCompletions?: number | null;
  rewardsJson?: MissionRewards | string | null;
  penaltiesJson?: MissionPenalties | string | null;
  Actions?: MissionIdleAction[];
  progression?: MissionProgressionResult;
  cooldownMinutes?: number;
  directorContext?: string | null;
  worldDirector?: {
    districtHeatLevel: number;
    districtHeatPenalty: number;
    characterTagPenalty: number;
    totalDifficultyModifier: number;
    blocksStreetOps: boolean;
    cooldownRemainingSeconds: number;
  };
}

export interface RadarDistrictAttributes {
  dominio_faccao?: string;
  riqueza?: string;
  criminalidade?: string;
  seguranca_publica?: string;
  presenca_policial?: string;
  visibilidade_midiatica?: string;
  descricao?: string;
  clima_narrativo?: string;
  dificuldades?: Record<string, number>;
  [key: string]: unknown;
}

export interface RadarDistrictNode {
  id: string;
  name: string;
  description?: string | null;
  level: number;
  parentId: string | null;
  knownStatus: 'DISCOVERED' | 'RUMOR';
  attributes?: RadarDistrictAttributes | string | null;
  worldState?: {
    heatLevel: number;
    scarcity: number;
    difficultyPenalty: number;
  };
  missions?: IdleMissionDefinition[];
}

export interface RadarLocationNode {
  id: string;
  name: string;
  description?: string | null;
  level: number;
  parentId: string | null;
  attributes?: RadarDistrictAttributes | string | null;
  children?: RadarDistrictNode[];
}

export interface ActiveMissionTimelineStep {
  order: number;
  actionName: string;
  pool?: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'LOCKED' | 'FROZEN_SUN';
  passed?: boolean;
  difficulty?: number;
  rolls?: number[];
  successes?: number;
  narrative?: string;
  entityType?: 'victim' | 'terminal' | 'guard' | 'building' | 'informant';
  buildingLabel?: string;
  dialogueSnippet?: string;
  outcomeBadge?: string;
}

export interface ActiveMissionReport {
  title: string;
  weather?: WeatherType;
  isExploration?: boolean;
  steps: ActiveMissionTimelineStep[];
  isSuccess: boolean | null;
  finalChanges: string[];
  transitMinutes?: number;
  missionInGameMinutes?: number;
  departureLocation?: string;
  targetLocation?: string;
  isSunHazardTriggered?: boolean;
}

export interface ActiveIdleMissionResponse {
  id: string;
  characterId: string;
  definitionMissionIdleId: string;
  startedAt: string;
  expiresAt: string;
  status: string;
  stepDurationMinutes?: number;
  isPausedBySunHazard?: boolean;
  currentStage?: number;
  totalStages?: number;
  readyToResolve?: boolean;
  pendingCombat?: boolean;
  combatResolved?: boolean;
  combatOutcome?: 'VICTORY' | 'DEFEAT' | null;
  combatEnemies?: Array<Record<string, unknown>> | null;
  currentReport?: ActiveMissionReport;
  DefinitionMissionIdle?: IdleMissionDefinition | null;
}

export interface ResolveIdleMissionResponse {
  success: boolean;
  report: ActiveMissionReport;
  character: CharacterDetail;
}

export interface CancelIdleMissionResponse {
  success: boolean;
  message: string;
}

export interface CharacterActivityResultData {
  success?: boolean;
  title?: string;
  category?: string;
  rewards?: MissionRewards | string | null;
  penalties?: MissionPenalties | string | null;
  report?: ActiveMissionReport | string | null;
  [key: string]: unknown;
}

export interface CharacterActivityItem {
  id: string;
  characterId: string;
  activityType: string;
  referenceId: string;
  createdAt: string;
  updatedAt?: string;
  resultData?: CharacterActivityResultData | string | null;
  mission?: (IdleMissionDefinition & {
    Location?: { name: string } | null;
    rewards?: MissionRewards;
  }) | null;
}
