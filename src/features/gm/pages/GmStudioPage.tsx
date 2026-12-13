import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Crown,
  Flame,
  LayoutDashboard,
  MapPin,
  Radar,
  ShieldCheck,
  Swords,
  Users,
} from 'lucide-react';
import {
  useCompendiumLocationsQuery,
  usePopulationListQuery,
} from '@/features/gm/api/gmApi';
import { CreatePopulationModal } from '@/features/gm/components/CreatePopulationModal';
import {
  GmAccessibilityBar,
  type GmFontScale,
} from '@/features/gm/components/GmAccessibilityBar';
import { PopulationDetailModal } from '@/features/gm/components/PopulationDetailModal';

const OverviewTab = lazy(() =>
  import('@/features/gm/components/OverviewTab').then((m) => ({ default: m.OverviewTab })),
);
const PopulationTab = lazy(() =>
  import('@/features/gm/components/PopulationTab').then((m) => ({ default: m.PopulationTab })),
);
const DistrictsTab = lazy(() =>
  import('@/features/gm/components/DistrictsTab').then((m) => ({ default: m.DistrictsTab })),
);
const PlayersTab = lazy(() =>
  import('@/features/gm/components/PlayersTab').then((m) => ({ default: m.PlayersTab })),
);
const MissionsTab = lazy(() =>
  import('@/features/gm/components/MissionsTab').then((m) => ({ default: m.MissionsTab })),
);
const StoriesTab = lazy(() =>
  import('@/features/gm/components/StoriesTab').then((m) => ({ default: m.StoriesTab })),
);
const ArenasTab = lazy(() =>
  import('@/features/gm/components/ArenasTab').then((m) => ({ default: m.ArenasTab })),
);
const WorldDirectorTab = lazy(() =>
  import('@/features/gm/components/WorldDirectorTab').then((m) => ({ default: m.WorldDirectorTab })),
);
import type { GmTabKey, WorldSpeciesType } from '@/features/gm/types/gmTypes';
import { AppShell } from '@/shared/layout/AppShell';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { buttonVariants } from '@/shared/ui/Button';
import { useAuthStore } from '@/stores/authStore';

