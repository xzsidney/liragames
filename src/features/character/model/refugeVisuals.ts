import type {
  CharacterHaven,
  MissionRewards,
} from '@/features/character/types/characterDetail';

export const HAVEN_MAX_LEVEL = 5;

export interface RefugeVisualTier {
  id: 'rua' | 'esgoto' | 'mata' | 'kitnet' | 'galpao' | 'casa' | 'apartamento' | 'predio';
  name: string;
  image: string;
  kind: 'alternate' | 'progression';
  minScore: number;
  levelRangeLabel: string;
  description: string;
}

export const REFUGE_VISUAL_TIERS: RefugeVisualTier[] = [
  {
    id: 'kitnet',
    name: 'Quarto / Kitnet Simples',
    image: '/refuges/refuge_kitnet.jpg',
    kind: 'progression',
    minScore: 0,
    levelRangeLabel: 'Seg + Conf ≤ 2',
    description: 'Tranca básica, blackout improvisado e sigilo mínimo contra o amanhecer.',
  },
  {
    id: 'galpao',
    name: 'Galpão Reforçado',
    image: '/refuges/refuge_galpao.jpg',
    kind: 'progression',
    minScore: 3,
    levelRangeLabel: 'Seg + Conf 3–4',
    description: 'Estrutura industrial fechada com espaço tático para treino e logística.',
  },
  {
    id: 'casa',
    name: 'Casa de Bairro',
    image: '/refuges/refuge_casa.jpg',
    kind: 'progression',
    minScore: 5,
    levelRangeLabel: 'Seg + Conf 5–6',
    description: 'Residência murada com garagem interna, porão vedado e acesso discreto.',
  },
  {
    id: 'apartamento',
    name: 'Apartamento Blindado',
    image: '/refuges/refuge_apartamento.jpg',
    kind: 'progression',
    minScore: 7,
    levelRangeLabel: 'Seg + Conf 7–8',
    description: 'Portaria controlada, persianas térmicas blackout e vigilância monitorada.',
  },
  {
    id: 'predio',
    name: 'Cobertura Privada',
    image: '/refuges/refuge_predio.jpg',
    kind: 'progression',
    minScore: 9,
    levelRangeLabel: 'Seg + Conf 9–10',
    description: 'Fortaleza urbana de alto padrão com segurança armada e privacidade absoluta.',
  },
  {
    id: 'rua',
    name: 'Beco / Abrigo de Rua',
    image: '/refuges/refuge_rua.jpg',
    kind: 'alternate',
    minScore: 0,
    levelRangeLabel: 'Estilo Livre',
    description: 'Furtividade urbana entre marquises e vielas, fácil de abandonar às pressas.',
  },
  {
    id: 'esgoto',
    name: 'Esgoto / Subterrâneo',
    image: '/refuges/refuge_esgoto.jpg',
    kind: 'alternate',
    minScore: 0,
    levelRangeLabel: 'Estilo Livre',
    description: 'Galerias profundas ocultas de drones térmicos e patrulhas da Segunda Inquisição.',
  },
  {
    id: 'mata',
    name: 'Mata / Toca Natural',
    image: '/refuges/refuge_mata.jpg',
    kind: 'alternate',
    minScore: 0,
    levelRangeLabel: 'Estilo Livre',
    description: 'Cobertura vegetal densa afastada dos holofotes urbanos do centro.',
  },
];

export interface RetainerDefinition {
  id: 'ret_guard' | 'ret_hacker' | 'ret_medic' | 'ret_driver';
  name: string;
  role: string;
  cost: number;
  benefit: string;
  highlight?: string;
}

