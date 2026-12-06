import { useMemo } from 'react';
import {
  CheckCircle2,
  Dices,
  Loader2,
  Shield,
  Sun,
  Users,
  XCircle,
} from 'lucide-react';
import {
  extractHavenRetainers,
  RETAINER_CATALOG,
} from '@/features/character/model/refugeVisuals';
import type {
  ActiveMissionTimelineStep,
  CharacterDetail,
} from '@/features/character/types/characterDetail';
import { getD10ChipTone } from '@/features/missions/model/missionHelpers';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';

export interface MissionCurrentActionBannerProps {
  step: ActiveMissionTimelineStep | null;
  character: CharacterDetail;
  isPausedBySun?: boolean;
  isReadyToResolve?: boolean;
}

export function MissionCurrentActionBanner({
  step,
  character,
  isPausedBySun = false,
  isReadyToResolve = false,
}: MissionCurrentActionBannerProps) {
  const equippedItems = useMemo(
    () => (character.CharacterVampireEquipments ?? []).filter((e) => e.equipped),
    [character.CharacterVampireEquipments],
  );

  const retainerNames = useMemo(() => {
    const ids = extractHavenRetainers(character.Haven);
    return ids.map((id) => RETAINER_CATALOG.find((r) => r.id === id)?.name ?? id);
  }, [character.Haven]);

  const isCompleted = step?.status === 'COMPLETED';
  const isInProgress = step?.status === 'IN_PROGRESS';
  const isFrozen = step?.status === 'FROZEN_SUN' || isPausedBySun;

  return (
    <section className="rounded-2xl border border-gold-antique/35 bg-obsidian/90 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="space-y-2 flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-serif text-xs font-bold uppercase tracking-wider text-gold-bright">
            Ação Atual no Cenário
          </span>

          {isFrozen ? (
            <Badge variant="blood">
              <Sun className="h-3 w-3" aria-hidden="true" />
              Congelada pelo Sol
            </Badge>
          ) : isCompleted ? (
            <Badge variant={step.passed ? 'emerald' : 'blood'}>
              {step.passed ? (
                <>
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  SUCESSO ({step.successes ?? 0}{' '}
                  {(step.successes ?? 0) === 1 ? 'sucesso' : 'sucessos'})
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3" aria-hidden="true" />
                  FALHA ({step.successes ?? 0}{' '}
                  {(step.successes ?? 0) === 1 ? 'sucesso' : 'sucessos'})
                </>
              )}
            </Badge>
          ) : isReadyToResolve ? (
            <Badge variant="emerald">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Pronta para Coleta
            </Badge>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/45 bg-cyan-950/45 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-200">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              {isInProgress ? 'Atuando nas Sombras...' : 'Em Execução'}
            </span>
          )}

          {isCompleted && step?.outcomeBadge && (
            <Badge variant={step.passed ? 'gold' : 'blood'}>
              {step.outcomeBadge}
            </Badge>
          )}
        </div>

        <p className="font-sans text-xs sm:text-sm text-parchment-warm leading-relaxed">
          {step ? (
            <>
              <strong className="text-parchment">
                #{step.order} {step.actionName}
              </strong>
              {step.narrative ? ` — ${step.narrative}` : ''}
            </>
          ) : (
            'Avançando pelas ruas noturnas de Nocturna...'
          )}
        </p>

        {/* Dados D10 reais ou Pool preparada */}
        {step && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {step.pool && (
              <span className="inline-flex items-center gap-1 rounded-md border border-lead bg-charcoal/85 px-2 py-1 font-mono text-[10.5px] text-gold-antique">
                <Dices className="h-3.5 w-3.5" aria-hidden="true" />
                {step.pool}
                {typeof step.difficulty === 'number' && ` · Dif. ${step.difficulty}`}
              </span>
            )}

            {Array.isArray(step.rolls) && step.rolls.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {step.rolls.map((die, idx) => {
                  const tone = getD10ChipTone(die, step.difficulty ?? 6);
                  return (
                    <span
                      key={`${step.order}-die-${idx}`}
                      title={
                        tone === 'crit'
                          ? 'Crítico (10)'
                          : tone === 'success'
                            ? `Sucesso (${die})`
                            : tone === 'botch'
                              ? 'Falha Crítica (1)'
                              : `Falha (${die})`
                      }
                      className={cn(
                        'inline-flex h-7 w-7 items-center justify-center rounded-md border font-mono text-xs font-bold',
                        tone === 'crit' &&
                          'border-gold-bright bg-gold-antique/25 text-gold-bright shadow-[0_0_10px_rgba(212,175,55,0.45)]',
                        tone === 'success' &&
                          'border-emerald-500/60 bg-emerald-950/60 text-emerald-300',
                        tone === 'botch' &&
                          'border-red-600/75 bg-blood-deep/80 text-red-300',
                        tone === 'fail' && 'border-lead bg-charcoal text-parchment-muted',
                      )}
                    >
                      {die}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Carga Tática Compacta (Suporte em Campo) */}
      <div className="lg:w-[270px] shrink-0 rounded-xl border border-lead/80 bg-charcoal/65 p-3 space-y-2">
        <span className="block font-mono text-[9.5px] font-bold uppercase tracking-widest text-gold-antique">
          Suporte em Campo
        </span>
        <div className="flex flex-wrap gap-1.5">
          {equippedItems.map((eq) => (
            <span
              key={eq.definitionEquipmentId}
              className="inline-flex items-center gap-1 rounded border border-gold-antique/35 bg-obsidian/85 px-2 py-0.5 font-sans text-[10.5px] text-parchment"
            >
              <Shield className="h-2.5 w-2.5 text-gold-bright" aria-hidden="true" />
              {eq.DefinitionEquipment?.name ?? 'Item'}
            </span>
          ))}
          {retainerNames.map((name) => (
            <span
              key={name}
              className="inline-flex items-center gap-1 rounded border border-cyan-500/35 bg-cyan-950/35 px-2 py-0.5 font-sans text-[10.5px] text-cyan-100"
            >
              <Users className="h-2.5 w-2.5 text-cyan-300" aria-hidden="true" />
              {name}
            </span>
          ))}
          {equippedItems.length === 0 && retainerNames.length === 0 && (
            <span className="font-sans text-[11px] text-parchment-muted italic">
              Sem armas equipadas ou lacaios contratados.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
