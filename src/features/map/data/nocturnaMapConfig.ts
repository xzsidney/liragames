import { slugifyZoneName } from '@/features/character/model/radarMapping';
import type {
  HotelTierDefinition,
  MapPoint,
  NocturnaZoneConfig,
  NocturnaZoneSlug,
} from '@/features/map/types/mapTypes';

export const NOCTURNA_MACRO_ART = {
  desktop: '/maps/nocturna_macro_desktop.png',
  mobile: '/maps/nocturna_macro_mobile.png',
} as const;

export const NOCTURNA_ZONES: NocturnaZoneConfig[] = [
  {
    id: 'zona-norte',
    name: 'Zona Norte',
    color: '#10b981',
    glow: 'rgba(16, 185, 129, 0.5)',
    desktopImage: '/maps/zone_norte_desktop.png',
    mobileImage: '/maps/zone_norte_mobile.png',
    description:
      'Rotas rodoviárias estratégicas, serras tropicais impenetráveis e vilas de transportadoras com galpões maciços.',
    macro: { desktop: { x: 47, y: 20 }, mobile: { x: 58, y: 17 } },
    districtCoords: {
      'cantareira-serra': { desktop: { x: 41, y: 20 }, mobile: { x: 50, y: 16 } },
      tremembe: { desktop: { x: 74, y: 27 }, mobile: { x: 76, y: 32 } },
      brasilandia: { desktop: { x: 16, y: 38 }, mobile: { x: 24, y: 34 } },
      tucuruvi: { desktop: { x: 54, y: 40 }, mobile: { x: 72, y: 47 } },
      jacana: { desktop: { x: 86, y: 41 }, mobile: { x: 27, y: 50 } },
      'casa-verde': { desktop: { x: 22, y: 66 }, mobile: { x: 24, y: 65 } },
      santana: { desktop: { x: 52, y: 62 }, mobile: { x: 64, y: 61 } },
      'vila-maria': { desktop: { x: 81, y: 69 }, mobile: { x: 73, y: 76 } },
    },
  },
  {
    id: 'zona-oeste',
    name: 'Zona Oeste',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.5)',
    desktopImage: '/maps/zone_oeste_desktop.png',
    mobileImage: '/maps/zone_oeste_mobile.png',
    description:
      'Região rica, desenvolvida, com forte aparato tecnológico corporativo, ladeiras nobres e bolhas universitárias.',
    macro: { desktop: { x: 20, y: 45 }, mobile: { x: 22, y: 28 } },
    districtCoords: {
      lapa: { desktop: { x: 20, y: 24 }, mobile: { x: 25, y: 14 } },
      'barra-funda': { desktop: { x: 52, y: 17 }, mobile: { x: 74, y: 17 } },
      pompeia: { desktop: { x: 34, y: 31 }, mobile: { x: 26, y: 29 } },
      perdizes: { desktop: { x: 68, y: 26 }, mobile: { x: 72, y: 31 } },
      'vila-leopoldina': { desktop: { x: 16, y: 48 }, mobile: { x: 24, y: 62 } },
      'vila-madalena': { desktop: { x: 58, y: 45 }, mobile: { x: 28, y: 46 } },
      'alto-de-pinheiros': { desktop: { x: 84, y: 46 }, mobile: { x: 75, y: 48 } },
      jaguare: { desktop: { x: 18, y: 71 }, mobile: { x: 24, y: 77 } },
      butanta: { desktop: { x: 42, y: 72 }, mobile: { x: 74, y: 78 } },
      pinheiros: { desktop: { x: 76, y: 71 }, mobile: { x: 75, y: 63 } },
    },
  },
  {
    id: 'zona-central',
    name: 'Zona Central',
    color: '#e11d48',
    glow: 'rgba(225, 29, 72, 0.55)',
    desktopImage: '/maps/nocturna_map_desktop.png',
    mobileImage: '/maps/nocturna_map_mobile.png',
    description:
      'Ruas estreitas, prédios históricos ocupados, forte contraste entre o dia caótico e a noite fantasmagórica.',
    macro: { desktop: { x: 49, y: 47 }, mobile: { x: 47, y: 39 } },
    districtCoords: {
      'bom-retiro': { desktop: { x: 35, y: 21 }, mobile: { x: 26, y: 17 } },
      luz: { desktop: { x: 54, y: 22 }, mobile: { x: 74, y: 19 } },
      'santa-ifigenia': { desktop: { x: 38, y: 31 }, mobile: { x: 27, y: 42 } },
      'se-centro-velho': { desktop: { x: 55, y: 33 }, mobile: { x: 73, y: 31 } },
      higienopolis: { desktop: { x: 21, y: 38 }, mobile: { x: 24, y: 30 } },
      republica: { desktop: { x: 39, y: 43 }, mobile: { x: 73, y: 43 } },
      cambuci: { desktop: { x: 74, y: 45 }, mobile: { x: 75, y: 56 } },
      consolacao: { desktop: { x: 25, y: 54 }, mobile: { x: 26, y: 55 } },
      'bela-vista-bixiga': { desktop: { x: 52, y: 54 }, mobile: { x: 27, y: 69 } },
      liberdade: { desktop: { x: 71, y: 61 }, mobile: { x: 74, y: 71 } },
    },
  },
  {
    id: 'zona-leste',
    name: 'Zona Leste',
    color: '#f97316',
    glow: 'rgba(249, 115, 22, 0.5)',
    desktopImage: '/maps/zone_leste_desktop.png',
    mobileImage: '/maps/zone_leste_mobile.png',
    description:
      'Densidade demográfica absurda, mercados negros, herança industrial desativada e forte resistência de comunidades.',
    macro: { desktop: { x: 82, y: 49 }, mobile: { x: 78, y: 49 } },
    districtCoords: {
      bras: { desktop: { x: 16, y: 27 }, mobile: { x: 25, y: 13 } },
      tatuape: { desktop: { x: 43, y: 25 }, mobile: { x: 27, y: 44 } },
      penha: { desktop: { x: 64, y: 19 }, mobile: { x: 76, y: 30 } },
      'sao-miguel-paulista': { desktop: { x: 86, y: 21 }, mobile: { x: 25, y: 60 } },
      belenzinho: { desktop: { x: 18, y: 49 }, mobile: { x: 74, y: 15 } },
      'vila-formosa': { desktop: { x: 45, y: 51 }, mobile: { x: 75, y: 46 } },
      itaquera: { desktop: { x: 81, y: 36 }, mobile: { x: 36, y: 76 } },
      mooca: { desktop: { x: 22, y: 71 }, mobile: { x: 24, y: 28 } },
      sapopemba: { desktop: { x: 56, y: 74 }, mobile: { x: 75, y: 62 } },
      'cidade-tiradentes': { desktop: { x: 83, y: 68 }, mobile: { x: 78, y: 78 } },
    },
  },
  {
    id: 'zona-sul',
    name: 'Zona Sul',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.5)',
    desktopImage: '/maps/zone_sul_desktop.png',
    mobileImage: '/maps/zone_sul_mobile.png',
    description:
      'O maior contraste da cidade: muralhas corporativas de vidro blindado e periferias imensas marcadas pela mata e mananciais.',
    macro: { desktop: { x: 50, y: 74 }, mobile: { x: 46, y: 72 } },
    districtCoords: {
      jardins: { desktop: { x: 14, y: 16 }, mobile: { x: 74, y: 14 } },
      'itaim-bibi': { desktop: { x: 31, y: 19 }, mobile: { x: 25, y: 13 } },
      'vila-olimpia': { desktop: { x: 52, y: 18 }, mobile: { x: 24, y: 27 } },
      moema: { desktop: { x: 77, y: 24 }, mobile: { x: 75, y: 28 } },
      'campo-limpo': { desktop: { x: 17, y: 45 }, mobile: { x: 24, y: 60 } },
      'santo-amaro': { desktop: { x: 43, y: 43 }, mobile: { x: 26, y: 44 } },
      jabaquara: { desktop: { x: 76, y: 46 }, mobile: { x: 75, y: 46 } },
      'capao-redondo': { desktop: { x: 16, y: 70 }, mobile: { x: 76, y: 61 } },
      interlagos: { desktop: { x: 43, y: 75 }, mobile: { x: 30, y: 76 } },
      grajau: { desktop: { x: 81, y: 74 }, mobile: { x: 75, y: 78 } },
    },
  },
];

