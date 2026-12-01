import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  Droplet,
  ExternalLink,
  Loader2,
  Moon,
  Radar,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import type {
  ActiveIdleMissionResponse,
  CharacterDetail,
  IdleMissionDefinition,
  NightStatusResponse,
} from '@/features/character/types/characterDetail';
import { MissionCard } from '@/features/missions/components/MissionCard';
import { MissionFilterBar } from '@/features/missions/components/MissionFilterBar';
import { MissionTacticalDossier } from '@/features/missions/components/MissionTacticalDossier';
import { useMissionFilters } from '@/features/missions/hooks/useMissionFilters';
import { splitMissionsByLocation } from '@/features/missions/model/missionHelpers';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface RefugeOperationsModalProps {
  open: boolean;
  onClose: () => void;
  characterId: string;
  character?: CharacterDetail | null;
  nightStatus?: NightStatusResponse | null;
  havenLocationId?: string | null;
  havenDistrictName?: string | null;
  isHavenRumor?: boolean;
  activeMission: ActiveIdleMissionResponse | null;
  availableMissions: IdleMissionDefinition[];
  isLoadingMissions: boolean;
  isDaytime: boolean;
  startingMissionId: string | null;
  isStartingRecon?: boolean;
  errorMessage: string | null;
  onStartMission: (missionId: string) => void;
  onStartRecon?: (locationId: string) => void;
}

