import { useParams } from 'react-router-dom';
import { Newspaper, Search } from 'lucide-react';
import { NewsChannelCard } from '@/features/rumors/components/NewsChannelCard';
import { RumorsSidebar } from '@/features/rumors/components/RumorsSidebar';
import { useRumorsFeed } from '@/features/rumors/hooks/useRumorsFeed';
import type { NewsChannel, NewsSeverity } from '@/features/rumors/types/rumors';
import { GameShell } from '@/shared/layout/GameShell';
import { cn } from '@/shared/lib/cn';
import { Card } from '@/shared/ui/Card';

const CHANNEL_TABS: Array<{
  id: 'ALL' | NewsChannel;
  label: string;
  activeClass: string;
}> = [
  {
    id: 'ALL',
    label: 'Todos os Canais',
    activeClass: 'border-gold-bright/70 bg-gold-antique/20 text-gold-bright',
  },
  {
    id: 'TV_URGENT',
    label: '📺 Plantão TV',
    activeClass: 'border-red-500/70 bg-blood-dark/50 text-red-200',
  },
  {
    id: 'GAZETA',
    label: '📰 Gazeta da Noite',
    activeClass: 'border-gold-antique/70 bg-gold-antique/20 text-gold-bright',
  },
  {
    id: 'SCHRECKNET',
    label: '💀 SchreckNET',
    activeClass: 'border-emerald-500/70 bg-emerald-950/60 text-emerald-300',
  },
];

const SEVERITY_FILTERS: Array<{ id: 'ALL' | NewsSeverity; label: string }> = [
  { id: 'ALL', label: 'Todos' },
  { id: 'CRITICAL', label: 'Crítico' },
  { id: 'WARNING', label: 'Alerta' },
  { id: 'INFO', label: 'Boato' },
];

export default function RumorsPage() {
  const { id: characterId = '' } = useParams<{ id: string }>();

  const {
    character,
    nightStatus,
    zones,
    feedSnapshot,
    filteredNews,
    mapStats,
    channelFilter,
    setChannelFilter,
    severityFilter,
    setSeverityFilter,
    searchQuery,
    setSearchQuery,
    isLoading,
  } = useRumorsFeed(characterId);

  return (
    <GameShell characterId={characterId} activeTab="rumors">
      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-24 pb-28 space-y-6">
        {/* Cabeçalho & Barra de Canais */}
        <header className="space-y-4 border-b border-lead/80 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-antique/40 bg-charcoal px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-gold-bright mb-2">
              <Newspaper className="h-3.5 w-3.5" />
              Central de Mídia • 3 Canais
            </div>
            <h1 className="font-decorative text-2xl sm:text-3xl font-bold tracking-wide text-gold-bright">
              Mídia & Sinais de Nocturna
            </h1>
            <p className="mt-1 font-lore text-sm sm:text-base text-parchment-muted">
              Monitore a imprensa mortal, os boletins policiais e os sussurros da SchreckNET.
            </p>
          </div>

          {/* Abas de Canais + Busca + Filtro de Severidade */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {CHANNEL_TABS.map((tab) => {
                const isActive = channelFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setChannelFilter(tab.id)}
                    className={cn(
                      'rounded-xl border px-3.5 py-2 font-sans text-xs sm:text-sm font-medium transition-all cursor-pointer',
                      isActive
                        ? tab.activeClass
                        : 'border-lead bg-charcoal/80 text-parchment-muted hover:border-gold-antique/45 hover:text-parchment',
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {/* Campo de busca */}
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-parchment-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar palavra ou bairro..."
                  className="w-full rounded-xl border border-lead bg-obsidian/90 py-2 pl-9 pr-3 font-sans text-xs sm:text-sm text-parchment placeholder:text-parchment-muted/60 focus:border-gold-antique focus:outline-none"
                />
              </div>

              {/* Filtro de Severidade */}
              <div className="inline-flex rounded-xl border border-lead bg-obsidian/90 p-1">
                {SEVERITY_FILTERS.map((sev) => {
                  const isActive = severityFilter === sev.id;
                  return (
                    <button
                      key={sev.id}
                      type="button"
                      onClick={() => setSeverityFilter(sev.id)}
                      className={cn(
                        'rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer',
                        isActive
                          ? 'bg-charcoal-light text-gold-bright font-semibold'
                          : 'text-parchment-muted hover:text-parchment',
                      )}
                    >
                      {sev.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        {/* Layout Editorial 2 Colunas (8 + 4) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Coluna Principal (Feed de Boletins — 8 cols) */}
          <section className="lg:col-span-8 space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[0, 1, 2].map((idx) => (
                  <Card key={idx} className="h-44 animate-pulse border-lead bg-charcoal/70">
                    <div className="h-full" />
                  </Card>
                ))}
              </div>
            ) : filteredNews.length === 0 ? (
              <Card className="p-10 text-center border-lead bg-charcoal/85 space-y-2">
                <Newspaper className="h-9 w-9 text-gold-antique/60 mx-auto" />
                <h2 className="font-decorative text-lg text-gold-bright">
                  Nenhum sinal encontrado
                </h2>
                <p className="font-sans text-sm text-parchment-muted">
                  Tente limpar a busca ou alternar os filtros de canal e severidade.
                </p>
              </Card>
            ) : (
              filteredNews.map((item) => (
                <NewsChannelCard
                  key={item.id}
                  characterId={characterId}
                  item={item}
                  zones={zones}
                />
              ))
            )}
          </section>

          {/* Coluna Lateral Direita (Vigilância & Status — 4 cols) */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <RumorsSidebar
              characterId={characterId}
              character={character}
              nightStatus={nightStatus}
              statusTags={feedSnapshot.statusTags}
              threatLevelLabel={feedSnapshot.threatLevelLabel}
              threatSummary={feedSnapshot.threatSummary}
              discoveredCount={mapStats.discovered}
              totalDistricts={mapStats.total}
            />
          </div>
        </div>
      </main>
    </GameShell>
  );
}
