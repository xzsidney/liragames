export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://api.liragames.com.br'
).replace(/\/+$/, '');

/**
 * Resolve caminhos de mídia do back-end (`/uploads/...`) mantendo URLs absolutas
 * ou assets locais do front-end (`/images/...`, `/story_assets/...`) intactos.
 */
export function resolveMediaUrl(path?: string | null): string {
  if (!path) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(path)) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized.startsWith('/uploads/')) {
    return `${API_BASE_URL}${normalized}`;
  }
  return normalized;
}
