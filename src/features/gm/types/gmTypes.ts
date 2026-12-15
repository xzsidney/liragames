export type WorldSpeciesType = 'VAMPIRE' | 'HUMAN' | 'HUNTER' | 'WEREWOLF' | 'MAGE';

export type WorldRelationType =
  | 'ALLY'
  | 'CONTACT'
  | 'ENEMY'
  | 'SIRE'
  | 'DOMITOR'
  | 'FAMILY'
  | 'PACKMATE'
  | 'CABAL'
  | 'CELL'
  | 'HUNTER_TARGET'
  | 'RIVAL';

export type ActiveScheduleType = 'DAY' | 'NIGHT' | 'BOTH';
export type CharacterStatusType = 'ALIVE' | 'TORPOR' | 'DEAD' | 'MISSING' | 'IMPRISONED';

export type GmTabKey =
  | 'overview'
  | 'population'
  | 'districts'
  | 'players'
  | 'missions'
  | 'stories'
  | 'world-director'
  | 'arenas';

export interface DefinitionArenaNpcItem {
  id?: string;
  slotOrder: number;
  species: WorldSpeciesType;
  npcId: string;
}

export interface DefinitionArenaItem {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  backdropUrl: string;
  floorUrl?: string | null;
  backdropTranslateY: number;
  floorTranslateY: number;
  playerLeftPct: number;
  playerBottomPct: number;
  playerScale: number;
  enemyLeftPct: number;
  enemyBottomPct: number;
  enemyScale: number;
  playerFlipX: boolean;
  enemyFlipX: boolean;
  isActive: boolean;
  npcs?: DefinitionArenaNpcItem[];
}

export interface ArenaAssetItem {
  filename: string;
  url: string;
}

export interface ArenaAssetsResponse {
  arenas: ArenaAssetItem[];
  sprites: ArenaAssetItem[];
}

export interface GmArenasResponse {
  arenas: DefinitionArenaItem[];
  bindings: {
    locations: Array<{
      id: string;
      name: string;
      arenaId?: string | null;
      arenaBackdropUrl?: string | null;
    }>;
    missionActions: Array<{
      id: string;
      missionId: string;
      stepOrder: number;
      name: string;
      triggerCombatOn: string;
      arenaId?: string | null;
      arenaBackdropUrl?: string | null;
      DefinitionMissionIdle?: { id: string; title: string; locationId?: string | null } | null;
    }>;
  };
}

export interface SpeciesMeta {
  species: WorldSpeciesType;
  label: string;
  pluralLabel: string;
  badgeVariant: 'blood' | 'muted' | 'gold' | 'emerald' | 'active';
  accentClass: string;
}

export const SPECIES_LIST: WorldSpeciesType[] = [
  'VAMPIRE',
  'HUMAN',
  'HUNTER',
  'WEREWOLF',
  'MAGE',
];

export const SPECIES_META: Record<WorldSpeciesType, SpeciesMeta> = {
  VAMPIRE: {
    species: 'VAMPIRE',
    label: 'Vampiro',
    pluralLabel: 'Vampiros',
    badgeVariant: 'blood',
    accentClass: 'text-red-300',
  },
  HUMAN: {
    species: 'HUMAN',
    label: 'Humano',
    pluralLabel: 'Humanos',
    badgeVariant: 'muted',
    accentClass: 'text-zinc-200',
  },
  HUNTER: {
    species: 'HUNTER',
    label: 'Caçador',
    pluralLabel: 'Caçadores',
    badgeVariant: 'gold',
    accentClass: 'text-amber-300',
  },
  WEREWOLF: {
    species: 'WEREWOLF',
    label: 'Lobisomem',
    pluralLabel: 'Lobisomens',
    badgeVariant: 'emerald',
    accentClass: 'text-emerald-300',
  },
  MAGE: {
    species: 'MAGE',
    label: 'Mago',
    pluralLabel: 'Magos',
    badgeVariant: 'active',
    accentClass: 'text-purple-300',
  },
};

export const RELATION_LABELS: Record<WorldRelationType, string> = {
  ALLY: 'Aliado',
  CONTACT: 'Contato',
  ENEMY: 'Inimigo',
  SIRE: 'Senhor (Sire)',
  DOMITOR: 'Domitor (Sangue)',
  FAMILY: 'Família',
  PACKMATE: 'Matilha',
  CABAL: 'Cabala',
  CELL: 'Célula',
  HUNTER_TARGET: 'Alvo de Caça',
  RIVAL: 'Rival',
};

export const RELATION_TYPES = Object.keys(RELATION_LABELS) as WorldRelationType[];

export const STATUS_OPTIONS: Array<{ value: CharacterStatusType; label: string }> = [
  { value: 'ALIVE', label: 'Ativo / Vivo' },
  { value: 'TORPOR', label: 'Em Torpor' },
  { value: 'MISSING', label: 'Desaparecido' },
  { value: 'IMPRISONED', label: 'Aprisionado' },
  { value: 'DEAD', label: 'Morto / Morte Final' },
];

