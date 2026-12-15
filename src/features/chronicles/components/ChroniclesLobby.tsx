import { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { getAdventureCoverFallback } from '@/features/chronicles/model/storyMedia';
import type { StoryAdventureSummary } from '@/features/chronicles/types/story';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export interface ChroniclesLobbyProps {
  adventures: StoryAdventureSummary[];
  isLoading: boolean;
  resettingId: string | null;
  onSelectAdventure: (adventureId: string) => void;
  onResetAdventure: (adventureId: string) => void;
}

export function ChroniclesLobby({
  adventures,
  isLoading,
  resettingId,
  onSelectAdventure,
  onResetAdventure,
}: ChroniclesLobbyProps) {
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);

  const getAct1Chapter = (title: string): number | null => {
    const match = title.match(/Ato\s*I\s*[—-]\s*Cap\.\s*(\d+)/i);
    return match ? Number(match[1]) : null;
  };

  const orderedAdventures = [...adventures].sort((a, b) => {
    const capA = getAct1Chapter(a.title);
    const capB = getAct1Chapter(b.title);
    if (capA !== null && capB !== null) return capA - capB;
    if (capA !== null) return -1;
    if (capB !== null) return 1;
    return 0;
  });

  const completedCount = adventures.filter((a) => a.completionCount > 0 || a.isCompleted).length;

  return (
    <div className="space-y-6 pb-28">
      {/* Cabeçalho editorial */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-lead/80 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="gold" className="gap-1.5">
              <BookOpen className="h-3 w-3" />
              Livro-Jogo V5
            </Badge>
            <Badge variant="muted" className="gap-1.5">
              <Sparkles className="h-3 w-3 text-gold-bright" />
              {adventures.length} {adventures.length === 1 ? 'Crônica' : 'Crônicas'} Disponíveis
            </Badge>
            {completedCount > 0 && (
              <Badge variant="emerald" className="gap-1.5">
                <CheckCircle2 className="h-3 w-3" />
                {completedCount} Concluída{completedCount > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
          <h1 className="font-decorative text-2xl sm:text-3xl font-bold tracking-wide text-gold-bright">
            Crônicas Narrativas de Nocturna
          </h1>
          <p className="mt-1.5 max-w-2xl font-lore text-sm sm:text-base text-parchment-muted">
            Capítulos interativos em estilo Visual Novel com testes reais da sua ficha V5,
            Dados de Fome e consequências permanentes para a sua noite.
          </p>
        </div>
      </div>

      {/* Estado de carregamento */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[0, 1].map((idx) => (
            <Card key={idx} className="h-72 animate-pulse bg-charcoal/70 border-lead/70">
              <div className="h-full flex flex-col justify-end gap-3 p-6">
                <div className="h-5 w-40 rounded bg-lead/60" />
                <div className="h-7 w-3/4 rounded bg-lead/70" />
                <div className="h-4 w-full rounded bg-lead/50" />
                <div className="h-10 w-44 rounded bg-lead/60 mt-2" />
              </div>
            </Card>
          ))}
        </div>
      ) : adventures.length === 0 ? (
        <Card className="p-10 text-center border-lead/80 bg-charcoal/80">
          <BookOpen className="h-10 w-10 text-gold-antique/60 mx-auto mb-3" />
          <h2 className="font-decorative text-lg text-gold-bright">
            Nenhuma Crônica Publicada
          </h2>
          <p className="mt-2 font-sans text-sm text-parchment-muted max-w-md mx-auto">
            Os capítulos solo de Nocturna aparecerão aqui assim que o Narrador liberar novas
            histórias para a cidade.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {orderedAdventures.map((adv, index) => {
            const act1Chapter = getAct1Chapter(adv.title);
            const coverSrc = getAdventureCoverFallback(index, adv.title);
            const isLimitReached = Boolean(
              adv.maxCompletions && adv.completionCount >= adv.maxCompletions,
            );
            const isExclusiveLocked = Boolean(adv.lockedByExclusiveGroup);
            const isStartDisabled = isLimitReached || isExclusiveLocked;
            const isResetting = resettingId === adv.id;
            const isConfirmingReset = confirmResetId === adv.id;

            return (
              <article
                key={adv.id}
                className={cn(
                  'group relative overflow-hidden rounded-2xl border bg-charcoal transition-all duration-300',
                  adv.hasActiveProgress
                    ? 'border-gold-antique/55 shadow-[0_12px_40px_-14px_rgba(201,168,76,0.3)]'
                    : 'border-lead hover:border-gold-antique/45',
                )}
              >
                {/* Capa atmosférica com degradê */}
                <div className="relative h-44 sm:h-48 overflow-hidden bg-obsidian">
                  <img
                    src={coverSrc}
                    alt={adv.title}
                    className="h-full w-full object-cover object-center opacity-70 transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/65 to-obsidian/35"
                    aria-hidden="true"
                  />

                  {/* Badges superiores */}
                  <div className="absolute top-3.5 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {act1Chapter !== null && (
                        <Badge
                          variant="gold"
                          className="gap-1 bg-obsidian/95 text-gold-bright border-gold-antique/60 font-bold backdrop-blur-sm"
                        >
                          Ato I • Capítulo {act1Chapter}
                        </Badge>
                      )}
                      {adv.hasActiveProgress ? (
                        <Badge variant="gold" className="gap-1 bg-obsidian/85 backdrop-blur-sm">
                          <Clock className="h-3 w-3" />
                          Em Andamento
                        </Badge>
                      ) : isExclusiveLocked ? (
                        <Badge variant="muted" className="gap-1 bg-obsidian/85 backdrop-blur-sm">
                          <Lock className="h-3 w-3" />
                          Caminho Fechado
                        </Badge>
                      ) : isLimitReached ? (
                        <Badge variant="muted" className="gap-1 bg-obsidian/85 backdrop-blur-sm">
                          <Lock className="h-3 w-3" />
                          Limite Atingido
                        </Badge>
                      ) : adv.completionCount > 0 ? (
                        <Badge
                          variant="emerald"
                          className="gap-1 bg-obsidian/85 backdrop-blur-sm"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Concluída {adv.completionCount}x
                        </Badge>
                      ) : (
                        <Badge variant="blood" className="gap-1 bg-obsidian/85 backdrop-blur-sm">
                          <Sparkles className="h-3 w-3" />
                          Nova
                        </Badge>
                      )}

                      {adv.exclusiveGroup &&
                        !isExclusiveLocked &&
                        !adv.hasActiveProgress &&
                        adv.completionCount === 0 && (
                          <Badge variant="gold" className="gap-1 bg-obsidian/85 backdrop-blur-sm">
                            Escolha Exclusiva
                          </Badge>
                        )}

                      {adv.completionCount > 0 && adv.hasActiveProgress && (
                        <Badge
                          variant="emerald"
                          className="gap-1 bg-obsidian/85 backdrop-blur-sm"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {adv.completionCount}x
                        </Badge>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-full border border-lead/80 bg-obsidian/85 px-2.5 py-0.5 font-mono text-[11px] text-parchment-muted backdrop-blur-sm">
                      <Layers className="h-3 w-3 text-gold-antique" />
                      {adv.totalNodes} {adv.totalNodes === 1 ? 'cena' : 'cenas'}
                    </span>
                  </div>

                  {/* Título sobre a base da capa */}
                  <div className="absolute bottom-3 left-5 right-5">
                    <h2 className="font-decorative text-xl sm:text-2xl font-bold text-gold-bright drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                      {adv.title}
                    </h2>
                  </div>
                </div>

                {/* Corpo e ações */}
                <div className="flex flex-col justify-between gap-5 p-5 pt-3">
                  <p className="font-lore text-sm sm:text-[15px] leading-relaxed text-parchment/90 line-clamp-3">
                    {adv.description}
                  </p>

                  {isExclusiveLocked && (
                    <p className="rounded-lg border border-lead/80 bg-obsidian/70 px-3 py-2 font-sans text-xs text-parchment-muted">
                      Bloqueada: você escolheu &ldquo;{adv.exclusiveConflictTitle || 'outra crônica deste arco'}&rdquo;.
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-lead/60">
                    {adv.hasActiveProgress ? (
                      <Button
                        variant="gold"
                        size="md"
                        onClick={() => onSelectAdventure(adv.id)}
                        className="flex-1 sm:flex-none"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        Continuar Crônica
                      </Button>
                    ) : (
                      <Button
                        variant={isStartDisabled ? 'outline' : 'blood'}
                        size="md"
                        disabled={isStartDisabled}
                        onClick={() => onSelectAdventure(adv.id)}
                        className="flex-1 sm:flex-none"
                      >
                        <BookOpen className="h-4 w-4" />
                        {isExclusiveLocked
                          ? 'Bloqueada por Escolha'
                          : isLimitReached
                            ? 'Crônica Encerrada'
                            : 'Iniciar Crônica'}
                      </Button>
                    )}

                    {adv.hasActiveProgress && (
                      <div className="flex items-center gap-2">
                        {isConfirmingReset ? (
                          <div className="flex items-center gap-1.5 rounded-lg border border-blood-neon/40 bg-obsidian/90 px-2.5 py-1">
                            <span className="font-sans text-[11px] text-parchment-muted">
                              Reiniciar?
                            </span>
                            <button
                              type="button"
                              disabled={isResetting}
                              onClick={() => {
                                setConfirmResetId(null);
                                onResetAdventure(adv.id);
                              }}
                              className="font-mono text-[11px] font-semibold text-blood-neon hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {isResetting ? '...' : 'Sim'}
                            </button>
                            <span className="text-lead">•</span>
                            <button
                              type="button"
                              disabled={isResetting}
                              onClick={() => setConfirmResetId(null)}
                              className="font-mono text-[11px] text-parchment-muted hover:text-parchment cursor-pointer"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isResetting}
                            onClick={() => setConfirmResetId(adv.id)}
                            className="text-parchment-muted hover:text-parchment"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reiniciar
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
