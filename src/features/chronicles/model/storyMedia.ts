import type { CharacterDetail } from '@/features/character/types/characterDetail';
import type { ChronicleStageScene } from '@/features/chronicles/model/chronicleStageMapper';
import type { StoryNode } from '@/features/chronicles/types/story';
import { resolveMediaUrl } from '@/shared/lib/media';

const LOBBY_COVER_FALLBACKS = [
  '/story_assets/cenario_quarto_despertar.jpg',
  '/story_assets/cenario_corredor_massacre.jpg',
  '/story_assets/dark_alley.jpg',
] as const;

export const STORY_STAGE_FALLBACK_BG = '/story_assets/crpg/bg_alley_rain.png';

/**
 * Resolve URLs de mídia de Crônicas/Visual Novel:
 * - Vazios/nulos retornam `null`
 * - `http://` ou `https://` retornam intactos
 * - `/story_assets/...` servem direto de `public/story_assets/`
 * - `/uploads/...` usam `resolveMediaUrl` (prefixando `API_BASE_URL`)
 * - Outros caminhos relativos recebem `/` inicial
 */
export function resolveStoryAssetUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith('/story_assets/')) {
    return trimmed;
  }

  if (trimmed.startsWith('/uploads/')) {
    return resolveMediaUrl(trimmed) || null;
  }

  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function getAdventureCoverFallback(index: number, title?: string): string {
  const normTitle = (title ?? '').toLowerCase();
  if (normTitle.includes('despertar') || normTitle.includes('sangue')) {
    return '/story_assets/cenario_quarto_despertar.jpg';
  }
  if (normTitle.includes('corredor') || normTitle.includes('massacre') || normTitle.includes('caça')) {
    return '/story_assets/cenario_corredor_massacre.jpg';
  }
  return LOBBY_COVER_FALLBACKS[index % LOBBY_COVER_FALLBACKS.length];
}

function isCustomExternalOrUpload(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith('/uploads/');
}

export function resolveChroniclePlayerPortrait(
  character: Pick<CharacterDetail, 'avatarUrl'> | null | undefined,
): string {
  const resolved = resolveMediaUrl(character?.avatarUrl);
  return resolved || '/story_assets/crpg/portrait_vampire.png';
}

export function resolveChronicleBackdropImage(
  node: Pick<StoryNode, 'backgroundImageUrl'>,
  scene: Pick<ChronicleStageScene, 'backdrop'>,
): string {
  if (isCustomExternalOrUpload(node.backgroundImageUrl)) {
    const resolved = resolveStoryAssetUrl(node.backgroundImageUrl);
    if (resolved) return resolved;
  }

  switch (scene.backdrop) {
    case 'salon':
      return '/story_assets/crpg/bg_speakeasy.png';
    case 'room':
      return '/story_assets/cenario_quarto_despertar.jpg';
    case 'corridor':
      return '/story_assets/cenario_corredor_massacre.jpg';
    case 'sewer':
    case 'alley':
    default:
      return '/story_assets/crpg/bg_alley_rain.png';
  }
}