export const RETAINER_CATALOG: RetainerDefinition[] = [
  {
    id: 'ret_guard',
    name: 'Guarda-Costas Ex-Militar',
    role: 'Segurança Armada Diurna',
    cost: 4000,
    benefit:
      'Patrulha os arredores durante o sono diurno, desencorajando invasores e batedores hostis.',
  },
  {
    id: 'ret_hacker',
    name: 'Operador de Cibersegurança',
    role: 'Contra-Vigilância Digital',
    cost: 5000,
    benefit:
      'Apaga rastros de câmeras municipais e blinda seu refúgio contra varreduras da Segunda Inquisição.',
  },
  {
    id: 'ret_medic',
    name: 'Médico Clandestino',
    role: 'Logística de Hemoderivados',
    cost: 6000,
    benefit:
      'Mantém a Geladeira Médica abastecida e calibrada para saciar sua Fome dentro do Refúgio.',
    highlight: 'Desbloqueia uso narrativo da Geladeira de Sangue',
  },
  {
    id: 'ret_driver',
    name: 'Piloto de Fuga Ghoul',
    role: 'Extração Noturna',
    cost: 4500,
    benefit:
      'Garante rotas secundárias rápidas e cobertura de transporte discreto pelas zonas de Nocturna.',
  },
];

export interface UpcomingVehiclePreview {
  id: 'bike' | 'moto' | 'car';
  name: string;
  speedLabel: string;
  tag: string;
  summary: string;
}

export const UPCOMING_VEHICLES_PREVIEW: UpcomingVehiclePreview[] = [
  {
    id: 'bike',
    name: 'Bicicleta Urbana Própria',
    speedLabel: '15 km/h',
    tag: 'Furtiva & Econômica',
    summary: 'Silenciosa para becos e ciclovias sem gerar assinatura de placa ou pedágio.',
  },
  {
    id: 'moto',
    name: 'Moto Ágil Noturna',
    speedLabel: '46 km/h',
    tag: 'Mobilidade Rápida',
    summary: 'Deslocamento ágil entre zonas congestionadas para incursões antes do amanhecer.',
  },
  {
    id: 'car',
    name: 'Carro Particular Discreto',
    speedLabel: '50 km/h',
    tag: 'Alto Padrão',
    summary: 'Vidros escurecidos à prova de curiosos, porta-malas tático e proteção urbana.',
  },
];

export function parseJsonSafe<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      return fallback;
    }
  }
  if (typeof value === 'object') {
    return value as T;
  }
  return fallback;
}

export function extractHavenRetainers(haven?: CharacterHaven | null): string[] {
  const attrs = parseJsonSafe<{ retainers?: unknown }>(haven?.attributes, {});
  if (!Array.isArray(attrs.retainers)) return [];
  return attrs.retainers.filter((item): item is string => typeof item === 'string');
}

export function extractHavenRefugeTypeId(haven?: CharacterHaven | null): string | null {
  const attrs = parseJsonSafe<{ refugeTypeId?: unknown }>(haven?.attributes, {});
  return typeof attrs.refugeTypeId === 'string' ? attrs.refugeTypeId : null;
}

export interface InitialRefugeOption {
  id: 'rua' | 'esgoto' | 'mata' | 'galpao' | 'kitnet';
  name: string;
  cost: number;
  securityLevel: number;
  luxuryLevel: number;
  image: string;
  description: string;
  natureOnly?: boolean;
}

export const INITIAL_REFUGE_OPTIONS: InitialRefugeOption[] = [
  {
    id: 'rua',
    name: 'A Rua / Beco',
    cost: 0,
    securityLevel: 1,
    luxuryLevel: 1,
    image: '/refuges/refuge_rua.jpg',
    description: 'Furtividade urbana entre marquises e vielas, sem custo inicial.',
  },
  {
    id: 'esgoto',
    name: 'Esgoto / Subterrâneo',
    cost: 0,
    securityLevel: 1,
    luxuryLevel: 1,
    image: '/refuges/refuge_esgoto.jpg',
    description: 'Galerias profundas ocultas de patrulhas e câmeras municipais.',
  },
  {
    id: 'mata',
    name: 'Mata / Toca Natural',
    cost: 0,
    securityLevel: 1,
    luxuryLevel: 1,
    image: '/refuges/refuge_mata.jpg',
    description: 'Cobertura vegetal densa. Disponível apenas nos 6 bairros de mata.',
    natureOnly: true,
  },
  {
    id: 'galpao',
    name: 'Galpão Abandonado',
    cost: 150,
    securityLevel: 1,
    luxuryLevel: 1,
    image: '/refuges/refuge_galpao.jpg',
    description: 'Estrutura industrial fechada com espaço tático e isolamento.',
  },
  {
    id: 'kitnet',
    name: 'Quarto / Kitnet Simples',
    cost: 400,
    securityLevel: 2,
    luxuryLevel: 1,
    image: '/refuges/refuge_kitnet.jpg',
    description: 'Tranca reforçada, blackout e Segurança Nível 2 desde a primeira noite.',
  },
];

