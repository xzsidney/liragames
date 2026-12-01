import { Link } from 'react-router-dom';
import {
  Compass,
  ExternalLink,
  Loader2,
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
    filteredMissions,
  } = useMissionFilters(scopedMissions, { excludeRecon: true });

  const districtLabel = havenDistrictName || 'seu Bairro';
  const showRumorReconPrompt =
    isHavenRumor && localMissions.length === 0 && Boolean(havenLocationId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Operações em ${districtLabel}`}
      description="Despache caçadas e incursões locais a partir do seu Refúgio."
      className="max-w-3xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <Link
            to={`/personagem/${characterId}/mapa`}
            onClick={onClose}
            className={buttonVariants({ variant: 'gold', size: 'md' })}
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            🗺️ Explorar Outros Bairros no Mapa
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
          <div className="space-y-3">
            {(isDaytime || nightStatus?.isSunHazardActive) && (
              <AlertBanner variant="error" title="Sol Ativo (06:00)">
                <span className="inline-flex items-center gap-1.5">
                  <Sun className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Descanse e inicie uma nova noite antes de despachar novas operações.
                </span>
              </AlertBanner>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-widest text-gold-antique">
                {localMissions.length}{' '}
                {localMissions.length === 1 ? 'operação local' : 'operações locais'} em{' '}
                {districtLabel}
              </span>
            </div>

            <MissionFilterBar
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              pillarFilter={pillarFilter}
              onPillarChange={setPillarFilter}
            />

            {isLoadingMissions ? (
              <div className="flex items-center justify-center py-10 text-parchment-muted gap-2">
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
                    disabled={isStartingRecon || isDaytime || Boolean(nightStatus?.isSunHazardActive)}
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
              <div className="rounded-xl border border-lead bg-obsidian/80 p-6 text-center space-y-2">
                <ShieldAlert className="mx-auto h-6 w-6 text-parchment-muted" />
                <p className="font-sans text-xs text-parchment-muted">
                  Nenhuma operação disponível para os filtros selecionados em{' '}
                  {districtLabel}.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[54vh] overflow-y-auto pr-1">
                {filteredMissions.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    character={character}
                    nightStatus={nightStatus}
                    hasActiveMission={Boolean(activeMission)}
                    isStartingThis={startingMissionId === mission.id}
                    isAnyStarting={Boolean(startingMissionId)}
                    isGlobalBadge={mission.locationId === null}
                    onDispatch={onStartMission}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