export function resolveChronicleNpcLayerMedia(
  node: Pick<StoryNode, 'rightCharacterImageUrl' | 'speakerName'>,
  scene: Pick<ChronicleStageScene, 'rightActor'>,
): { src: string | null; isVideo: boolean } {
  const rawRight = node.rightCharacterImageUrl?.trim() ?? '';

  if (rawRight) {
    const lowerRight = rawRight.toLowerCase();
    let resolvedSrc: string | null = null;

    if (
      lowerRight.includes('/story_assets/') &&
      (lowerRight.includes('drunk_mortal') || lowerRight.includes('mortal'))
    ) {
      resolvedSrc = '/story_assets/crpg/portrait_drunk_mortal.png';
    } else if (isCustomExternalOrUpload(rawRight) || rawRight.startsWith('/story_assets/')) {
      resolvedSrc = resolveStoryAssetUrl(rawRight);
    }

    if (resolvedSrc) {
      return {
        src: resolvedSrc,
        isVideo: /\.(webm|mp4)(\?.*)?$/i.test(resolvedSrc),
      };
    }
  }

  // Se não há imagem de NPC explícita e o orador é NARRADOR, mantém Cena Solo limpa
  const normSpeaker = (node.speakerName ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
  if (!normSpeaker || normSpeaker === 'narrador' || normSpeaker === 'o narrador') {
    return { src: null, isVideo: false };
  }

  switch (scene.rightActor) {
    case 'victim':
      return { src: '/story_assets/crpg/portrait_drunk_mortal.png', isVideo: false };
    case 'informant':
    case 'vampire_noble':
    case 'guard':
      return { src: '/story_assets/crpg/portrait_informant.png', isVideo: false };
    case 'none':
    case 'phone':
    default:
      return { src: null, isVideo: false };
  }
}

export function resolveChronicleRightPortrait(
  node: Pick<StoryNode, 'rightCharacterImageUrl' | 'backgroundImageUrl'>,
  scene: Pick<ChronicleStageScene, 'rightActor' | 'backdrop'>,
): string {
  const rawRight = node.rightCharacterImageUrl?.trim() ?? '';

  if (rawRight) {
    const lowerRight = rawRight.toLowerCase();
    // Corrige imagens legadas em /story_assets/ com fundo branco (ex.: drunk_mortal / mortal)
    if (
      lowerRight.includes('/story_assets/') &&
      (lowerRight.includes('drunk_mortal') || lowerRight.includes('mortal'))
    ) {
      return '/story_assets/crpg/portrait_drunk_mortal.png';
    }

    if (isCustomExternalOrUpload(rawRight)) {
      const resolved = resolveStoryAssetUrl(rawRight);
      if (resolved) return resolved;
    }
  }

  switch (scene.rightActor) {
    case 'victim':
      return '/story_assets/crpg/portrait_drunk_mortal.png';
    case 'informant':
    case 'vampire_noble':
    case 'guard':
      return '/story_assets/crpg/portrait_informant.png';
    case 'none':
    case 'phone':
    default:
      return resolveChronicleBackdropImage(node, scene);
  }
}

export function resolveChronicleRightLabel(
  node: Pick<StoryNode, 'speakerName'>,
  scene: Pick<ChronicleStageScene, 'rightActor' | 'backdropLabel'>,
  characterName?: string | null,
): { title: string; subtitle: string | null; isSoloScene: boolean } {
  const isSolo = scene.rightActor === 'none' || scene.rightActor === 'phone';
  const rawSpeaker = node.speakerName?.trim() ?? '';
  const normSpeaker = rawSpeaker
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const normChar = (characterName ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const isGenericOrPlayer =
    !normSpeaker ||
    normSpeaker === 'narrador' ||
    normSpeaker === 'o narrador' ||
    normSpeaker === 'voce' ||
    (normChar && normSpeaker === normChar);

  if (!isGenericOrPlayer) {
    return {
      title: rawSpeaker,
      subtitle: isSolo ? '(CENA)' : null,
      isSoloScene: isSolo,
    };
  }

  switch (scene.rightActor) {
    case 'victim':
      return { title: 'Mortal Embriagado', subtitle: null, isSoloScene: false };
    case 'informant':
      return { title: 'Informante', subtitle: null, isSoloScene: false };
    case 'vampire_noble':
      return { title: 'Nobre da Corte', subtitle: null, isSoloScene: false };
    case 'guard':
      return { title: 'Guarda', subtitle: null, isSoloScene: false };
    case 'phone':
      return { title: 'Linha Oculta', subtitle: '(CENA)', isSoloScene: true };
    case 'none':
    default:
      return { title: scene.backdropLabel, subtitle: '(CENA)', isSoloScene: true };
  }
}
