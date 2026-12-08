import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Compass,
  Loader2,
  Map as MapIcon,
  ShieldAlert,
  Swords,
  Zap,
} from 'lucide-react';
import { extractApiError } from '@/features/auth/api/authApi';
import {
  useActiveMissionQuery,
  useAvailableMissionsQuery,
  useCharacterDetailQuery,
  useCharacterStatusTagsQuery,
  useNightStatusQuery,
  useRadarLocationsQuery,
  useStartIdleMissionMutation,
} from '@/features/character/hooks/useCharacterGame';
import { categorizeMission } from '@/features/character/model/refugeVisuals';
import type { MissionTier } from '@/features/character/types/characterDetail';
import { MissionCard } from '@/features/missions/components/MissionCard';
import { inferMissionPillar, type MissionPillar } from '@/features/missions/model/missionHelpers';
import { GameShell } from '@/shared/layout/GameShell';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

const TIER_TABS: Array<{ id: 'ALL' | MissionTier; label: string }> = [
  { id: 'ALL', label: 'Todos' },
  { id: 1, label: 'Grau I • Rua' },
  { id: 2, label: 'Grau II • Tático' },
  { id: 3, label: 'Grau III • Alto Risco' },
  { id: 4, label: 'Grau IV • Épico' },
];

export default function OperationsBoardPage() {
  const { id: characterId = '' } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialDistrict = searchParams.get('district') || 'ALL';
  const [districtFilter, setDistrictFilter] = useState<string>(initialDistrict);
  const [tierFilter, setTierFilter] = useState<'ALL' | MissionTier>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'HUNT' | 'OPERATION'>('ALL');
  const [pillarFilter, setPillarFilter] = useState<'ALL' | Exclude<MissionPillar, 'GERAL'>>('ALL');
  const [startingMissionId, setStartingMissionId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const characterQuery = useCharacterDetailQuery(characterId);
  const nightQuery = useNightStatusQuery(characterId);
  const radarQuery = useRadarLocationsQuery(characterId);
  const activeMissionQuery = useActiveMissionQuery(characterId);
  const statusTagsQuery = useCharacterStatusTagsQuery(characterId);
  const missionsQuery = useAvailableMissionsQuery({
    characterId,
    discoveredOnly: true,
  });

  const startMissionMutation = useStartIdleMissionMutation(characterId);

  const character = characterQuery.data ?? null;
  const nightStatus = nightQuery.data ?? null;
  const zones = radarQuery.data ?? [];
  const activeMission = activeMissionQuery.data ?? null;
  const statusTags = statusTagsQuery.data ?? [];
  const allMissions = missionsQuery.data ?? [];

  const discoveredDistricts = useMemo(() => {
    const list: Array<{ id: string; name: string }> = [];
    for (const z of zones) {
      for (const d of z.children ?? []) {
        if (d.knownStatus === 'DISCOVERED') {
          list.push({ id: d.id, name: d.name });
        }
      }
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [zones]);

  const filteredMissions = useMemo(() => {
    return allMissions.filter((m) => {
      if (districtFilter !== 'ALL' && m.locationId !== districtFilter) return false;
      if (tierFilter !== 'ALL' && m.progression?.tier !== tierFilter) return false;
      if (categoryFilter !== 'ALL' && categorizeMission(m.category) !== categoryFilter) {
        return false;
      }
      if (pillarFilter !== 'ALL' && inferMissionPillar(m) !== pillarFilter) {
        return false;
      }
      return true;
    });
  }, [allMissions, districtFilter, tierFilter, categoryFilter, pillarFilter]);

  const handleSelectDistrict = (id: string) => {
    setDistrictFilter(id);
    const next = new URLSearchParams(searchParams);
    if (id === 'ALL') next.delete('district');
    else next.set('district', id);
    setSearchParams(next, { replace: true });
  };

  const handleDispatch = (missionId: string) => {
    setErrorMessage(null);
    setStartingMissionId(missionId);
    startMissionMutation.mutate(missionId, {
      onSuccess: () => {
        navigate(`/personagem/${characterId}/missao-ativa`);
      },
      onError: (err) => {
        setErrorMessage(extractApiError(err, 'Erro ao despachar operação.'));
      },
      onSettled: () => {
        setStartingMissionId(null);
      },
    });
  };

  if (!characterId || characterQuery.isLoading || missionsQuery.isLoading) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold-bright" />
        <p className="font-serif text-xs uppercase tracking-[0.22em] text-parchment-muted">
          Abrindo Quadro Tático do Refúgio...
        </p>
      </div>
    );
  }

  if (characterQuery.isError || !character) {
    return (
      <div className="min-h-[100dvh] bg-obsidian text-parchment flex items-center justify-center px-4">
        <Card variant="blood" className="w-full max-w-md p-7 text-center space-y-4">
          <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
          <h1 className="font-decorative text-xl font-bold text-gold-bright">
            Quadro Tático Indisponível
          </h1>
          <Link
            to={`/personagem/${characterId}`}
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao Refúgio
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <GameShell characterId={characterId} activeTab="refuge">
      <div className="w-full space-y-4">
        {/* Barra Única Unificada: Título + Ações + Filtros Compactos */}
        <header className="rounded-xl border border-gold-antique/30 bg-black/40 p-3.5 sm:p-4 space-y-3">
          {/* Linha 1: Título + Relógio & Atalhos */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to={`/personagem/${characterId}`}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-parchment-muted hover:border-gold-antique/60 hover:text-gold-bright transition-colors"
                title="Voltar ao Refúgio"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="min-w-0">
                <h1 className="font-decorative text-lg sm:text-xl font-bold text-gold-bright leading-tight truncate">
                  Quadro Tático de Operações
                </h1>
                <p className="font-sans text-[11px] text-parchment-muted truncate">
                  Incursões e caçadas nos territórios explorados de Nocturna.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 font-mono text-xs text-parchment-warm">
                <Clock className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
                <strong className="text-gold-bright">
                  {nightStatus?.currentHourFormatted ?? '20:00'}
                </strong>
              </div>

              <Link
                to={`/personagem/${characterId}/arsenal`}
                className={buttonVariants({ variant: 'gold', size: 'sm' })}
              >
                <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                Deck de Combate
              </Link>

              <Link
                to={`/personagem/${characterId}/mapa`}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                Explorar Mapa
              </Link>
            </div>
          </div>

          {/* Linha 2: Bairro (Select Compacto) + Grau + Tipo & Pilar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filtrar por bairro"
                value={districtFilter}
                onChange={(e) => handleSelectDistrict(e.target.value)}
                className="rounded-lg border border-gold-antique/45 bg-charcoal px-2.5 py-1.5 font-sans text-xs font-semibold text-parchment focus:border-gold-bright focus:outline-none cursor-pointer"
              >
                <option value="ALL">
                  Todos os Bairros ({discoveredDistricts.length})
                </option>
                {discoveredDistricts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap items-center gap-1">
                {TIER_TABS.map((tab) => (
                  <button
                    key={String(tab.id)}
                    type="button"
                    onClick={() => setTierFilter(tab.id)}
                    className={cn(
                      'rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer',
                      tierFilter === tab.id
                        ? 'border-gold-bright bg-blood-deep/85 text-gold-bright'
                        : 'border-white/10 bg-charcoal/70 text-parchment-muted hover:text-parchment',
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'Todas' },
                  { id: 'HUNT', label: 'Caçadas' },
                  { id: 'OPERATION', label: 'Operações' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCategoryFilter(item.id)}
                  className={cn(
                    'rounded-lg border px-2 py-1 font-mono text-[10.5px] uppercase tracking-wider transition-all cursor-pointer',
                    categoryFilter === item.id
                      ? 'border-gold-bright bg-gold-antique/20 text-gold-bright'
                      : 'border-white/10 bg-charcoal/60 text-parchment-muted hover:text-parchment',
                  )}
                >
                  {item.label}
                </button>
              ))}

              <span className="h-4 w-px bg-white/15 mx-0.5" />

              {(
                [
                  { id: 'ALL', label: 'Pilares' },
                  { id: 'FISICO', label: 'Físico' },
                  { id: 'SOCIAL', label: 'Social' },
                  { id: 'MENTAL', label: 'Mental' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPillarFilter(item.id)}
                  className={cn(
                    'rounded-lg border px-2 py-1 font-mono text-[10.5px] uppercase tracking-wider transition-all cursor-pointer',
                    pillarFilter === item.id
                      ? 'border-cyan-400/70 bg-cyan-950/45 text-cyan-200'
                      : 'border-white/10 bg-charcoal/60 text-parchment-muted hover:text-parchment',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Banner de Vitalidade Esgotada */}
        {character &&
          (character.healthDamageSuperficial ?? 0) + (character.healthDamageAggravated ?? 0) >=
            (character.healthMax || 4) && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-red-500/70 bg-blood-deep/75 px-5 py-4">
              <div className="space-y-1">
                <p className="font-serif text-sm font-bold text-red-100">
                  🚨 Vitalidade Esgotada — Você não pode circular pela cidade
                </p>
                <p className="text-xs text-red-200">
                  Retorne ao Refúgio para se curar com Vitae ou procure o Médico Clandestino antes de iniciar novas operações.
                </p>
              </div>
              <Link
                to={`/personagem/${characterId}`}
                className={buttonVariants({ variant: 'gold', size: 'sm' })}
              >
                Ir ao Refúgio para Curar
              </Link>
            </div>
          )}

        {/* Banner de Missão Ativa */}
        {activeMission && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/50 bg-emerald-950/30 px-5 py-3.5">
            <div className="flex items-center gap-2.5 text-sm text-emerald-100">
              <Zap className="h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
              <span>
                Operação em curso:{' '}
                <strong>
                  {activeMission.currentReport?.title ??
                    activeMission.DefinitionMissionIdle?.title}
                </strong>
              </span>
            </div>
            <Link
              to={`/personagem/${characterId}/missao-ativa`}
              className={buttonVariants({ variant: 'gold', size: 'sm' })}
            >
              ⚡ Voltar para Operação em Curso →
            </Link>
          </div>
        )}

        {errorMessage && (
          <AlertBanner variant="error" onDismiss={() => setErrorMessage(null)}>
            {errorMessage}
          </AlertBanner>
        )}

        {statusTags.length > 0 && (
          <AlertBanner variant="error">
            <div className="space-y-1">
              <strong className="block font-semibold">
                Marcas Ativas do Diretor de Mundo ({statusTags.length}):
              </strong>
              <ul className="list-disc pl-4 space-y-0.5 text-xs">
                {statusTags.map((tag) => (
                  <li key={tag.id}>
                    <strong>{tag.label}</strong>
                    {tag.difficultyModifier > 0 ? ` (+${tag.difficultyModifier} Dificuldade)` : ''}
                    {tag.blocksStreetOps ? ' — Operações de rua bloqueadas' : ''}
                    {': '}
                    {tag.description}
                  </li>
                ))}
              </ul>
            </div>
          </AlertBanner>
        )}

        {/* Grid de Missões */}
        {filteredMissions.length === 0 ? (
          <Card variant="accent" className="p-10 text-center space-y-3">
            <Compass className="mx-auto h-9 w-9 text-gold-antique" />
            <h2 className="font-serif text-lg font-bold text-gold-bright">
              Nenhuma Operação Encontrada
            </h2>
            <p className="font-lore text-sm text-parchment-warm max-w-md mx-auto">
              Não há contratos para esta combinação de filtros nos bairros explorados. Explore
              novos distritos no Mapa para revelar mais operações.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMissions.map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                characterId={characterId}
                character={character}
                nightStatus={nightStatus}
                hasActiveMission={Boolean(activeMission)}
                isStartingThis={startingMissionId === mission.id}
                isAnyStarting={Boolean(startingMissionId)}
                onDispatch={handleDispatch}
              />
            ))}
          </div>
        )}
      </div>
    </GameShell>
  );
}
