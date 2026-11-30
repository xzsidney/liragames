import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BedDouble,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Crosshair,
  Eye,
  HelpCircle,
  Home,
  Loader2,
  MapPin,
  Navigation,
  Play,
  Radar,
  ShieldAlert,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  getDistrictAttributes,
  getFactionBlipColor,
} from '@/features/character/model/radarMapping';
import {
  categorizeMission,
  formatMissionRewardsSummary,
} from '@/features/character/model/refugeVisuals';
import type {
  ActiveIdleMissionResponse,
  NightStatusResponse,
  RadarDistrictNode,
} from '@/features/character/types/characterDetail';
import { useTransitQuery } from '@/features/map/hooks/useMapActions';
import {
  formatInGameDuration,
  getMissionInGameMinutesEstimate,
  parseDistrictDifficultyEntries,
} from '@/features/map/model/mapHelpers';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

type DistrictMissionFilter = 'ALL' | 'HUNT' | 'OPERATION';

export interface DistrictDetailModalProps {
  open: boolean;
  onClose: () => void;
  characterId: string;
  zoneName: string;
  district: RadarDistrictNode | null;
  currentLocationId: string | null;
  havenLocationId: string | null;
  nightStatus: NightStatusResponse | null;
  activeMission: ActiveIdleMissionResponse | null;
  startingMissionId: string | null;
  isStartingRecon: boolean;
  justDispatchedTitle: string | null;
  errorMessage: string | null;
  onStartMission: (missionId: string) => void;
  onStartRecon: (districtId: string) => void;
  onOpenOperations: () => void;
  onOpenShelter: () => void;
}

