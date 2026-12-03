import httpClient from '@/shared/api/httpClient';
import { parseJsonSafe } from '@/features/character/model/refugeVisuals';
import type { ApiCharacterStatusTag } from '@/features/character/api/characterGameApi';
import type {
  CharacterActivityItem,
  CharacterActivityResultData,
  CharacterDetail,
} from '@/features/character/types/characterDetail';
import type {
  CharacterStatusTag,
  NewsChannel,
  NewsSeverity,
  WorldDirectorFeedSnapshot,
  WorldNewsItem,
} from '@/features/rumors/types/rumors';

const EDITORIAL_NOCTURNA_FEED: WorldNewsItem[] = [
  {
    id: 'ed-tv-alpha-itaim',
    channel: 'TV_URGENT',
    headline: 'AO VIVO: AlphaSecurity isola quarteirões corporativos no Itaim Bibi',
    body: 'Comboios blindados da AlphaSecurity e equipes da Força-Tarefa Federal realizam varredura térmica em garagens subterrâneas após "falha elétrica atípica" na madrugada. Moradores relatam drones silenciosos sobrevoando a região.',
    severity: 'CRITICAL',
    districtName: 'Itaim Bibi',
    districtSlug: 'itaim-bibi',
    timestampLabel: 'Agora • Plantão 23h',
    sourceType: 'CITY_FEED',
    tags: ['Segunda Inquisição', 'AlphaSecurity', 'Zona Sul'],
  },
  {
    id: 'ed-gazeta-edito',
    channel: 'GAZETA',
    headline: 'Édito do Sangue Limpo endurece toques de recolher no Centro Histórico',
    body: 'Fontes ligadas à Prefeitura de Nocturna confirmam a ampliação de barreiras sanitárias e câmeras biométricas noturnas. Nos bastidores da Camarilla, o Édito do Sangue Limpo segue como justificativa oficial para silenciar desvios da Máscara.',
    severity: 'WARNING',
    districtName: 'Sé',
    districtSlug: 'se',
    timestampLabel: 'Há 28 min',
    sourceType: 'CITY_FEED',
    tags: ['Édito do Sangue Limpo', 'Camarilla', 'Vigilância'],
  },
  {
    id: 'ed-schreck-santana',
    channel: 'SCHRECKNET',
    headline: '[CRIPTOGRAFADO] Leilão clandestino em Santana atrai emissários de três facções',
    body: 'Nó Nosferatu interceptou convites codificados para um leilão de relíquias de Sangue e dossiês pré-Segunda Inquisição em um galpão ferroviário de Santana. Recomenda-se cautela extrema com olheiros Giovanni.',
    severity: 'WARNING',
    districtName: 'Santana',
    districtSlug: 'santana',
    timestampLabel: 'Há 45 min',
    sourceType: 'CITY_FEED',
    tags: ['Leilão', 'Relíquias', 'Zona Norte'],
  },
  {
    id: 'ed-schreck-cantareira',
    channel: 'SCHRECKNET',
    headline: '[ALERTA DE BORDA] Uivos e interferência magnética na Serra da Cantareira',
    body: 'Batedores que tentaram cruzar a orla norte próxima à Serra da Cantareira perderam sinal de rádio por 14 minutos. Rastros lupinos recentes reforçam a ordem informal de evitar a mata fechada sem escolta.',
    severity: 'CRITICAL',
    districtName: 'Serra da Cantareira',
    districtSlug: 'serra-da-cantareira',
    timestampLabel: 'Há 1h10',
    sourceType: 'CITY_FEED',
    tags: ['Garou', 'Fronteira Norte', 'Perigo'],
  },
  {
    id: 'ed-gazeta-consolacao',
    channel: 'GAZETA',
    headline: 'Boêmios relatam "apagões de memória" e desaparecimentos na Consolação',
    body: 'A coluna policial da Gazeta da Noite registrou três boletins de ocorrência semelhantes nas redondezas da Rua Augusta e Consolação. Nenhuma câmera de bar preservou imagens da última madrugada.',
    severity: 'INFO',
    districtName: 'Consolação',
    districtSlug: 'consolacao',
    timestampLabel: 'Há 1h40',
    sourceType: 'CITY_FEED',
    tags: ['Rastros', 'Caçada', 'Zona Central'],
  },
  {
    id: 'ed-schreck-se-esgotos',
    channel: 'SCHRECKNET',
    headline: '[NÓ SUBTERRÂNEO] Sussurros e selos violados nos esgotos abaixo da Sé',
    body: 'Sensores acústicos da rede Nosferatu detectaram passagens antigas reabertas sob a Catedral da Sé. Alguém — ou algo — tem mapeado os túneis de fuga do centro desde o início do ciclo lunar.',
    severity: 'WARNING',
    districtName: 'Sé',
    districtSlug: 'se',
    timestampLabel: 'Há 2h05',
    sourceType: 'CITY_FEED',
    tags: ['Nosferatu', 'Subterrâneo', 'Sé'],
  },
  {
    id: 'ed-gazeta-mooca',
    channel: 'GAZETA',
    headline: 'Incêndio controlado em galpão têxtil expõe disputa territorial na Mooca',
    body: 'Bombeiros contiveram as chamas antes que atingissem residências na Mooca, mas moradores falaram em motos sem placa e confrontos silenciosos minutos antes da explosão. Gangues anarquistas disputam a rota leste.',
    severity: 'INFO',
    districtName: 'Mooca',
    districtSlug: 'mooca',
    timestampLabel: 'Há 3h',
    sourceType: 'CITY_FEED',
    tags: ['Anarquistas', 'Zona Leste', 'Disputa'],
  },
  {
    id: 'ed-tv-inquisicao',
    channel: 'TV_URGENT',
    headline: 'Comunicado Nacional: Operação conjunta amplia patrulhas noturnas de "biossegurança"',
    body: 'Porta-voz federal evitou responder sobre atuação da Segunda Inquisição nos bastidores, mas confirmou que unidades táticas noturnas têm autorização para revistas sem mandado em zonas de alto risco.',
    severity: 'WARNING',
    timestampLabel: 'Há 3h30',
    sourceType: 'CITY_FEED',
    tags: ['Segunda Inquisição', 'Toque de Recolher'],
  },
];

