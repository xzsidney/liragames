import type {
  StoryChoice,
  StoryNode,
  StoryThemeActionType,
  StoryThemeAtmosphereType,
  StoryThemeBackdropType,
  StoryThemeRightActorType,
} from '@/features/chronicles/types/story';

export type ChronicleSceneBackdrop = StoryThemeBackdropType;

export type ChronicleSceneAtmosphere = StoryThemeAtmosphereType;

export type ChronicleRightActor = StoryThemeRightActorType;

export type ChronicleActionType = StoryThemeActionType;

export type ChronicleActiveSpeakerSide = 'left' | 'right' | 'narrator';

export interface ChronicleStageScene {
  backdrop: ChronicleSceneBackdrop;
  backdropLabel: string;
  atmosphere: ChronicleSceneAtmosphere;
  rightActor: ChronicleRightActor;
  activeSpeakerSide: ChronicleActiveSpeakerSide;
  speakerLabel: string;
  actionType: ChronicleActionType;
  actionLabel: string | null;
}

function normalizeText(value?: string | null): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function includesAny(haystack: string, keywords: readonly string[]): boolean {
  return keywords.some((kw) => haystack.includes(kw));
}

const BACKDROP_LABELS: Record<ChronicleSceneBackdrop, string> = {
  alley: 'BECO NOTURNO',
  room: 'QUARTO • INTERIOR',
  corridor: 'CORREDOR • PENUMBRA',
  sewer: 'SUBTERRÂNEO',
  salon: 'SALÃO DA CORTE',
};

const ROOM_KEYWORDS = [
  'quarto',
  'sala',
  'cozinha',
  'escritorio',
  'casa',
  'banheiro',
  'cama',
  'apartamento',
  'despertar',
  'refugio',
  'alcapao',
] as const;
const CORRIDOR_KEYWORDS = ['corredor', 'porta', 'escada', 'predio', 'delegacia', 'carro'] as const;
const SEWER_KEYWORDS = ['esgoto', 'tunel', 'subterraneo', 'galpao', 'catacumba'] as const;
const SALON_KEYWORDS = ['leilao', 'salao', 'clube', 'corte', 'elisio', 'festa', 'coquetel'] as const;

const GUARD_KEYWORDS = [
  'policia',
  'guarda',
  'mercenario',
  'inquisicao',
  'soldado',
  'seguranca',
] as const;
const VAMPIRE_NOBLE_KEYWORDS = [
  'vampira',
  'senhora',
  'principe',
  'anciao',
  'primogenito',
  'elena',
  'cortes',
] as const;
const VICTIM_KEYWORDS = [
  'mortal',
  'vitima',
  'embriagado',
  'bebado',
  'transeunte',
  'homem',
  'mulher',
] as const;
const PHONE_KEYWORDS = ['telefone', 'voz'] as const;
const PLAYER_SPEAKER_KEYWORDS = ['voce', 'protagonista', 'jogador', 'seu personagem'] as const;

export function resolveChronicleBackdrop(
  node: Pick<StoryNode, 'backgroundImageUrl' | 'narrativeText'>,
  adventureTitle?: string | null,
): ChronicleSceneBackdrop {
  const combined = [
    normalizeText(node.backgroundImageUrl),
    normalizeText(node.narrativeText),
    normalizeText(adventureTitle),
  ]
    .filter(Boolean)
    .join(' ');

  if (includesAny(combined, ROOM_KEYWORDS)) return 'room';
  if (includesAny(combined, CORRIDOR_KEYWORDS)) return 'corridor';
  if (includesAny(combined, SEWER_KEYWORDS)) return 'sewer';
  if (includesAny(combined, SALON_KEYWORDS)) return 'salon';
  return 'alley';
}

export function resolveChronicleAtmosphere(
  backdrop: ChronicleSceneBackdrop,
  nodeId: string,
): ChronicleSceneAtmosphere {
  switch (backdrop) {
    case 'room':
      return 'window_rain';
    case 'corridor':
      return 'flicker';
    case 'sewer':
      return 'sewer_mist';
    case 'salon':
      return 'gold_dust';
    case 'alley':
    default:
      return hashString(nodeId) % 3 === 0 ? 'leaves' : 'rain';
  }
}