export function DistrictDetailModal({
  open,
  onClose,
  characterId,
  zoneName,
  district,
  currentLocationId,
  havenLocationId,
  nightStatus,
  activeMission,
  startingMissionId,
  isStartingRecon,
  justDispatchedTitle,
  errorMessage,
  onStartMission,
  onStartRecon,
  onOpenOperations,
  onOpenShelter,
}: DistrictDetailModalProps) {
  const [missionFilter, setMissionFilter] = useState<DistrictMissionFilter>('ALL');

  const isHere = Boolean(district && currentLocationId && district.id === currentLocationId);
  const isHaven = Boolean(district && havenLocationId && district.id === havenLocationId);
  const isRumor = district?.knownStatus === 'RUMOR';

  const isDaytime = Boolean(nightStatus?.isDaytime);
  const isSunHazard = Boolean(nightStatus?.isSunHazardActive);
  const hoursRemaining = nightStatus?.hoursRemaining ?? 10;
  const isLowNightTime = hoursRemaining <= 2 || isSunHazard || isDaytime;

  const transitQuery = useTransitQuery(
    currentLocationId,
    district?.id,
    characterId,
    open && Boolean(district) && !isHere,
  );

  const attrs = useMemo(
    () => (district ? getDistrictAttributes(district) : {}),
    [district],
  );
  const factionColor = getFactionBlipColor(attrs.dominio_faccao);
  const difficultyEntries = useMemo(
    () => parseDistrictDifficultyEntries(attrs.dificuldades),
    [attrs.dificuldades],
  );

  const districtMissions = useMemo(() => {
    const raw = district?.missions ?? [];
    return raw.filter((m) => categorizeMission(m.category) !== 'RECON');
  }, [district]);

  const filteredMissions = useMemo(() => {
    if (missionFilter === 'ALL') return districtMissions;
    return districtMissions.filter(
      (m) => categorizeMission(m.category) === missionFilter,
    );
  }, [districtMissions, missionFilter]);

  if (!district) return null;

  const transitData = transitQuery.data;
  const estimatedNightMinutesAfterTransit =
    (nightStatus?.nightMinutesSpent ?? 0) + (transitData?.transitMinutesInGame ?? 0);
  const willReachDawnOnTransit =
    !isDaytime && Boolean(transitData) && estimatedNightMinutesAfterTransit >= 600;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={district.name}
      description={`${zoneName} • Dossiê Territorial & Operações no Bairro`}
      className="max-w-4xl"
      footer={
        <Button variant="outline" size="md" onClick={onClose}>
          ← Voltar ao Mapa
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Badges do Cabeçalho */}
        <div className="flex flex-wrap items-center gap-2">
          {isHere && (
            <Badge variant="active" pulseDot>
              <MapPin className="h-3 w-3" />
              Você Está Aqui
            </Badge>
          )}
          {isHaven && (
            <Badge variant="gold">
              <Home className="h-3 w-3" />
              Seu Refúgio
            </Badge>
          )}
          <Badge variant={isRumor ? 'muted' : 'emerald'}>
            {isRumor ? (
              <>
                <HelpCircle className="h-3 w-3" />
                Névoa de Guerra
              </>
            ) : (
              <>
                <Eye className="h-3 w-3" />
                Explorado
              </>
            )}
          </Badge>
          <span className="ml-auto font-mono text-[11px] text-parchment-muted">
            Relógio: <strong className="text-gold-bright">{nightStatus?.currentHourFormatted ?? '20:00'}</strong>
          </span>
        </div>

        {/* Barra de Previsão de Trânsito */}
        <div
          className={cn(
            'rounded-xl border px-3.5 py-2.5 text-xs',
            isHere
              ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-100'
              : willReachDawnOnTransit
                ? 'border-amber-400/55 bg-amber-950/35 text-amber-100'
                : 'border-cyan-500/35 bg-obsidian/90 text-parchment-warm',
          )}
        >
          {isHere ? (
            <div className="flex items-center gap-2">
              <Navigation className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>
                Você já se encontra em <strong>{district.name}</strong> (deslocamento local em
                operações: +10 min no Relógio Noturno).
              </span>
            </div>
          ) : transitQuery.isLoading ? (
            <div className="flex items-center gap-2 text-parchment-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
              <span>Calculando rota de deslocamento noturno...</span>
            </div>
          ) : transitQuery.isError ? (
            <div className="flex items-center gap-2 text-parchment-muted">
              <Compass className="h-4 w-4 shrink-0 text-parchment-muted" />
              <span>Previsão de trânsito indisponível no momento.</span>
            </div>
          ) : transitData ? (
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Navigation className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <span>
                  Deslocamento estimado a partir de{' '}
                  <strong>{transitData.fromLocationName}</strong>:{' '}
                  <strong className="font-mono text-gold-bright">
                    +{transitData.transitMinutesInGame} min
                  </strong>{' '}
                  no Relógio Noturno (
                  {transitData.isSameDistrict
                    ? 'Mesmo Bairro'
                    : transitData.isSameZone
                      ? 'Mesma Zona'
                      : 'Outra Zona'}
                  ).
                </span>
              </div>
              {willReachDawnOnTransit && (
                <p className="font-sans text-[11px] text-amber-200 pl-6">
                  ⚠ Atenção: somando uma operação após o trajeto, o ciclo pode atingir o
                  amanhecer (06:00).
                </p>
              )}
            </div>
          ) : null}
        </div>

        {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}

        {/* Banner de confirmação pós-despacho */}
        {justDispatchedTitle && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-500/50 bg-emerald-950/35 p-3.5">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="font-serif text-xs font-bold uppercase tracking-wider text-emerald-200">
                  Operação Iniciada
                </p>
                <p className="font-sans text-xs text-parchment-warm">
                  <strong>{justDispatchedTitle}</strong> está em execução nas sombras.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button variant="gold" size="sm" onClick={onOpenOperations}>
                <Clock className="h-3.5 w-3.5" />
                Acompanhar Aqui
              </Button>
              <Link
                to={`/personagem/${characterId}`}
                onClick={onClose}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                <Home className="h-3.5 w-3.5" />
                Acompanhar no Refúgio
              </Link>
            </div>
          </div>
        )}

        {/* CASO 1: NÉVOA DE GUERRA (RUMOR) */}
        {isRumor ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-dashed border-parchment-muted/45 bg-obsidian/90 p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-parchment-muted/40 bg-charcoal text-gold-bright">
                  <Radar className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-parchment-muted">
                    Território Desconhecido • Dados Mascarados
                  </span>
                  <h3 className="mt-0.5 font-serif text-base font-bold text-gold-bright">
                    Sinais Captados Sob a Névoa de Guerra
                  </h3>
                  <p className="mt-1 font-lore text-sm text-parchment-warm leading-relaxed">
                    {attrs.descricao ??
                      'Boato captado pelas sombras da cidade. Envie uma expedição de reconhecimento para mapear a facção dominante, o nível de vigilância e liberar incursões neste bairro.'}
                  </p>
                </div>
              </div>

              {/* Grid mascarado */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Domínio', value: attrs.dominio_faccao ?? 'Desconhecido' },
                  { label: 'Riqueza', value: attrs.riqueza ?? '???' },
                  { label: 'Criminalidade', value: attrs.criminalidade ?? '???' },
                  { label: 'Policiamento', value: attrs.presenca_policial ?? '???' },
                ].map((cell) => (
                  <div
                    key={cell.label}
                    className="rounded-xl border border-lead bg-charcoal/85 p-2.5"
                  >
                    <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                      {cell.label}
                    </span>
                    <strong className="mt-0.5 block font-serif text-xs text-parchment">
                      {cell.value}
                    </strong>
                  </div>
                ))}
              </div>

              {/* Regras da Missão de Reconhecimento */}
              <div className="rounded-xl border border-gold-antique/30 bg-charcoal/70 p-3.5 space-y-1.5 text-xs text-parchment-warm">
                <p className="font-serif text-[11px] font-bold uppercase tracking-wider text-gold-bright">
                  Expedição de Reconhecimento (3 Etapas V5)
                </p>
                <p>
                  • Testa <strong>Percepção + Sobrevivência</strong>,{' '}
                  <strong>Raciocínio + Investigação</strong> e{' '}
                  <strong>Destreza + Furtividade</strong>.
                </p>
                <p>
                  • Duração real: <strong>~5 min</strong> • Avança{' '}
                  <strong>5h no Relógio Noturno</strong> (+ deslocamento). Recompensa:{' '}
                  <strong>+5 XP</strong> e mapeamento definitivo do bairro.
                </p>
              </div>

              {(isDaytime || isSunHazard) && (
                <AlertBanner variant="error" title="Amanhecer Ativo (06:00)">
                  Expedições externas não podem partir sob o sol. Proteja-se em um abrigo
                  temporário e desperte para a próxima noite.
                </AlertBanner>
              )}

              {activeMission && !isDaytime && !isSunHazard && (
                <AlertBanner variant="info" title="Operação em Curso">
                  Seu Membro já executa{' '}
                  <strong>
                    {activeMission.currentReport?.title ??
                      activeMission.DefinitionMissionIdle?.title ??
                      'uma operação'}
                  </strong>
                  . Conclua ou cancele antes de iniciar o reconhecimento.
                </AlertBanner>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <Button
                  variant="blood"
                  size="lg"
                  onClick={() => onStartRecon(district.id)}
                  disabled={
                    isStartingRecon || Boolean(activeMission) || isDaytime || isSunHazard
                  }
                  className="flex-1"
                >
                  {isStartingRecon ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Despachando Reconhecimento...
                    </>
                  ) : (
                    <>
                      <Radar className="h-4 w-4" />
                      Iniciar Missão de Reconhecimento
                    </>
                  )}
                </Button>

                {(isDaytime || isSunHazard) && (
                  <Button variant="gold" size="lg" onClick={onOpenShelter}>
                    <BedDouble className="h-4 w-4" />
                    Abrir Abrigos
                  </Button>
                )}

                {activeMission && !isDaytime && !isSunHazard && (
                  <Button variant="gold" size="lg" onClick={onOpenOperations}>
                    <Clock className="h-4 w-4" />
                    Ver Operação Ativa
                  </Button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* CASO 2: BAIRRO EXPLORADO (DISCOVERED) — LAYOUT 2 COLUNAS */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* COLUNA ESQUERDA: DOSSIÊ TERRITORIAL */}
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-xl border border-lead bg-obsidian/90 p-4 space-y-3">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-gold-antique">
                  Dossiê Territorial
                </span>

                {/* Domínio de Facção */}
                <div className="flex items-center gap-2.5 rounded-xl border border-lead bg-charcoal/85 px-3 py-2.5">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{
                      backgroundColor: factionColor,
                      boxShadow: `0 0 10px ${factionColor}`,
                    }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                      Domínio de Facção
                    </span>
                    <strong className="block font-serif text-xs sm:text-sm text-parchment leading-snug">
                      {attrs.dominio_faccao ?? 'Setor Não Reivindicado'}
                    </strong>
                  </div>
                </div>

                {/* Grid 2x2 */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-lead bg-charcoal/70 p-2.5">
                    <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                      Riqueza
                    </span>
                    <strong className="mt-0.5 block font-sans text-xs font-semibold text-parchment">
                      {attrs.riqueza ?? '—'}
                    </strong>
                  </div>
                  <div className="rounded-lg border border-lead bg-charcoal/70 p-2.5">
                    <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                      Criminalidade
                    </span>
                    <strong className="mt-0.5 block font-sans text-xs font-semibold text-parchment">
                      {attrs.criminalidade ?? '—'}
                    </strong>
                  </div>
                  <div className="rounded-lg border border-lead bg-charcoal/70 p-2.5">
                    <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                      Segurança Pública
                    </span>
                    <strong className="mt-0.5 block font-sans text-xs font-semibold text-parchment leading-snug">
                      {attrs.seguranca_publica ?? attrs.presenca_policial ?? '—'}
                    </strong>
                  </div>
                  <div className="rounded-lg border border-lead bg-charcoal/70 p-2.5">
                    <span className="block font-mono text-[9.5px] uppercase tracking-wider text-parchment-muted">
                      Visibilidade Midiática
                    </span>
                    <strong className="mt-0.5 block font-sans text-xs font-semibold text-parchment">
                      {attrs.visibilidade_midiatica ?? '—'}
                    </strong>
                  </div>
                </div>

                {/* Dificuldades */}
                {difficultyEntries.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-parchment-muted">
                      Dificuldades Locais
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {difficultyEntries.map((item) => (
                        <span
                          key={item.key}
                          className="inline-flex items-center gap-1 rounded-md border border-gold-antique/30 bg-charcoal px-2 py-0.5 font-mono text-[10px] text-parchment-warm"
                        >
                          <span>{item.label}:</span>
                          <strong className="text-gold-bright">{item.value}</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Descrição */}
                <div className="border-t border-lead/80 pt-2.5">
                  <span className="block font-mono text-[9.5px] font-bold uppercase tracking-wider text-parchment-muted mb-1">
                    Atmosfera &amp; Notas
                  </span>
                  <p className="font-lore text-xs sm:text-sm text-parchment-warm leading-relaxed">
                    {attrs.descricao ??
                      attrs.clima_narrativo ??
                      district.description ??
                      `Distrito mapeado da ${zoneName}. Ruas vigiadas pelas forças locais.`}
                  </p>
                </div>
              </div>
            </div>

            {/* COLUNA DIREITA: OPERAÇÕES & AÇÕES NO BAIRRO */}
            <div className="lg:col-span-7 space-y-3">
              <div className="rounded-xl border border-lead bg-obsidian/90 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-gold-antique">
                    Operações no Bairro
                  </span>

                  <div className="inline-flex rounded-lg border border-lead bg-charcoal p-0.5 gap-0.5">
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
                        onClick={() => setMissionFilter(item.id)}
                        className={cn(
                          'rounded-md px-2.5 py-1 font-serif text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer',
                          missionFilter === item.id
                            ? 'bg-blood text-white'
                            : 'text-parchment-muted hover:text-gold-bright',
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {(isDaytime || isSunHazard) && (
                  <AlertBanner variant="error" title="Sol Ativo (06:00)">
                    Não é possível despachar novas incursões durante o dia. Utilize um abrigo
                    temporário abaixo.
                  </AlertBanner>
                )}

                {activeMission && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/45 bg-cyan-950/25 px-3 py-2 text-xs">
                    <span className="text-cyan-100">
                      Operação em curso:{' '}
                      <strong>
                        {activeMission.currentReport?.title ??
                          activeMission.DefinitionMissionIdle?.title}
                      </strong>
                    </span>
                    <Button variant="gold" size="sm" onClick={onOpenOperations}>
                      <Clock className="h-3.5 w-3.5" />
                      Acompanhar
                    </Button>
                  </div>
                )}

                {filteredMissions.length === 0 ? (
                  <div className="rounded-xl border border-lead bg-charcoal/70 p-6 text-center space-y-1.5">
                    <ShieldAlert className="mx-auto h-5 w-5 text-parchment-muted" />
                    <p className="font-sans text-xs text-parchment-muted">
                      Nenhuma missão desta categoria cadastrada neste bairro no momento.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                    {filteredMissions.map((mission) => {
                      const cat = categorizeMission(mission.category);
                      const rewards = formatMissionRewardsSummary(mission.rewardsJson);
                      const inGameMinutes = getMissionInGameMinutesEstimate(
                        mission.baseDifficulty,
                      );
                      const isStartingThis = startingMissionId === mission.id;

                      return (
                        <div
                          key={mission.id}
                          className="rounded-xl border border-lead bg-charcoal/85 p-3.5 space-y-2.5 hover:border-gold-antique/45 transition-colors"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <Badge variant={cat === 'HUNT' ? 'blood' : 'gold'}>
                              <Crosshair className="h-3 w-3" />
                              {cat === 'HUNT' ? 'Caçada' : 'Operação'}
                            </Badge>
                            <span className="font-mono text-[10.5px] text-parchment-muted">
                              {mission.durationMinutes} min reais • ~
                              {formatInGameDuration(inGameMinutes)} na noite • Dif.{' '}
                              {mission.baseDifficulty}
                            </span>
                          </div>

                          <div>
                            <h4 className="font-serif text-sm font-bold text-gold-bright">
                              {mission.title}
                            </h4>
                            <p className="mt-1 font-sans text-xs text-parchment-warm leading-relaxed">
                              {mission.description}
                            </p>
                          </div>

                          {rewards.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {rewards.map((r) => (
                                <span
                                  key={r}
                                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-950/40 px-2 py-0.5 font-mono text-[10px] text-emerald-200"
                                >
                                  <Sparkles className="h-2.5 w-2.5" />
                                  {r}
                                </span>
                              ))}
                            </div>
                          )}

                          <Button
                            variant="blood"
                            size="sm"
                            onClick={() => onStartMission(mission.id)}
                            disabled={
                              Boolean(startingMissionId) ||
                              Boolean(activeMission) ||
                              isDaytime ||
                              isSunHazard
                            }
                            className="w-full"
                          >
                            {isStartingThis ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Despachando...
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" />
                                Despachar
                              </>
                            )}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Ações Táticas do Bairro */}
              <div className="rounded-xl border border-lead bg-obsidian/90 p-4 space-y-2.5">
                <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-gold-antique">
                  Ações Táticas no Local
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={onOpenShelter}
                    className={cn(
                      'flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 font-serif text-xs font-bold uppercase tracking-wider transition-all cursor-pointer',
                      isLowNightTime
                        ? 'border-amber-400/75 bg-blood-deep/85 text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.28)] hover:bg-blood'
                        : 'border-gold-antique/50 bg-charcoal text-gold-bright hover:border-gold-bright hover:bg-surface',
                      !isHaven && 'sm:col-span-1',
                    )}
                  >
                    {isLowNightTime ? (
                      <AlertTriangle className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    ) : (
                      <BedDouble className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>Abrigo Temporário</span>
                    {isLowNightTime && (
                      <Sun className="h-3.5 w-3.5 text-red-300" aria-hidden="true" />
                    )}
                  </button>

                  <Link
                    to={`/personagem/${characterId}/cronicas`}
                    onClick={onClose}
                    className={buttonVariants({
                      variant: 'outline',
                      size: 'md',
                      className: 'w-full',
                    })}
                  >
                    <BookOpen className="h-4 w-4" />
                    Crônicas Solo
                  </Link>

                  {isHaven && (
                    <Link
                      to={`/personagem/${characterId}`}
                      onClick={onClose}
                      className={buttonVariants({
                        variant: 'gold',
                        size: 'md',
                        className: 'w-full sm:col-span-2',
                      })}
                    >
                      <Home className="h-4 w-4" />
                      Abrir Meu Refúgio
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