function formatRelativeTimeLabel(isoDate?: string): string {
  if (!isoDate) return 'Nesta noite';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Nesta noite';

  const diffMin = Math.max(1, Math.round((Date.now() - parsed.getTime()) / 60_000));
  if (diffMin < 60) return `Há ${diffMin} min`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `Há ${diffHours}h`;
  return parsed.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function buildEchoFromActivity(
  activity: CharacterActivityItem,
  index: number,
): WorldNewsItem | null {
  const result = parseJsonSafe<CharacterActivityResultData>(activity.resultData, {});
  const activityType = (activity.activityType ?? '').toUpperCase();
  const isSuccess = result.success !== false;
  const title =
    (typeof result.title === 'string' && result.title.trim()) ||
    activity.mission?.title ||
    'Movimentação Noturna';
  const districtName = activity.mission?.Location?.name ?? undefined;
  const timestampLabel = formatRelativeTimeLabel(activity.createdAt);

  if (activityType.includes('STORY') || activityType.includes('CHRONICLE')) {
    return {
      id: `echo-${activity.id}-${index}`,
      channel: 'SCHRECKNET',
      headline: `[ECO DE CRÔNICA] Rastro narrativo registrado: "${title}"`,
      body: 'Observadores anônimos da SchreckNET notaram ecos da sua passagem recente em Nocturna. Suas escolhas já circulam em sussurros entre informantes locais.',
      severity: 'INFO',
      districtName,
      timestampLabel,
      sourceType: 'CHARACTER_ECHO',
      tags: ['Crônica Solo', 'Eco Pessoal'],
    };
  }

  if (!isSuccess) {
    return {
      id: `echo-${activity.id}-${index}`,
      channel: districtName ? 'TV_URGENT' : 'GAZETA',
      headline: districtName
        ? `Ocorrência suspeita em ${districtName} após operação "${title}"`
        : `Alerta policial após incidente em "${title}"`,
      body: 'Rondas locais registraram agitação incomum e falhas de vigilância ligadas à sua última incursão mal-sucedida. Redobre o cuidado para não atrair atenção da Máscara.',
      severity: 'WARNING',
      districtName,
      timestampLabel,
      sourceType: 'CHARACTER_ECHO',
      tags: ['Incursão Falha', 'Risco de Exposição'],
    };
  }

  const isExploration =
    activityType.includes('EXPLOR') ||
    activityType.includes('RECON') ||
    (result.category ?? '').toUpperCase() === 'RECON';

  return {
    id: `echo-${activity.id}-${index}`,
    channel: 'SCHRECKNET',
    headline: isExploration
      ? `[RECONHECIMENTO] Novo território mapeado${districtName ? ` em ${districtName}` : ''}`
      : `[OPERAÇÃO CONCLUÍDA] "${title}" deixou marcas discretas na noite`,
    body: isExploration
      ? `Sua varredura tática atualizou os mapas clandestinos${districtName ? ` de ${districtName}` : ''}, abrindo novas rotas e contatos na rede.`
      : `Agentes da rede confirmaram a conclusão de "${title}" sem quebra direta da Máscara.`,
    severity: 'INFO',
    districtName,
    timestampLabel,
    sourceType: 'CHARACTER_ECHO',
    tags: [isExploration ? 'Exploração' : 'Operação', 'Eco Pessoal'],
  };
}

export function buildCharacterStatusTags(
  character?: CharacterDetail | null,
): CharacterStatusTag[] {
  const tags: CharacterStatusTag[] = [];
  const hunger = character?.hunger ?? 1;
  const humanity = character?.humanity ?? 7;

  if (hunger >= 4) {
    tags.push({
      code: 'FOME_CRITICA',
      label: 'Fome Elevada',
      description:
        'Atenção: Fome elevada aumenta o risco de Crítico Despudorado e exposição pública!',
      severity: hunger >= 5 ? 'CRITICAL' : 'HIGH',
    });
  }

  if (humanity <= 4) {
    tags.push({
      code: 'HUMANIDADE_FRAGIL',
      label: 'Humanidade Frágil',
      description:
        'Sua aura fria começa a causar desconforto imediato em mortais e câmeras próximas.',
      severity: 'MEDIUM',
    });
  }

  return tags;
}

export interface ApiWorldNewsItem {
  id: string;
  channel: NewsChannel;
  headline: string;
  body: string;
  severity: NewsSeverity;
  districtId?: string | null;
  district?: { id: string; name: string } | null;
  sourceType: 'AUTO_DIRECTOR' | 'GM_MANUAL';
  incidentCount?: number;
  createdAt?: string;
}

export interface ApiWorldDistrictState {
  id: string;
  districtId: string;
  heatLevel: number;
  scarcity: number;
  difficultyPenalty: number;
  district?: { id: string; name: string } | null;
}

export async function fetchRealWorldNews(): Promise<ApiWorldNewsItem[]> {
  const { data } = await httpClient.get<ApiWorldNewsItem[]>('/api/world/news');
  return Array.isArray(data) ? data : [];
}

export async function fetchRealWorldDistrictsState(): Promise<ApiWorldDistrictState[]> {
  const { data } = await httpClient.get<ApiWorldDistrictState[]>('/api/world/districts-state');
  return Array.isArray(data) ? data : [];
}

/**
 * Combina notícias reais do World Director (`GET /api/world/news`),
 * tags reais do personagem (`GET /api/character-vampires/:id/tags`) e estado dos bairros.
 */
export function buildRumorsFeed(params: {
  activities?: CharacterActivityItem[];
  character?: CharacterDetail | null;
  apiNews?: ApiWorldNewsItem[];
  apiTags?: ApiCharacterStatusTag[];
  districtStates?: ApiWorldDistrictState[];
}): WorldDirectorFeedSnapshot {
  const apiNews = params.apiNews ?? [];
  const activities = params.activities ?? [];

  const realNewsItems: WorldNewsItem[] = apiNews.map((item) => {
    const tags: string[] = [
      item.sourceType === 'GM_MANUAL' ? 'Decreto da Corte' : 'Diretor de Mundo',
    ];
    if ((item.incidentCount ?? 1) > 1) {
      tags.push(`${item.incidentCount} ocorrências`);
    }
    return {
      id: item.id,
      channel: item.channel,
      headline: item.headline,
      body: item.body,
      severity: item.severity,
      districtName: item.district?.name ?? undefined,
      timestampLabel: formatRelativeTimeLabel(item.createdAt),
      sourceType: item.sourceType === 'AUTO_DIRECTOR' ? 'CITY_FEED' : 'CITY_FEED',
      tags,
    };
  });

  const echoes =
    realNewsItems.length > 0
      ? []
      : activities
          .slice(0, 3)
          .map((act, idx) => buildEchoFromActivity(act, idx))
          .filter((item): item is WorldNewsItem => item !== null);

  const news = [...realNewsItems, ...echoes, ...EDITORIAL_NOCTURNA_FEED];

  const realTags: CharacterStatusTag[] = (params.apiTags ?? []).map((t) => ({
    code: t.tagCode,
    label: t.label,
    description: t.description,
    severity: t.severity,
  }));
  const derivedTags = buildCharacterStatusTags(params.character);
  const statusTags = [...realTags, ...derivedTags];

  const hotDistricts = (params.districtStates ?? []).filter((d) => d.heatLevel > 0);
  const maxHeat = hotDistricts.reduce((max, d) => Math.max(max, d.heatLevel), 0);

  let threatLevelLabel = 'Nível 1 • Cidade Sob Controle';
  if (maxHeat >= 4) threatLevelLabel = `Nível ${maxHeat} • Cerco Crítico`;
  else if (maxHeat >= 2) threatLevelLabel = `Nível ${maxHeat} • Vigilância Elevada`;
  else if (maxHeat === 1) threatLevelLabel = 'Nível 1 • Alerta Pontual';
  else if (realNewsItems.length === 0) threatLevelLabel = 'Nível 2 • Vigilância Padrão';

  const threatSummary =
    hotDistricts.length > 0
      ? `Bairros em alerta: ${hotDistricts
          .slice(0, 3)
          .map((d) => `${d.district?.name ?? 'Setor'} (Heat ${d.heatLevel})`)
          .join(' • ')}.`
      : 'Sem incidentes recentes registrados pelo Diretor de Mundo nas últimas horas.';

  return {
    news,
    statusTags,
    threatLevelLabel,
    threatSummary,
  };
}

export async function fetchWorldNewsFeed(params: {
  characterId: string;
  activities?: CharacterActivityItem[];
  character?: CharacterDetail | null;
}): Promise<WorldDirectorFeedSnapshot> {
  const [apiNews, districtStates] = await Promise.all([
    fetchRealWorldNews().catch(() => []),
    fetchRealWorldDistrictsState().catch(() => []),
  ]);
  return buildRumorsFeed({
    activities: params.activities,
    character: params.character,
    apiNews,
    districtStates,
  });
}
