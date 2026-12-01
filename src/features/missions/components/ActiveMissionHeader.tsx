import { useMemo } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Moon,
  Shield,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import {
  extractHavenRetainers,
  RETAINER_CATALOG,
} from '@/features/character/model/refugeVisuals';
import type {
  ActiveIdleMissionResponse,
  CharacterDetail,
  NightStatusResponse,
} from '@/features/character/types/characterDetail';
import type { MissionCountdownResult } from '@/features/character/hooks/useMissionCountdown';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';

export interface ActiveMissionHeaderProps {
  mission: ActiveIdleMissionResponse;
  character: CharacterDetail;
  nightStatus: NightStatusResponse | null;
  countdown: MissionCountdownResult;
  districtLabel?: string | null;
}

export function ActiveMissionHeader({
  mission,
  character,
  nightStatus,
  countdown,
  districtLabel,
}: ActiveMissionHeaderProps) {
  const isPaused = Boolean(mission.isPausedBySunHazard);
  const isReady = Boolean(mission.readyToResolve) || (!isPaused && countdown.isExpired);

  const title =
    mission.currentReport?.title ??
    mission.DefinitionMissionIdle?.title ??
    'Operação nas Sombras';

  const steps = mission.currentReport?.steps ?? [];
  const totalStages = Math.max(1, mission.totalStages ?? steps.length ?? 1);
  const completedStages = steps.filter((s) => s.status === 'COMPLETED').length;

  // Progresso contínuo combinando etapas concluídas e tempo decorrido
  const progressPct = useMemo(() => {
    if (isReady) return 100;
    const stepRatio = completedStages / totalStages;
    const startMs = new Date(mission.startedAt).getTime();
    const endMs = new Date(mission.expiresAt).getTime();
    let timeRatio = 0;
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs > startMs) {
      timeRatio = Math.min(1, Math.max(0, (Date.now() - startMs) / (endMs - startMs)));
    }
    return Math.min(99, Math.max(5, Math.round(Math.max(stepRatio, timeRatio) * 100)));
  }, [completedStages, isReady, mission.expiresAt, mission.startedAt, totalStages]);

  const equippedItems = useMemo(
    () => (character.CharacterVampireEquipments ?? []).filter((e) => e.equipped),
    [character.CharacterVampireEquipments],
  );

  const retainerIds = useMemo(
    () => extractHavenRetainers(character.Haven),
    [character.Haven],
  );

  const retainers = useMemo(
    () =>
      retainerIds.map((id) => {
        const found = RETAINER_CATALOG.find((r) => r.id === id);
        return found ? found.name : id;
      }),
    [retainerIds],
  );

  const locationDisplay =
    mission.currentReport?.targetLocation ??
    districtLabel ??
    nightStatus?.currentLocation?.name ??
    'Nocturna';

  return (
    <section
      className={cn(
        'rounded-2xl border p-5 sm:p-6 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.85)] space-y-5',
        isPaused
          ? 'border-red-500/65 bg-blood-deep/45'
          : isReady
            ? 'border-emerald-400/60 bg-obsidian/90'
            : 'border-cyan-500/45 bg-obsidian/90',
      )}
    >
      {/* Linha superior: Status + Relógio Noturno */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {isPaused ? (
            <Badge variant="blood" pulseDot>
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              CONGELADA PELO SOL
            </Badge>
          ) : isReady ? (
            <Badge variant="emerald" pulseDot>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              PRONTA PARA COLETA
            </Badge>
          ) : (
            <Badge variant="active" pulseDot>
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              EM ANDAMENTO
            </Badge>
          )}

          <span className="inline-flex items-center gap-1.5 rounded-full border border-lead bg-charcoal/85 px-3 py-1 font-sans text-xs text-parchment-warm">
            <MapPin className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
            {locationDisplay}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-gold-antique/35 bg-charcoal/90 px-3 py-1 font-mono text-xs font-bold text-parchment">
          {nightStatus?.isSunHazardActive || nightStatus?.isDaytime ? (
            <Sun className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
          )}
          <span>{nightStatus?.currentHourFormatted ?? '20:00'}</span>
          <span className="font-sans text-[11px] font-medium text-parchment-muted">
            • Nocturna
          </span>
        </div>
      </div>

      {/* Título & Cronômetro Grande */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold-antique">
            Centro de Operação Ativa
          </span>
          <h1 className="font-decorative text-2xl sm:text-3xl font-bold text-gold-bright leading-tight">
            {title}
          </h1>
          <p className="font-mono text-xs text-parchment-muted">
            Etapa {Math.min(totalStages, mission.currentStage ?? completedStages)} de{' '}
            {totalStages} • {completedStages}{' '}
            {completedStages === 1 ? 'etapa resolvida' : 'etapas resolvidas'}
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-lead bg-charcoal/90 px-4 py-2.5 text-center sm:text-right">
          <span className="block font-mono text-[10px] uppercase tracking-widest text-parchment-muted">
            {isPaused ? 'Pausada' : isReady ? 'Concluída' : 'Tempo Restante'}
          </span>
          <span
            className={cn(
              'font-mono text-2xl sm:text-3xl font-bold tracking-wider',
              isPaused
                ? 'text-red-300'
                : isReady
                  ? 'text-emerald-300'
                  : 'text-cyan-300',
            )}
          >
            {isPaused ? '06:00 ☀' : isReady ? '00:00' : countdown.formatted}
          </span>
        </div>
      </div>

      {/* Barra de Progresso Contínua */}
      <div className="space-y-1.5">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-charcoal border border-lead/70">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-700',
              isPaused
                ? 'bg-red-500'
                : isReady
                  ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.6)]'
                  : 'bg-gradient-to-r from-cyan-500 to-gold-bright',
            )}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Faixa de Carga Tática (Suporte) */}
      <div className="rounded-xl border border-lead/80 bg-charcoal/65 p-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-gold-antique">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Carga Tática &amp; Suporte em Campo
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Equipamentos Equipados */}
          <div className="space-y-1">
            <span className="flex items-center gap-1.5 font-sans text-[11px] font-semibold text-parchment-muted">
              <Shield className="h-3 w-3 text-gold-bright" aria-hidden="true" />
              Arsenal Equipado
            </span>
            {equippedItems.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {equippedItems.map((eq) => (
                  <span
                    key={eq.definitionEquipmentId}
                    className="inline-flex items-center rounded-md border border-gold-antique/35 bg-obsidian/85 px-2 py-0.5 font-sans text-[11px] text-parchment"
                  >
                    {eq.DefinitionEquipment?.name ?? 'Equipamento'}
                  </span>
                ))}
              </div>
            ) : (
              <p className="font-sans text-[11px] text-parchment-muted/80 italic">
                Nenhum item equipado (equipe na Ficha/Loja para reforçar incursões).
              </p>
            )}
          </div>

          {/* Lacaios Contratados */}
          <div className="space-y-1">
            <span className="flex items-center gap-1.5 font-sans text-[11px] font-semibold text-parchment-muted">
              <Users className="h-3 w-3 text-cyan-300" aria-hidden="true" />
              Lacaios do Refúgio
            </span>
            {retainers.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {retainers.map((name) => (
                  <span
                    key={name}
                    className="inline-flex items-center rounded-md border border-cyan-500/35 bg-cyan-950/35 px-2 py-0.5 font-sans text-[11px] text-cyan-100"
                  >
                    {name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="font-sans text-[11px] text-parchment-muted/80 italic">
                Nenhum lacaio contratado no Refúgio ainda.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