const NATURE_DISTRICT_SET = new Set([
  'serra da cantareira',
  'cantareira',
  'tremembe',
  'grajau',
  'interlagos',
  'butanta',
  'alto de pinheiros',
]);

export function isNatureDistrict(districtName?: string | null): boolean {
  if (!districtName) return false;
  const normalized = districtName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
  return NATURE_DISTRICT_SET.has(normalized);
}

export function calculateHavenUpgradeCost(currentLevel: number): number {
  return (Math.max(0, currentLevel) + 1) * 3500;
}

export function formatCurrencyBRL(value?: number | null): string {
  return `R$ ${Number(value ?? 0).toLocaleString('pt-BR')}`;
}

export function formatCountdownSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

export function getDefaultRefugeVisualTier(
  securityLevel = 1,
  luxuryLevel = 1,
): RefugeVisualTier {
  const score = Math.max(0, securityLevel) + Math.max(0, luxuryLevel);
  if (score <= 2) return REFUGE_VISUAL_TIERS[0]; // kitnet
  if (score <= 4) return REFUGE_VISUAL_TIERS[1]; // galpao
  if (score <= 6) return REFUGE_VISUAL_TIERS[2]; // casa
  if (score <= 8) return REFUGE_VISUAL_TIERS[3]; // apartamento
  return REFUGE_VISUAL_TIERS[4]; // predio
}

export function isRefugeTierUnlocked(
  tier: RefugeVisualTier,
  securityLevel = 1,
  luxuryLevel = 1,
): boolean {
  const score = Math.max(0, securityLevel) + Math.max(0, luxuryLevel);
  return score >= tier.minScore;
}

export function resolveActiveRefugeVisualTier(
  securityLevel = 1,
  luxuryLevel = 1,
  overrideTierId?: string | null,
  initialRefugeTypeId?: string | null,
): RefugeVisualTier {
  if (overrideTierId) {
    const matched = REFUGE_VISUAL_TIERS.find((t) => t.id === overrideTierId);
    if (matched && isRefugeTierUnlocked(matched, securityLevel, luxuryLevel)) {
      return matched;
    }
  }
  if (initialRefugeTypeId && securityLevel + luxuryLevel <= 3) {
    const initialMatched = REFUGE_VISUAL_TIERS.find((t) => t.id === initialRefugeTypeId);
    if (initialMatched) {
      return initialMatched;
    }
  }
  return getDefaultRefugeVisualTier(securityLevel, luxuryLevel);
}

export function categorizeMission(category?: string | null): 'HUNT' | 'OPERATION' | 'RECON' {
  const norm = (category ?? '').trim().toUpperCase();
  if (norm === 'RECON') return 'RECON';
  if (norm === 'HUNT' || norm === 'HUNTING' || norm === 'CACADA' || norm === 'CAÇADA') {
    return 'HUNT';
  }
  return 'OPERATION';
}

export function formatMissionRewardsSummary(rewardsInput: unknown): string[] {
  const rewards = parseJsonSafe<MissionRewards>(rewardsInput, {});
  const badges: string[] = [];
  if (typeof rewards.exp === 'number' && rewards.exp > 0) {
    badges.push(`+${rewards.exp} XP`);
  }
  if (typeof rewards.money === 'number' && rewards.money > 0) {
    badges.push(`+${formatCurrencyBRL(rewards.money)}`);
  }
  if (typeof rewards.hunger === 'number' && rewards.hunger < 0) {
    badges.push(`Fome ${rewards.hunger}`);
  }
  if (typeof rewards.willpowerDamageSuperficial === 'number' && rewards.willpowerDamageSuperficial < 0) {
    badges.push(`+${Math.abs(rewards.willpowerDamageSuperficial)} Vontade`);
  }
  if (typeof rewards.humanity === 'number' && rewards.humanity > 0) {
    badges.push(`+${rewards.humanity} Humanidade`);
  }
  if (rewards.equipmentDropId) {
    badges.push('Drop de Arsenal');
  }
  return badges;
}