export const SCHEDULE_OPTIONS: Array<{ value: ActiveScheduleType; label: string }> = [
  { value: 'NIGHT', label: 'Noite' },
  { value: 'DAY', label: 'Dia' },
  { value: 'BOTH', label: 'Dia e Noite' },
];

export interface GmOverviewResponse {
  isLeadMaster: boolean;
  stats: {
    adventuresCount: number;
    nodesCount: number;
    missionsCount: number;
    npcsCount: number;
    populationBreakdown: {
      vampires: number;
      humans: number;
      hunters: number;
      werewolves: number;
      mages: number;
    };
    playersCount: number;
    locationsCount: number;
    equipmentsCount: number;
  };
  recentLogs: Array<{
    id: string;
    characterId: string;
    eventType: string;
    description: string;
    createdAt: string;
    character?: {
      id: string;
      name: string;
      concept?: string | null;
      avatarUrl?: string | null;
      isNpc: boolean;
    };
  }>;
}

export interface UnifiedPopulationItem {
  id: string;
  species: WorldSpeciesType;
  name: string;
  title: string | null;
  concept: string | null;
  faction: string | null;
  avatarUrl: string | null;
  combatSpriteUrl?: string | null;
  status: string;
  threatTier: number;
  activeSchedule: ActiveScheduleType;
  isNpc: boolean;
  isUnique: boolean;
  isProtected?: boolean;
  currentLocationId: string | null;
  homeLocationId: string | null;
}

export interface PopulationListResponse {
  total: number;
  counts: Record<WorldSpeciesType, number>;
  items: UnifiedPopulationItem[];
}

export interface EnrichedWorldRelationship {
  id: string;
  sourceType: WorldSpeciesType;
  sourceId: string;
  targetType: WorldSpeciesType;
  targetId: string;
  relationType: WorldRelationType;
  affinity: number;
  notesJson?: { note?: string; zone?: string } | Record<string, unknown> | null;
  sourceName?: string | null;
  sourceAvatarUrl?: string | null;
  targetName?: string | null;
  targetAvatarUrl?: string | null;
  createdAt?: string;
}

export interface CompendiumLocation {
  id: string;
  name: string;
  description?: string | null;
  level: number;
  parentId?: string | null;
  attributes?: string | Record<string, unknown> | null;
  arenaBackdropUrl?: string | null;
}

export interface DefinitionClanItem {
  id: string;
  name: string;
  sect?: string | null;
  weakness?: string | null;
  disciplines?: string | null;
  description?: string | null;
}

export interface DefinitionAttributeItem {
  id: string;
  name: string;
  description: string;
  type: 'FISICO' | 'SOCIAL' | 'MENTAL';
  gameStyle?: string;
}

export interface DefinitionSkillItem {
  id: string;
  name: string;
  description: string;
  type: 'TALENTOS' | 'PERICIAS' | 'CONHECIMENTOS' | string;
  gameStyle?: string;
}

export interface DefinitionDisciplineItem {
  id: string;
  name: string;
  description?: string;
  DefinitionDisciplinePowers?: Array<{
    id: string;
    name: string;
    level: number;
  }>;
}

export interface WerewolfCatalog {
  auspices: Array<{ id: string; slug: string; name: string; moonPhase?: string }>;
  tribes: Array<{ id: string; slug: string; name: string; patron?: string }>;
  gifts: Array<{ id: string; slug: string; name: string; category?: string; renownType?: string }>;
  rites: Array<{ id: string; slug: string; name: string; category?: string }>;
}

export interface HunterCatalog {
  creeds: Array<{ id: string; slug: string; name: string; driveSuggestion?: string }>;
  edges: Array<{
    id: string;
    slug: string;
    name: string;
    category?: string;
    perks?: Array<{ id: string; slug: string; name: string }>;
  }>;
  perks: Array<{ id: string; slug: string; name: string }>;
}

export interface MageCatalog {
  traditions: Array<{ id: string; slug: string; name: string; factionGroup?: string }>;
  spheres: Array<{ id: string; slug: string; name: string }>;
  rotes: Array<{ id: string; slug: string; name: string; traditionId?: string | null }>;
}

export interface PopulationDetailResponse {
  species: WorldSpeciesType;
  character: Record<string, any>;
  attributes?: Array<Record<string, any>>;
  skills?: Array<Record<string, any>>;
  backgrounds?: Array<Record<string, any>>;
  meritsFlaws?: Array<Record<string, any>>;
  equipments?: Array<Record<string, any>>;
  relationships: EnrichedWorldRelationship[];
}

