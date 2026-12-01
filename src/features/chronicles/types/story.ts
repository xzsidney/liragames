export type StoryVerdictType =
  | 'SUCCESS'
  | 'CRITICAL'
  | 'MESSY_CRITICAL'
  | 'FAILURE'
  | 'BESTIAL_FAILURE';

export interface StoryAdventureSummary {
  id: string;
  title: string;
  description: string;
  firstNodeId: string | null;
  maxCompletions?: number | null;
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
  progress: StoryProgress | null;
  character: unknown;
}

export interface StoryResetResponse {
  success: boolean;
  progress: StoryProgress | null;
  currentNode: StoryNode | null;
}