export const NOCTURNA_ZONES_BY_SLUG: Record<NocturnaZoneSlug, NocturnaZoneConfig> = {
  'zona-norte': NOCTURNA_ZONES[0],
  'zona-oeste': NOCTURNA_ZONES[1],
  'zona-central': NOCTURNA_ZONES[2],
  'zona-leste': NOCTURNA_ZONES[3],
  'zona-sul': NOCTURNA_ZONES[4],
};

export const DISTRICT_SLUG_ALIASES: Record<string, string> = {
  se: 'se-centro-velho',
  'centro-velho': 'se-centro-velho',
  centro: 'se-centro-velho',
  'bela-vista': 'bela-vista-bixiga',
  bixiga: 'bela-vista-bixiga',
  'jardins-europa-paulista': 'jardins',
  'jardins-europa': 'jardins',
  'jardins-paulista': 'jardins',
  'serra-da-cantareira': 'cantareira-serra',
  cantareira: 'cantareira-serra',
  belem: 'belenzinho',
  'sao-miguel': 'sao-miguel-paulista',
  'santa-ephigenia': 'santa-ifigenia',
};

export const HOTEL_TIERS_CATALOG: HotelTierDefinition[] = [
  {
    stars: 1,
    name: 'Pensão "O Repouso das Sombras"',
    cost: 150,
    willpowerHeal: 1,
    hungerBonus: 0,
    description: 'Quarto simples com cortinas velhas e tranca de metal.',
  },
  {
    stars: 2,
    name: 'Motel Neon Blackout',
    cost: 350,
    willpowerHeal: 2,
    hungerBonus: 0,
    description: 'Persiana blackout reforçada, sem janelas para a avenida.',
  },
  {
    stars: 3,
    name: 'Grand Hotel Nocturna',
    cost: 800,
    willpowerHeal: 3,
    hungerBonus: 0,
    description: 'Suíte executiva com isolamento acústico e serviço discreto.',
  },
  {
    stars: 4,
    name: 'Palace Boutique Hotel',
    cost: 1800,
    willpowerHeal: 4,
    hungerBonus: 0,
    description: 'Suíte de luxo com cortinas automatizadas à prova de luz.',
  },
  {
    stars: 5,
    name: 'The Elysium Royal Suite',
    cost: 4000,
    willpowerHeal: 10,
    hungerBonus: 1,
    description:
      'Suíte presidencial blindada em cobertura, com cofre e bolsa de sangue O-negativo fresca.',
  },
];