export function resolveChronicleRightActor(
  node: Pick<
    StoryNode,
    'rightCharacterImageUrl' | 'leftCharacterImageUrl' | 'speakerName' | 'narrativeText'
  >,
): ChronicleRightActor {
  const speakerNorm = normalizeText(node.speakerName);
  const rightImgNorm = normalizeText(node.rightCharacterImageUrl);
  const leftImgNorm = normalizeText(node.leftCharacterImageUrl);
  const narrativeNorm = normalizeText(node.narrativeText);

  const actorContext = [rightImgNorm, speakerNorm, narrativeNorm].filter(Boolean).join(' ');
  const isNarratorSpeaker = !speakerNorm || speakerNorm === 'narrador';
  const hasPhysicalNpcHint =
    Boolean(rightImgNorm) ||
    includesAny(actorContext, GUARD_KEYWORDS) ||
    includesAny(actorContext, VAMPIRE_NOBLE_KEYWORDS) ||
    includesAny(actorContext, VICTIM_KEYWORDS);

  if (includesAny(speakerNorm, PHONE_KEYWORDS) && !rightImgNorm) {
    return 'phone';
  }

  if (includesAny(actorContext, GUARD_KEYWORDS)) return 'guard';
  if (includesAny(actorContext, VAMPIRE_NOBLE_KEYWORDS)) return 'vampire_noble';
  if (includesAny(actorContext, VICTIM_KEYWORDS)) return 'victim';

  if (includesAny(speakerNorm, PHONE_KEYWORDS) && !hasPhysicalNpcHint) {
    return 'phone';
  }

  if (!isNarratorSpeaker && !includesAny(speakerNorm, PLAYER_SPEAKER_KEYWORDS)) {
    return 'informant';
  }

  if (rightImgNorm && rightImgNorm !== leftImgNorm) {
    return 'informant';
  }

  return 'none';
}

export function resolveActiveSpeakerSide(
  speakerName: string | null | undefined,
  rightActor: ChronicleRightActor,
  characterName?: string | null,
): ChronicleActiveSpeakerSide {
  const speakerNorm = normalizeText(speakerName);
  if (!speakerNorm || speakerNorm === 'narrador') {
    return 'narrator';
  }

  const charNorm = normalizeText(characterName);
  if (
    includesAny(speakerNorm, PLAYER_SPEAKER_KEYWORDS) ||
    (charNorm && speakerNorm === charNorm)
  ) {
    return 'left';
  }

  if (rightActor !== 'none') {
    return 'right';
  }

  return 'narrator';
}

const ACTION_LABELS: Record<ChronicleActionType, string | null> = {
  dialogue: null,
  investigation: '🔍 INVESTIGAÇÃO',
  combat: '⚔ COMBATE',
  stealth: '👁 FURTIVIDADE',
  feeding: '🩸 CAÇADA',
  travel: '👣 DESLOCAMENTO',
};

function inferActionTypeFromChoice(choice?: StoryChoice | null): ChronicleActionType {
  if (!choice) return 'dialogue';
  if (choice.theme?.actionType) return choice.theme.actionType;

  const skillNorm = normalizeText(choice.skillReq);
  const textNorm = normalizeText(choice.choiceText);
  const combined = `${skillNorm} ${textNorm}`;

  if (includesAny(combined, ['investigacao', 'percepcao', 'analis', 'procur', 'examin', 'vasculh'])) {
    return 'investigation';
  }
  if (includesAny(combined, ['briga', 'armas', 'atac', 'lut', 'golpe', 'combate', 'dispar'])) {
    return 'combat';
  }
  if (includesAny(combined, ['furtividade', 'escond', 'esgueir', 'silencio'])) {
    return 'stealth';
  }
  if (includesAny(combined, ['mord', 'sangue', 'aliment', 'cacar', 'predador'])) {
    return 'feeding';
  }
  return 'dialogue';
}

export function mapStoryNodeToStageScene(
  node: StoryNode,
  adventureTitle?: string | null,
  characterName?: string | null,
  activeChoice?: StoryChoice | null,
): ChronicleStageScene {
  const nodeTheme = node.theme ?? null;
  const choiceTheme = activeChoice?.theme ?? null;

  const backdrop =
    choiceTheme?.backdropType ??
    nodeTheme?.backdropType ??
    resolveChronicleBackdrop(node, adventureTitle);

  const atmosphere =
    choiceTheme?.atmosphereType ??
    nodeTheme?.atmosphereType ??
    resolveChronicleAtmosphere(backdrop, node.id);

  const inferredRightActor = resolveChronicleRightActor(node);
  const rightActor =
    choiceTheme?.defaultRightActor && choiceTheme.defaultRightActor !== 'none'
      ? choiceTheme.defaultRightActor
      : nodeTheme?.defaultRightActor && inferredRightActor === 'none'
        ? nodeTheme.defaultRightActor
        : inferredRightActor;

  const activeSpeakerSide = resolveActiveSpeakerSide(
    node.speakerName,
    rightActor,
    characterName,
  );

  const actionType: ChronicleActionType =
    choiceTheme?.actionType ??
    (activeChoice ? inferActionTypeFromChoice(activeChoice) : nodeTheme?.actionType ?? 'dialogue');

  const rawSpeaker = node.speakerName?.trim();
  const speakerLabel = rawSpeaker ? rawSpeaker.toUpperCase() : 'O NARRADOR';

  return {
    backdrop,
    backdropLabel: BACKDROP_LABELS[backdrop],
    atmosphere,
    rightActor,
    activeSpeakerSide,
    speakerLabel,
    actionType,
    actionLabel: ACTION_LABELS[actionType],
  };
}
