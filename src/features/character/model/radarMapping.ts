import { parseJsonSafe } from '@/features/character/model/refugeVisuals';
import type {
  RadarDistrictAttributes,
  RadarDistrictNode,
  RadarLocationNode,
} from '@/features/character/types/characterDetail';
import type { TacticalRadarBlip } from '@/shared/components/TacticalRadar';

export const ZONE_ORDER = [
  'zona-central',
  'zona-norte',
  'zona-oeste',
  'zona-leste',
  'zona-sul',
] as const;

const ZONE_COLORS: Record<string, string> = {
  'zona-central': '#F0D080',
  'zona-norte': '#34D399',
  'zona-oeste': '#C084FC',
  'zona-leste': '#F97316',
  'zona-sul': '#F87171',
};

export function slugifyZoneName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getZoneColor(zoneName: string): string {
  const slug = slugifyZoneName(zoneName);
  return ZONE_COLORS[slug] ?? '#C9A84C';
}

export function sortRadarZones(zones: RadarLocationNode[]): RadarLocationNode[] {
  return [...zones].sort((a, b) => {
    const slugA = slugifyZoneName(a.name);
    const slugB = slugifyZoneName(b.name);
    const idxA = ZONE_ORDER.indexOf(slugA as (typeof ZONE_ORDER)[number]);
    const idxB = ZONE_ORDER.indexOf(slugB as (typeof ZONE_ORDER)[number]);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.name.localeCompare(b.name, 'pt-BR');
  });
}

export interface LocationContext {
  zone: RadarLocationNode;
  zoneSlug: string;
  district: RadarDistrictNode;
}

export function findLocationContext(
  zones: RadarLocationNode[],
  locationId?: string | null,
): LocationContext | null {
  if (!locationId) return null;
  for (const zone of zones) {
    const match = zone.children?.find((d) => d.id === locationId);
    if (match) {
      return {
        zone,
        zoneSlug: slugifyZoneName(zone.name),
        district: match,
      };
    }
  }
  return null;
}

export function findZoneBySlug(
  zones: RadarLocationNode[],
  zoneSlug?: string | null,
): RadarLocationNode | null {
  if (!zoneSlug) return null;
  return (
    zones.find((z) => z.id === zoneSlug || slugifyZoneName(z.name) === zoneSlug) ?? null
  );
}

export function getDistrictAttributes(district: RadarDistrictNode): RadarDistrictAttributes {
  return parseJsonSafe<RadarDistrictAttributes>(district.attributes, {});
}

export function getFactionBlipColor(dominioFaccao?: string): string {
  const text = (dominioFaccao ?? '').toLowerCase();
  if (text.includes('ventrue') || text.includes('camarilla')) return '#F0D080';
  if (text.includes('anarquista') || text.includes('brujah') || text.includes('ministry')) {
    return '#FBBF24';
  }
  if (text.includes('hecata') || text.includes('giovanni') || text.includes('tremere')) {
    return '#C084FC';
  }
  if (text.includes('nosferatu') || text.includes('lobisomem') || text.includes('garou')) {
    return '#34D399';
  }
  if (text.includes('mago') || text.includes('tecnocracia') || text.includes('tradi')) {
    return '#38BDF8';
  }
  if (text.includes('caçador') || text.includes('cacador') || text.includes('inquis')) {
    return '#F59E0B';
  }
  if (text.includes('toreador') || text.includes('vampiro')) return '#F87171';
  return '#E4E4E7';
}

export function mapDistrictsToRadarBlips(
  districts: RadarDistrictNode[],
  options: {
    currentLocationId?: string | null;
    havenLocationId?: string | null;
  } = {},
): TacticalRadarBlip[] {
  const total = districts.length;
  if (total === 0) return [];

  return districts.map((district, index) => {
    const attrs = getDistrictAttributes(district);
    const isRumor = district.knownStatus === 'RUMOR';

    // Distribuição determinística em 2 anéis internos (evita colisões e cortes nas bordas)
    const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
    const radius = total <= 5 ? 28 : index % 2 === 0 ? 35 : 20;
    const x = Math.round((50 + Math.cos(angle) * radius) * 10) / 10;
    const y = Math.round((50 + Math.sin(angle) * radius) * 10) / 10;

    return {
      id: district.id,
      label: district.name,
      shortLabel: isRumor ? '?' : district.name,
      x,
      y,
      color: isRumor ? '#94949E' : getFactionBlipColor(attrs.dominio_faccao),
      status: isRumor ? 'RUMOR' : 'DISCOVERED',
      isCurrentLocation: district.id === options.currentLocationId,
      isHaven: district.id === options.havenLocationId,
    };
  });
}