export function getZoneConfig(zoneSlugOrName?: string | null): NocturnaZoneConfig | null {
  if (!zoneSlugOrName) return null;
  const slug = slugifyZoneName(zoneSlugOrName) as NocturnaZoneSlug;
  return NOCTURNA_ZONES_BY_SLUG[slug] ?? null;
}

function generateDeterministicFallbackPoint(
  index: number,
  total: number,
  isPortrait: boolean,
): MapPoint {
  const safeTotal = Math.max(1, total);
  const cols = isPortrait
    ? Math.min(2, safeTotal)
    : Math.min(4, Math.max(2, Math.ceil(Math.sqrt(safeTotal))));
  const rows = Math.max(1, Math.ceil(safeTotal / cols));

  const col = index % cols;
  const row = Math.floor(index / cols);

  const minX = 18;
  const maxX = 82;
  const minY = 20;
  const maxY = 76;

  const x =
    cols === 1
      ? 50
      : Math.round((minX + (col / (cols - 1)) * (maxX - minX)) * 10) / 10;
  const y =
    rows === 1
      ? 48
      : Math.round((minY + (row / (rows - 1)) * (maxY - minY)) * 10) / 10;

  return { x, y };
}

/**
 * Resolve a posição (x%, y%) do pin de um bairro na zona ativa com fallback determinístico
 * para bairros customizados cadastrados no banco pelo Mestre.
 */
export function resolveDistrictPinCoords(
  zoneSlug: string,
  districtName: string,
  index: number,
  total: number,
  isPortrait: boolean,
): MapPoint {
  const zoneConfig = getZoneConfig(zoneSlug);
  const coordsMap = zoneConfig?.districtCoords;

  if (coordsMap) {
    const normalized = slugifyZoneName(districtName);
    const baseSegment = slugifyZoneName(districtName.split(/[/(]/)[0] ?? districtName);

    const candidateKeys = [
      normalized,
      DISTRICT_SLUG_ALIASES[normalized],
      baseSegment,
      DISTRICT_SLUG_ALIASES[baseSegment],
    ].filter((k): k is string => Boolean(k));

    for (const key of candidateKeys) {
      const hit = coordsMap[key];
      if (hit) {
        return isPortrait ? hit.mobile : hit.desktop;
      }
    }

    const coordEntries = Object.entries(coordsMap);
    const partialMatches = coordEntries.filter(
      ([coordKey]) =>
        normalized.startsWith(coordKey) ||
        coordKey.startsWith(baseSegment) ||
        normalized.includes(coordKey),
    );

    if (partialMatches.length === 1) {
      const hit = partialMatches[0][1];
      return isPortrait ? hit.mobile : hit.desktop;
    }
  }

  return generateDeterministicFallbackPoint(index, total, isPortrait);
}