export function RefugeOperationsModal({
  open,
  onClose,
  characterId,
  character,
  nightStatus,
  havenLocationId,
  havenDistrictName,
  isHavenRumor = false,
  activeMission,
  availableMissions,
  isLoadingMissions,
  isDaytime,
  startingMissionId,
  isStartingRecon = false,
  errorMessage,
  onStartMission,
  onStartRecon,
}: RefugeOperationsModalProps) {
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null);

  const { local: localMissions, global: globalMissions } = splitMissionsByLocation(
    availableMissions,
    havenLocationId,
  );

  const scopedMissions =
    globalMissions.length > 0 ? [...localMissions, ...globalMissions] : localMissions;

  const {
    categoryFilter,
    setCategoryFilter,
    pillarFilter,
    setPillarFilter,
    counts,
    filteredMissions,
  } = useMissionFilters(scopedMissions, { excludeRecon: false });

  useEffect(() => {
    if (filteredMissions.length === 0) {
      setSelectedMissionId(null);
      return;
    }
    const stillVisible = filteredMissions.some((m) => m.id === selectedMissionId);
    if (!stillVisible) {
      setSelectedMissionId(filteredMissions[0].id);
    }
  }, [filteredMissions, selectedMissionId]);

  const selectedMission = useMemo(
    () => filteredMissions.find((m) => m.id === selectedMissionId) ?? null,
    [filteredMissions, selectedMissionId],
  );

  const districtLabel = havenDistrictName || 'seu Bairro';
  const showRumorReconPrompt =
    isHavenRumor && localMissions.length === 0 && Boolean(havenLocationId);

  const miniHud = (
    <div className="inline-flex items-center gap-2.5 rounded-full border border-lead bg-charcoal/90 px-3 py-1 font-mono text-[11px] font-semibold">
      <span className="inline-flex items-center gap-1 text-gold-bright">
        <Moon className="h-3 w-3" aria-hidden="true" />
        {nightStatus?.currentHourFormatted ?? '20:00'} / 06:00
      </span>
      <span className="h-3 w-px bg-lead" aria-hidden="true" />
      <span className="inline-flex items-center gap-1 text-red-300">
        <Droplet className="h-3 w-3 text-red-400" aria-hidden="true" />
        {character?.hunger ?? 1}/5
      </span>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Operações em ${districtLabel}`}
      description="Despache caçadas noturnas, incursões por recursos e reconhecimento territorial a partir do seu Refúgio."
      className="max-w-5xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <Link
            to={`/personagem/${characterId}/mapa`}
            onClick={onClose}
            className={buttonVariants({ variant: 'gold', size: 'md' })}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explorar Outros Bairros
          </Link>
          <Button variant="outline" size="md" onClick={onClose}>
            Fechar
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {errorMessage && <AlertBanner variant="error">{errorMessage}</AlertBanner>}

        {activeMission ? (
          <div className="rounded-xl border border-cyan-500/45 bg-obsidian/90 p-5 text-center space-y-3">
            <p className="font-serif text-base font-bold text-gold-bright">
              Você já possui uma operação ativa nas sombras
            </p>
            <p className="font-sans text-xs text-parchment-warm">
              {activeMission.currentReport?.title ??
                activeMission.DefinitionMissionIdle?.title}
            </p>
            <Link
              to={`/personagem/${characterId}/missao-ativa`}
              onClick={onClose}
              className={buttonVariants({ variant: 'gold', size: 'md' })}
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Abrir Centro de Operação Ativa
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {(isDaytime || nightStatus?.isSunHazardActive) && (
              <AlertBanner variant="error" title="Sol Ativo (06:00)">
                <span className="inline-flex items-center gap-1.5">
                  <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Descanse e inicie uma nova noite antes de despachar novas operações.
                </span>
              </AlertBanner>
            )}

            <MissionFilterBar
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              pillarFilter={pillarFilter}
              onPillarChange={setPillarFilter}
              counts={counts}
              showReconTab={counts.RECON > 0}
              rightSlot={miniHud}
            />

            {isLoadingMissions ? (
              <div className="flex items-center justify-center py-12 text-parchment-muted gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-gold-bright" />
                <span className="font-sans text-xs">
                  Consultando oportunidades em {districtLabel}...
                </span>
              </div>
            ) : showRumorReconPrompt ? (
              <div className="rounded-xl border border-amber-500/45 bg-amber-950/25 p-6 text-center space-y-3">
                <Radar className="mx-auto h-7 w-7 text-amber-300" aria-hidden="true" />
                <div className="space-y-1">
                  <h4 className="font-serif text-sm font-bold text-gold-bright">
                    Bairro Ainda Não Mapeado (Rumor)
                  </h4>
                  <p className="font-sans text-xs text-parchment-warm max-w-md mx-auto">
                    {districtLabel} ainda consta como rumor no seu Radar. Faça o
                    reconhecimento inicial para revelar as caçadas e operações deste
                    território.
                  </p>
                </div>
                {onStartRecon && havenLocationId && (
                  <Button
                    variant="gold"
                    size="md"
                    onClick={() => onStartRecon(havenLocationId)}
                    disabled={
                      isStartingRecon ||
                      isDaytime ||
                      Boolean(nightStatus?.isSunHazardActive)
                    }
                  >
                    {isStartingRecon ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Iniciando Reconhecimento...
                      </>
                    ) : (
                      <>
                        <Radar className="h-4 w-4" aria-hidden="true" />
                        Iniciar Reconhecimento de {districtLabel}
                      </>
                    )}
                  </Button>
                )}
              </div>
            ) : filteredMissions.length === 0 ? (
              <div className="rounded-xl border border-lead bg-obsidian/80 p-8 text-center space-y-2">
                <ShieldAlert className="mx-auto h-6 w-6 text-parchment-muted" />
                <p className="font-sans text-xs text-parchment-muted">
                  Nenhuma operação disponível para os filtros selecionados em{' '}
                  {districtLabel}.
                </p>
              </div>
            ) : (
              /* Layout Master-Detail em 2 Colunas */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* Coluna Esquerda: Grid 2x2 de Contratos */}
                <div className="lg:col-span-7 space-y-2">
                  <div>
                    <h3 className="font-serif text-xs font-bold uppercase tracking-wider text-parchment">
                      Contratos &amp; Alvos Disponíveis no Bairro
                    </h3>
                    <p className="font-sans text-[11px] text-parchment-muted">
                      Selecione um card para inspecionar o Dossiê Tático ou despache
                      diretamente.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[54vh] overflow-y-auto pr-1">
                    {filteredMissions.map((mission) => (
                      <MissionCard
                        key={mission.id}
                        mission={mission}
                        nightStatus={nightStatus}
                        isSelected={selectedMission?.id === mission.id}
                        hasActiveMission={Boolean(activeMission)}
                        isStartingThis={startingMissionId === mission.id}
                        isAnyStarting={Boolean(startingMissionId)}
                        isGlobalBadge={mission.locationId === null}
                        onSelect={(m) => setSelectedMissionId(m.id)}
                        onDispatch={onStartMission}
                      />
                    ))}
                  </div>
                </div>

                {/* Coluna Direita: Dossiê Tático */}
                <div className="lg:col-span-5 lg:sticky lg:top-2">
                  <MissionTacticalDossier
                    mission={selectedMission}
                    character={character}
                    nightStatus={nightStatus}
                    hasActiveMission={Boolean(activeMission)}
                    isStartingThis={
                      Boolean(selectedMission) &&
                      startingMissionId === selectedMission?.id
                    }
                    isAnyStarting={Boolean(startingMissionId)}
                    onDispatch={onStartMission}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
