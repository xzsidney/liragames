import { resolveMediaUrl } from '@/shared/lib/media';

const LOBBY_COVER_FALLBACKS = [
  '/story_assets/cenario_quarto_despertar.jpg',
  '/story_assets/cenario_corredor_massacre.jpg',
  '/story_assets/dark_alley.jpg',
] as const;

export const STORY_STAGE_FALLBACK_BG = '/story_assets/dark_alley.jpg';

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
