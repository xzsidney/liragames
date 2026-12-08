import { useState } from 'react';
import {
  ArrowLeft,
  Bike,
  BookOpen,
  Car,
  CheckCircle2,
  Clock,
  Gauge,
  Loader2,
  MapPin,
  ScrollText,
  XCircle,
} from 'lucide-react';
import {
  formatMissionRewardsSummary,
  parseJsonSafe,
  UPCOMING_VEHICLES_PREVIEW,
} from '@/features/character/model/refugeVisuals';
import type {
  ActiveMissionReport,
  CharacterActivityItem,
  CharacterActivityResultData,
} from '@/features/character/types/characterDetail';
import { cn } from '@/shared/lib/cn';
import { AlertBanner } from '@/shared/ui/AlertBanner';
import { Badge } from '@/shared/ui/Badge';

type MobilityLogTab = 'log' | 'garage';

export interface RefugeMobilityLogModalProps {
  open: boolean;
  onClose: () => void;
  activities: CharacterActivityItem[];
  isLoadingActivities: boolean;
}

const VEHICLE_ICONS = {
  bike: Bike,
  moto: Gauge,
  car: Car,
} as const;

export function RefugeMobilityLogModal({
  open,
  onClose,
  activities,
  isLoadingActivities,
}: RefugeMobilityLogModalProps) {
  const [tab, setTab] = useState<MobilityLogTab>('log');

  if (!open) return null;

  return (
    <div className="space-y-4 py-1">
      {/* Cabeçalho inline padrão Arsenal */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-parchment-muted hover:text-gold-bright transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao Refúgio
          </button>
          <h1 className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-wide text-gold-bright">
            Diário Operacional &amp; Garagem
          </h1>
          <p className="font-sans text-xs text-parchment-muted">
            Registros reais das suas incursões em Nocturna e prévia da frota de mobilidade.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="Diário e Garagem"
          className="grid grid-cols-2 gap-1.5 rounded-xl border border-lead bg-obsidian p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'log'}
            onClick={() => setTab('log')}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
              tab === 'log'
                ? 'bg-blood text-white'
                : 'text-parchment-muted hover:text-gold-bright',
            )}
          >
            <ScrollText className="h-3.5 w-3.5" />
            Diário Operacional ({activities.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'garage'}
            onClick={() => setTab('garage')}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-serif text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer',
              tab === 'garage'
                ? 'bg-blood text-white'
                : 'text-parchment-muted hover:text-gold-bright',
            )}
          >
            <Car className="h-3.5 w-3.5" />
            Garagem (Em Breve)
          </button>
        </div>

        {tab === 'log' && (
          <div className="space-y-3">
            {isLoadingActivities ? (
              <div className="flex items-center justify-center py-10 gap-2 font-mono text-xs text-parchment-muted">
                <Loader2 className="h-4 w-4 animate-spin text-gold-bright" />
                Consultando crônicas recentes...
              </div>
            ) : activities.length === 0 ? (
              <div className="rounded-xl border border-lead bg-obsidian/75 p-8 text-center space-y-2">
                <BookOpen className="mx-auto h-6 w-6 text-parchment-muted" />
                <p className="font-serif text-sm font-bold text-parchment">
                  Nenhum registro recente
                </p>
                <p className="font-sans text-xs text-parchment-muted">
                  Conclua Operações AFK ou Crônicas Solo para registrar o histórico deste
                  Membro.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activities.map((item) => {
                  const result = parseJsonSafe<CharacterActivityResultData>(
                    item.resultData,
                    {},
                  );
                  const report = parseJsonSafe<ActiveMissionReport | null>(
                    result.report,
                    null,
                  );
                  const rewardChips = formatMissionRewardsSummary(
                    result.rewards ?? item.mission?.rewards,
                  );
                  const title =
                    result.title ??
                    item.mission?.title ??
                    (item.activityType === 'STORY_ADVENTURE'
                      ? 'Crônica Narrativa'
                      : 'Operação Tática');
                  const isSuccess = result.success !== false;
                  const formattedDate = new Date(item.createdAt).toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-lead bg-obsidian/85 p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {isSuccess ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                            )}
                            <h4 className="font-serif text-sm font-bold text-parchment truncate">
                              {title}
                            </h4>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-parchment-muted">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formattedDate}
                            </span>
                            {item.mission?.Location?.name && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {item.mission.Location.name}
                              </span>
                            )}
                          </div>
                        </div>

                        <Badge variant={isSuccess ? 'emerald' : 'blood'}>
                          {isSuccess ? 'Êxito' : 'Falha'}
                        </Badge>
                      </div>

                      {report?.finalChanges && report.finalChanges.length > 0 ? (
                        <ul className="space-y-0.5 font-sans text-xs text-parchment-warm">
                          {report.finalChanges.map((change, idx) => (
                            <li key={idx}>{change}</li>
                          ))}
                        </ul>
                      ) : rewardChips.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {rewardChips.map((chip) => (
                            <Badge key={chip} variant="gold">
                              {chip}
                            </Badge>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'garage' && (
          <div className="space-y-4">
            <AlertBanner variant="info" title="Disponível na Fase de Expansão do Back-end">
              A Garagem de Nocturna será integrada diretamente ao sistema de trânsito entre
              distritos. Abaixo está a prévia dos veículos planejados.
            </AlertBanner>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {UPCOMING_VEHICLES_PREVIEW.map((vehicle) => {
                const Icon = VEHICLE_ICONS[vehicle.id];
                return (
                  <div
                    key={vehicle.id}
                    className="flex flex-col justify-between rounded-xl border border-lead bg-obsidian/80 p-4 space-y-3 opacity-85"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold-antique/35 bg-charcoal text-gold-bright">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <Badge variant="muted">Em Breve</Badge>
                      </div>

                      <h4 className="mt-3 font-serif text-sm font-bold text-parchment">
                        {vehicle.name}
                      </h4>
                      <span className="mt-0.5 block font-mono text-[11px] text-cyan-300">
                        {vehicle.speedLabel} • {vehicle.tag}
                      </span>
                      <p className="mt-2 font-sans text-xs text-parchment-muted leading-relaxed">
                        {vehicle.summary}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-lead/60 font-mono text-[10px] uppercase tracking-wider text-parchment-muted">
                      Disponível na Fase de Expansão do Back-end
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
