import { slugifyZoneName } from '@/features/character/model/radarMapping';
import type { RadarLocationNode } from '@/features/character/types/characterDetail';
import type { NewsChannel, NewsSeverity } from '@/features/rumors/types/rumors';

export interface DistrictMapTarget {
  zoneId: string;
  zoneSlug: string;
  districtId: string;
  districtName: string;
}

function normalizeLookupText(value?: string | null): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

/**
 * Procura um bairro dentro da árvore de zonas do radar para linkar direto no Mapa Tático.
 */
export function findDistrictMapTarget(
  zones: RadarLocationNode[],
  districtName?: string,
  districtSlug?: string,
): DistrictMapTarget | null {
  const normTargetName = normalizeLookupText(districtName);
  const normTargetSlug = normalizeLookupText(districtSlug);
  if (!normTargetName && !normTargetSlug) return null;

  for (const zone of zones) {
    for (const district of zone.children ?? []) {
      const dName = normalizeLookupText(district.name);
      const dSlug = slugifyZoneName(district.name);
      if (
        (normTargetName && (dName === normTargetName || dName.includes(normTargetName))) ||
        (normTargetSlug && dSlug === normTargetSlug)
      ) {
        return {
          zoneId: zone.id,
          zoneSlug: slugifyZoneName(zone.name),
          districtId: district.id,
          districtName: district.name,
        };
      }
    }
  }

  return null;
}

export const CHANNEL_META: Record<
  NewsChannel,
  {
    label: string;
    shortLabel: string;
    emoji: string;
    cardClass: string;
    badgeClass: string;
    accentTextClass: string;
    isMonoTerminal?: boolean;
  }
> = {
  TV_URGENT: {
    label: 'Plantão TV',
    shortLabel: 'Plantão TV',
    emoji: '📺',
    cardClass: 'border-red-500/40 bg-gradient-to-br from-charcoal via-charcoal to-blood-dark/25',
    badgeClass: 'border-red-500/50 bg-red-950/60 text-red-200',
    accentTextClass: 'text-red-300',
  },
  GAZETA: {
    label: 'Gazeta da Noite',
    shortLabel: 'Gazeta da Noite',
    emoji: '📰',
    cardClass: 'border-gold-antique/40 bg-gradient-to-br from-charcoal via-charcoal to-gold-antique/10',
    badgeClass: 'border-gold-antique/50 bg-gold-antique/15 text-gold-bright',
    accentTextClass: 'text-gold-bright',
  },
  SCHRECKNET: {
    label: 'SchreckNET',
    shortLabel: 'SchreckNET',
    emoji: '💀',
    cardClass: 'border-emerald-500/35 bg-gradient-to-br from-obsidian via-charcoal to-emerald-950/30',
    badgeClass: 'border-emerald-500/45 bg-emerald-950/65 text-emerald-300',
    accentTextClass: 'text-emerald-300',
    isMonoTerminal: true,
  },
};

export const SEVERITY_META: Record<
  NewsSeverity,
  {
    label: string;
    variant: 'blood' | 'gold' | 'muted';
  }
> = {
  CRITICAL: { label: 'Crítico', variant: 'blood' },
  WARNING: { label: 'Alerta', variant: 'gold' },
  INFO: { label: 'Boato', variant: 'muted' },
};