const TABS: Array<{ key: GmTabKey; label: string; icon: typeof LayoutDashboard }> = [
  { key: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
  { key: 'population', label: 'População & Fichas', icon: Users },
  { key: 'districts', label: 'Bairros (48)', icon: MapPin },
  { key: 'players', label: 'Jogadores', icon: Compass },
  { key: 'missions', label: 'Missões AFK', icon: Radar },
  { key: 'stories', label: 'Crônicas Solo', icon: BookOpen },
  { key: 'arenas', label: 'Arenas & Sprites', icon: Swords },
  { key: 'world-director', label: 'Diretor de Mundo', icon: Flame },
];

const VALID_TABS = new Set<GmTabKey>([
  'overview',
  'population',
  'districts',
  'players',
  'missions',
  'stories',
  'arenas',
  'world-director',
]);

export default function GmStudioPage() {
  const user = useAuthStore((state) => state.user);
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get('tab') as GmTabKey | null;
  const activeTab: GmTabKey = rawTab && VALID_TABS.has(rawTab) ? rawTab : 'overview';

  const [speciesFilter, setSpeciesFilter] = useState<WorldSpeciesType | 'ALL'>('ALL');
  const [selectedEntity, setSelectedEntity] = useState<{
    species: WorldSpeciesType;
    id: string;
  } | null>(null);
  const [createModalState, setCreateModalState] = useState<{
    open: boolean;
    defaultDistrictId?: string;
  }>({ open: false });

  // Acessibilidade persistida no navegador
  const [fontScale, setFontScale] = useState<GmFontScale>(() => {
    const saved =
      typeof window !== 'undefined' ? window.localStorage.getItem('lira_gm_font_scale') : null;
    if (saved === 'large' || saved === 'xlarge') return saved;
    return 'normal';
  });
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('lira_gm_high_contrast') === 'true';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('lira_gm_font_scale', fontScale);
    }
  }, [fontScale]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('lira_gm_high_contrast', String(highContrast));
    }
  }, [highContrast]);

  const locationsQuery = useCompendiumLocationsQuery();
  const populationQuery = usePopulationListQuery();

  const locations = locationsQuery.data ?? [];
  const populationItems = populationQuery.data?.items ?? [];
  const populationCounts = populationQuery.data?.counts ?? {
    VAMPIRE: 0,
    HUMAN: 0,
    HUNTER: 0,
    WEREWOLF: 0,
    MAGE: 0,
  };

  const handleTabChange = (tab: GmTabKey, nextSpecies?: WorldSpeciesType | 'ALL') => {
    if (nextSpecies) setSpeciesFilter(nextSpecies);
    setSearchParams(tab === 'overview' ? {} : { tab });
  };

  const fontClass =
    fontScale === 'xlarge' ? 'gm-font-xlarge' : fontScale === 'large' ? 'gm-font-large' : '';

  return (
    <AppShell>
      <div
        className={cn(
          'gm-studio-root min-h-[calc(100vh-4rem)]',
          fontClass,
          highContrast && 'gm-high-contrast',
        )}
      >
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
          {/* Cabeçalho Admin / Narrador */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <Badge variant="gold" pulseDot>
                  <Crown className="h-3.5 w-3.5" />
                  Painel Mestre / Admin
                </Badge>
                <Badge variant="active">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {user?.name ?? 'Admin'} ({user?.role ?? 'ADMIN'})
                </Badge>
              </div>
              <h1 className="font-decorative text-2xl sm:text-3xl font-bold text-gold-bright">
                Estúdio de Controle de Nocturna
              </h1>
            </div>

            <Link
              to="/dashboard"
              className={buttonVariants({ variant: 'outline', size: 'md', className: 'w-fit' })}
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar ao Portal
            </Link>
          </div>

          {/* Barra de Acessibilidade Visual */}
          <GmAccessibilityBar
            fontScale={fontScale}
            highContrast={highContrast}
            onFontScaleChange={setFontScale}
            onToggleHighContrast={() => setHighContrast((prev) => !prev)}
          />

          {/* Navegação por Abas */}
          <nav
            aria-label="Módulos do Admin"
            className="flex flex-wrap items-center gap-2 rounded-xl border border-lead bg-charcoal p-2"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleTabChange(tab.key)}
                  className={cn(
                    'inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-lg px-3.5 py-2.5 font-serif text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
                    isActive
                      ? 'bg-blood text-white border border-red-400/50'
                      : 'bg-obsidian text-parchment-warm border border-lead hover:border-gold-antique/70 hover:text-gold-bright',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Conteúdo da Aba Ativa */}
          <Suspense
            fallback={
              <div className="rounded-xl border border-lead bg-charcoal/80 p-10 text-center font-serif text-xs uppercase tracking-widest text-parchment-muted">
                Carregando módulo do GM Studio...
              </div>
            }
          >
            {activeTab === 'overview' && (
              <OverviewTab
                onNavigateTab={handleTabChange}
                onOpenCreateNpc={() => setCreateModalState({ open: true })}
              />
            )}

            {activeTab === 'population' && (
              <PopulationTab
                items={populationItems}
                counts={populationCounts}
                isLoading={populationQuery.isLoading}
                locations={locations}
                speciesFilter={speciesFilter}
                onSpeciesFilterChange={setSpeciesFilter}
                onSelectEntity={(species, id) => setSelectedEntity({ species, id })}
                onOpenCreate={(districtId) =>
                  setCreateModalState({ open: true, defaultDistrictId: districtId })
                }
              />
            )}

            {activeTab === 'districts' && (
              <DistrictsTab
                locations={locations}
                populationItems={populationItems}
                isLoading={locationsQuery.isLoading || populationQuery.isLoading}
                onSelectEntity={(species, id) => setSelectedEntity({ species, id })}
                onOpenCreate={(districtId) =>
                  setCreateModalState({ open: true, defaultDistrictId: districtId })
                }
              />
            )}

            {activeTab === 'players' && (
              <PlayersTab
                locations={locations}
                onSelectEntity={(species, id) => setSelectedEntity({ species, id })}
              />
            )}

            {activeTab === 'missions' && (
              <MissionsTab locations={locations} populationItems={populationItems} />
            )}

            {activeTab === 'stories' && (
              <StoriesTab locations={locations} populationItems={populationItems} />
            )}

            {activeTab === 'arenas' && <ArenasTab />}

            {activeTab === 'world-director' && <WorldDirectorTab locations={locations} />}
          </Suspense>
        </div>

        {/* Modais Globais dentro do escopo de acessibilidade */}
        <PopulationDetailModal
          target={selectedEntity}
          onClose={() => setSelectedEntity(null)}
          locations={locations}
          allPopulationItems={populationItems}
          onSelectEntity={(species, id) => setSelectedEntity({ species, id })}
        />

        <CreatePopulationModal
          open={createModalState.open}
          onClose={() => setCreateModalState({ open: false })}
          locations={locations}
          defaultDistrictId={createModalState.defaultDistrictId}
          onCreated={(species, id) => setSelectedEntity({ species, id })}
        />
      </div>
    </AppShell>
  );
}
