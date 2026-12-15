export type StoryVerdictType =
  | 'SUCCESS'
  | 'CRITICAL'
  | 'MESSY_CRITICAL'
  | 'FAILURE'
  | 'BESTIAL_FAILURE';

export type StoryThemeActionType =
  | 'dialogue'
  | 'investigation'
  | 'combat'
  | 'stealth'
  | 'feeding'
  | 'travel';

export type StoryThemeBackdropType =
  | 'alley'
  | 'room'
  | 'corridor'
  | 'sewer'
  | 'salon';

export type StoryThemeAtmosphereType =
  | 'rain'
  | 'window_rain'
  | 'leaves'
  | 'flicker'
  | 'sewer_mist'
  | 'gold_dust';

export type StoryThemeRightActorType =
  | 'none'
  | 'informant'
  | 'victim'
  | 'vampire_noble'
  | 'guard'
  | 'phone';

export interface StoryTheme {
  id: string;
  slug: string;
  name: string;
  actionType: StoryThemeActionType;
  backdropType: StoryThemeBackdropType;
  atmosphereType: StoryThemeAtmosphereType;
  defaultRightActor: StoryThemeRightActorType;
  description?: string | null;
}

export interface StoryAdventureSummary {
  id: string;
  title: string;
  description: string;
  firstNodeId: string | null;
  maxCompletions?: number | null;
  exclusiveGroup?: string | null;
  lockedByExclusiveGroup?: boolean;
  exclusiveConflictTitle?: string | null;
  totalNodes: number;
  hasActiveProgress: boolean;
  currentNodeId?: string | null;
  completionCount: number;
  isCompleted: boolean;
}

export interface StoryChoice {
  id: string;
  nodeId: string;
  choiceText: string;
  attributeReq?: string | null;
  skillReq?: string | null;
  difficulty?: number | null;
  successNodeId?: string | null;
  failureNodeId?: string | null;
  customStyle?: string | null;
  themeId?: string | null;
  theme?: StoryTheme | null;
  requiredMoney?: number | null;
  requiredEquipmentId?: string | null;
  requiredEquipmentName?: string | null;
  directorOutcomeTag?: string | null;
}

export interface StoryNode {
  id: string;
  adventureId: string;
  narrativeText: string;
  speakerName?: string | null;
  backgroundImageUrl?: string | null;
  leftCharacterImageUrl?: string | null;
  rightCharacterImageUrl?: string | null;
  isEnding: boolean;
  themeId?: string | null;
  theme?: StoryTheme | null;
  requiredNpcSpecies?: string | null;
  requiredNpcId?: string | null;
  fallbackDeadNodeId?: string | null;
  routedViaDeadNpc?: boolean;
  choices: StoryChoice[];
}

export interface StoryProgress {
  id?: string;
  characterId?: string;
  adventureId?: string;
  currentNodeId?: string | null;
  isCompleted?: boolean;
  completionCount?: number;
  [key: string]: unknown;
}

export interface StoryAdventureProgressResponse {
  adventure: StoryAdventureSummary;
  progress: StoryProgress | null;
  currentNode: StoryNode | null;
}

export interface StoryRollDetails {
  poolName: string;
  totalDicePool: number;
  difficulty: number;
  regularDice: number[];
  hungerDice: number[];
  totalSuccesses: number;
  critPairs: number;
  isVictory: boolean;
  hasCritical: boolean;
  hasMessyCritical: boolean;
  hasBestialFailure: boolean;
  verdictType: StoryVerdictType;
  verdictTitle: string;
  verdictSubtitle: string;
}

export interface StoryRewards {
  exp?: number;
  money?: number;
  hunger?: number;
  [key: string]: unknown;
}

export interface StoryChoiceResponse {
  success: boolean;
  rollDetails: StoryRollDetails | null;
  newNode: StoryNode | null;
  rewards: StoryRewards | null;
  directorNotes?: string[];
  progress: StoryProgress | null;
  character: unknown;
  triggerCombat?: boolean;
  combatChoiceId?: string | null;
  combatEnemies?: Array<Record<string, unknown>> | null;
}

export interface StoryResetResponse {
  success: boolean;
  progress: StoryProgress | null;
  currentNode: StoryNode | null;
}