export interface GmPlayerSummary {
  id: string;
  name: string;
  concept?: string | null;
  generation: number;
  hunger: number;
  humanity: number;
  healthMax: number;
  healthDamageSuperficial: number;
  healthDamageAggravated: number;
  willpowerMax: number;
  willpowerDamageSuperficial: number;
  willpowerDamageAggravated: number;
  experienceTotal: number;
  money: number;
  currentLocationId?: string | null;
  homeLocationId?: string | null;
  DefinitionClan?: { id: string; name: string };
  User?: { id: string; name: string; email: string };
  CharacterKnownLocations?: Array<{
    id: string;
    locationId: string;
    status: 'RUMOR' | 'DISCOVERED';
    DefinitionLocation?: { id: string; name: string; level: number; parentId?: string | null };
  }>;
}

export type CombatTriggerMode = 'NONE' | 'ALWAYS' | 'ON_FAILURE';

export interface CombatEnemySeedRef {
  id: string;
  name: string;
  species?: WorldSpeciesType | string;
  epithet?: string;
  clan?: string;
  threatTier?: number;
  level?: number;
  tier?: string;
  spriteUrl?: string | null;
  combatSpriteUrl?: string | null;
  attributes?: Record<string, number>;
  abilities?: Record<string, number>;
  disciplines?: Record<string, number>;
}

export interface GmMissionIdleAction {
  id: string;
  missionId: string;
  stepOrder: number;
  name: string;
  description: string;
  difficulty: number;
  attributeReq?: string | null;
  skillReq?: string | null;
  successText: string;
  failureText: string;
  triggerCombatOn?: CombatTriggerMode;
  combatEnemiesJson?: CombatEnemySeedRef[] | null;
  arenaBackdropUrl?: string | null;
}

export interface GmMissionIdle {
  id: string;
  title: string;
  description: string;
  locationId?: string | null;
  durationMinutes: number;
  baseDifficulty: number;
  category: string;
  allowedRequirements?: Record<string, unknown> | null;
  rewardsJson?: Record<string, unknown> | null;
  penaltiesJson?: Record<string, unknown> | null;
  maxCompletions?: number | null;
  userId?: string | null;
  Actions?: GmMissionIdleAction[];
}

export interface GmStoryTheme {
  id: string;
  slug: string;
  name: string;
  actionType: string;
  backdropType: string;
  atmosphereType: string;
  defaultRightActor: string;
  description?: string | null;
}

export interface GmStoryChoice {
  id: string;
  nodeId: string;
  choiceText: string;
  attributeReq?: string | null;
  skillReq?: string | null;
  difficulty: number;
  successNodeId?: string | null;
  failureNodeId?: string | null;
  customStyle?: string | null;
  themeId?: string | null;
  theme?: GmStoryTheme | null;
  requiredMoney?: number | null;
  requiredEquipmentId?: string | null;
  directorOutcomeTag?: string | null;
  triggerCombatOn?: CombatTriggerMode;
  combatEnemiesJson?: CombatEnemySeedRef[] | null;
  arenaBackdropUrl?: string | null;
}

export interface GmStoryNode {
  id: string;
  adventureId: string;
  narrativeText: string;
  speakerName?: string | null;
  backgroundImageUrl?: string | null;
  leftCharacterImageUrl?: string | null;
  rightCharacterImageUrl?: string | null;
  isEnding: boolean;
  themeId?: string | null;
  theme?: GmStoryTheme | null;
  requiredNpcSpecies?: string | null;
  requiredNpcId?: string | null;
  fallbackDeadNodeId?: string | null;
  choices?: GmStoryChoice[];
}

export interface CompendiumEquipmentItem {
  id: string;
  name: string;
  type: string;
  cost?: string | null;
}

export type WorldNewsChannel = 'TV_URGENT' | 'GAZETA' | 'SCHRECKNET';
export type WorldNewsSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface WorldNewsFeedItem {
  id: string;
  channel: WorldNewsChannel;
  headline: string;
  body: string;
  severity: WorldNewsSeverity;
  districtId?: string | null;
  district?: { id: string; name: string } | null;
  sourceType: 'AUTO_DIRECTOR' | 'GM_MANUAL';
  incidentCount: number;
  createdAt: string;
}

export interface WorldDirectorRuleItem {
  id: string;
  name: string;
  triggerEvent: string;
  targetMissionId?: string | null;
  targetDistrictId?: string | null;
  channel: WorldNewsChannel;
  severity: WorldNewsSeverity;
  headlineTemplates: string[];
  bodyTemplates: string[];
  applyTagCode?: string | null;
  tagDurationMinutes?: number | null;
  heatDelta: number;
  cooldownMinutes: number;
  unlockCleanupMissionId?: string | null;
  isActive: boolean;
}

export interface WorldDistrictStateItem {
  districtId: string;
  districtName: string;
  parentId?: string | null;
  heatLevel: number;
  scarcity: number;
  lastIncidentAt?: string | null;
  difficultyPenalty: number;
}

export interface GmStoryAdventure {
  id: string;
  title: string;
  description?: string | null;
  firstNodeId?: string | null;
  maxCompletions?: number | null;
  exclusiveGroup?: string | null;
  userId?: string | null;
  nodes?: GmStoryNode[];
  createdAt?: string;
}
