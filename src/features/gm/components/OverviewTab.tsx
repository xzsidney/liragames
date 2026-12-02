import {
  Activity,
  BookOpen,
  Compass,
  Loader2,
  MapPin,
  Package,
  Plus,
  Radar,
  Shield,
  Users,
} from 'lucide-react';
import { useGmOverviewQuery } from '@/features/gm/api/gmApi';
import {
  SPECIES_LIST,
  SPECIES_META,
  type GmTabKey,
  type WorldSpeciesType,
} from '@/features/gm/types/gmTypes';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export interface OverviewTabProps {
  onNavigateTab: (tab: GmTabKey, speciesFilter?: WorldSpeciesType | 'ALL') => void;
  onOpenCreateNpc: () => void;
}

export function OverviewTab({ onNavigateTab, onOpenCreateNpc }: OverviewTabProps) {
  const overviewQuery = useGmOverviewQuery();

  if (overviewQuery.isLoading) {
    return (
      <Card className="p-8 flex items-center justify-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-gold-bright" />
        <span className="gm-readable font-lore text-parchment-warm">
          Carregando métricas de Nocturna...
        </span>
      </Card>
    );
  }

  if (overviewQuery.isError || !overviewQuery.data) {
    return (
      <AlertBanner variant="error" title="Falha ao carregar visão geral">
        Não foi possível consultar <code>/api/gm/dashboard/overview</code>. Verifique sua sessão ou
        conexão com a API.
      </AlertBanner>
    );
  }

  const { stats, recentLogs } = overviewQuery.data;
  const breakdownMap: Record<WorldSpeciesType, number> = {
    VAMPIRE: stats.populationBreakdown.vampires,
    HUMAN: stats.populationBreakdown.humans,
    HUNTER: stats.populationBreakdown.hunters,
    WEREWOLF: stats.populationBreakdown.werewolves,
    MAGE: stats.populationBreakdown.mages,
  };

  return (
    <div className="space-y-8">
      {/* Ações Rápidas */}
      <Card variant="gold" className="p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-decorative text-xl font-bold text-gold-bright">
            Central de Comando de Nocturna
          </h2>
          <p className="mt-1 gm-readable text-sm text-parchment-warm">
            Visualize todos os habitantes por bairro, edite atributos/histórias, suba retratos e
            crie conteúdo jogável em tempo real.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="gold" size="md" onClick={() => onNavigateTab('population', 'ALL')}>
            <Users className="h-4 w-4" />
            Ver Todos os NPCs ({stats.npcsCount})
          </Button>
          <Button variant="blood" size="md" onClick={onOpenCreateNpc}>
            <Plus className="h-4 w-4" />
            Criar Novo NPC
          </Button>
        </div>
      </Card>

      {/* Métricas Principais */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigateTab('population', 'ALL')}
          className="text-left cursor-pointer"
        >
          <Card variant="gold" className="p-5 h-full hover:border-gold-bright">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xs uppercase tracking-widest text-parchment-muted">
                População Ativa (NPCs)
              </span>
              <Users className="h-5 w-5 text-gold-bright" />
            </div>
            <p className="mt-3 font-decorative text-3xl font-bold text-gold-bright">
              {stats.npcsCount}
            </p>
            <p className="mt-1 text-xs text-parchment-warm">
              Clique para filtrar e editar fichas
            </p>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('players')}
          className="text-left cursor-pointer"
        >
          <Card variant="gold" className="p-5 h-full hover:border-gold-bright">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xs uppercase tracking-widest text-parchment-muted">
                Personagens de Jogadores
              </span>
              <Shield className="h-5 w-5 text-red-400" />
            </div>
            <p className="mt-3 font-decorative text-3xl font-bold text-parchment">
              {stats.playersCount}
            </p>
            <p className="mt-1 text-xs text-parchment-warm">
              Inspecionar fichas e liberar bairros
            </p>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('districts')}
          className="text-left cursor-pointer"
        >
          <Card variant="gold" className="p-5 h-full hover:border-gold-bright">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xs uppercase tracking-widest text-parchment-muted">
                Locais Mapeados
              </span>
              <MapPin className="h-5 w-5 text-emerald-400" />
            </div>
            <p className="mt-3 font-decorative text-3xl font-bold text-parchment">
              {stats.locationsCount}
            </p>
            <p className="mt-1 text-xs text-parchment-warm">
              Ver bairros, domínio e moradores
            </p>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('missions')}
          className="text-left cursor-pointer"
        >
          <Card variant="gold" className="p-5 h-full hover:border-gold-bright">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xs uppercase tracking-widest text-parchment-muted">
                Missões & Incursões AFK
              </span>
              <Radar className="h-5 w-5 text-gold-bright" />
            </div>
            <p className="mt-3 font-decorative text-3xl font-bold text-parchment">
              {stats.missionsCount}
            </p>
            <p className="mt-1 text-xs text-parchment-warm">
              Criar missões e checkpoints por bairro
            </p>
          </Card>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('stories')}
          className="text-left cursor-pointer"
        >
          <Card variant="gold" className="p-5 h-full hover:border-gold-bright">
            <div className="flex items-center justify-between">
              <span className="font-serif text-xs uppercase tracking-widest text-parchment-muted">
                Crônicas Solo (Livro-Jogo)
              </span>
              <BookOpen className="h-5 w-5 text-purple-300" />
            </div>
            <p className="mt-3 font-decorative text-3xl font-bold text-parchment">
              {stats.adventuresCount}{' '}
              <span className="text-base font-sans font-normal text-parchment-muted">
                ({stats.nodesCount} cenas)
              </span>
            </p>
            <p className="mt-1 text-xs text-parchment-warm">
              Editar nós, cenas e escolhas V5
            </p>
          </Card>
        </button>

        <Card variant="default" className="p-5 h-full">
          <div className="flex items-center justify-between">
            <span className="font-serif text-xs uppercase tracking-widest text-parchment-muted">
              Arsenal & Equipamentos
            </span>
            <Package className="h-5 w-5 text-parchment-muted" />
          </div>
          <p className="mt-3 font-decorative text-3xl font-bold text-parchment">
            {stats.equipmentsCount}
          </p>
          <p className="mt-1 text-xs text-parchment-muted">Itens catalogados no Mercado Negro</p>
        </Card>
      </div>

      {/* Distribuição por Espécie */}
      <div className="space-y-3">
        <h3 className="font-serif text-sm font-bold uppercase tracking-widest text-gold-bright flex items-center gap-2">
          <Compass className="h-4 w-4" />
          População por Espécie (Clique para abrir filtrada)
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SPECIES_LIST.map((sp) => {
            const meta = SPECIES_META[sp];
            const count = breakdownMap[sp];
            return (
              <button
                key={sp}
                type="button"
                onClick={() => onNavigateTab('population', sp)}
                className="text-left cursor-pointer"
              >
                <Card variant="gold" className="p-4 hover:border-gold-bright transition-colors">
                  <Badge variant={meta.badgeVariant}>{meta.pluralLabel}</Badge>
                  <p className="mt-3 font-decorative text-2xl font-bold text-parchment">{count}</p>
                </Card>
              </button>
            );
          })}
        </div>
      </div>

      {/* Atividade Recente */}
      <Card variant="default" className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-base font-bold uppercase tracking-wider text-gold-bright flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Ecos Recentes do Mundo (Últimos 10 Eventos)
          </h3>
        </div>

        {recentLogs.length === 0 ? (
          <p className="gm-readable text-sm text-parchment-muted">
            Ainda não há registros recentes em <code>CharacterActivityLog</code>.
          </p>
        ) : (
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-lead bg-obsidian/90 px-4 py-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-sm font-bold text-parchment">
                      {log.character?.name ?? 'Personagem'}
                    </span>
                    <Badge variant="muted">{log.eventType}</Badge>
                  </div>
                  <p className="mt-1 gm-readable text-sm text-parchment-warm">{log.description}</p>
                </div>
                <span className="shrink-0 font-sans text-xs text-parchment-muted">
                  {new Date(log.createdAt).toLocaleString('pt-BR')}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
