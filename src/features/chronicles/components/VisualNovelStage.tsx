import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Coins,
  Dices,
  Droplets,
  Flame,
  Loader2,
  RotateCcw,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type { CharacterDetail } from '@/features/character/types/characterDetail';
import {
  resolveStoryAssetUrl,
  STORY_STAGE_FALLBACK_BG,
} from '@/features/chronicles/model/storyMedia';
import type {
  StoryAdventureSummary,
  StoryNode,
  StoryRewards,
} from '@/features/chronicles/types/story';
import { estimateCharacterPool } from '@/features/missions/model/missionHelpers';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button, buttonVariants } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export interface VisualNovelStageProps {
  characterId: string;
  character: CharacterDetail | null;
  adventure: StoryAdventureSummary;
  currentNode: StoryNode;
  lastRewards: StoryRewards | null;
  isSubmittingChoice: boolean;
  isResetting: boolean;
  onBackToLobby: () => void;
  onChoose: (choiceId: string) => void;
  onReset: () => void;
}

export function VisualNovelStage({
  characterId,
  character,
  adventure,
  currentNode,
  lastRewards,
  isSubmittingChoice,
  isResetting,
  onBackToLobby,
  onChoose,
  onReset,
}: VisualNovelStageProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [leftFailed, setLeftFailed] = useState(false);
  const [rightFailed, setRightFailed] = useState(false);

  useEffect(() => {
    setBgFailed(false);
    setLeftFailed(false);
    setRightFailed(false);
  }, [
    currentNode.id,
    currentNode.backgroundImageUrl,
    currentNode.leftCharacterImageUrl,
    currentNode.rightCharacterImageUrl,
  ]);

  const rawBg = resolveStoryAssetUrl(currentNode.backgroundImageUrl);
  const bgUrl = !bgFailed && rawBg ? rawBg : STORY_STAGE_FALLBACK_BG;

  const leftSprite = !leftFailed
    ? resolveStoryAssetUrl(currentNode.leftCharacterImageUrl)
    : null;
  const rightSprite = !rightFailed
    ? resolveStoryAssetUrl(currentNode.rightCharacterImageUrl)
    : null;

  const hunger = Math.max(0, Math.min(5, character?.hunger ?? 1));
  const speakerNorm = (currentNode.speakerName ?? '').trim().toLowerCase();
  const isNarrator = !speakerNorm || speakerNorm === 'narrador';

  const hasRewards = Boolean(
    lastRewards &&
      ((lastRewards.exp ?? 0) !== 0 ||
        (lastRewards.money ?? 0) !== 0 ||
        (lastRewards.hunger ?? 0) !== 0),
  );

  return (
    <div className="space-y-4">
      {/* Barra Superior da Crônica */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lead bg-charcoal/90 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="outline" size="sm" onClick={onBackToLobby}>
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Voltar às Crônicas</span>
            <span className="sm:hidden">Voltar</span>
          </Button>
          <div className="min-w-0">
            <span className="block font-mono text-[10px] uppercase tracking-widest text-gold-antique">
              Crônica em Cena
            </span>
            <h1 className="truncate font-decorative text-base sm:text-lg font-bold text-gold-bright">
              {adventure.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Indicador de Fome V5 */}
          <div
            className="inline-flex items-center gap-2 rounded-xl border border-blood-neon/40 bg-obsidian/90 px-3 py-1.5"
            title="Sua Fome atual define quantos dados da parada serão Dados de Fome vermelhos nos testes da crônica."
          >
            <Droplets className="h-4 w-4 text-blood-neon" />
            <div className="leading-tight">
              <span className="block font-mono text-[11px] font-semibold text-parchment">
                Fome {hunger}/5
              </span>
              <span className="hidden md:block font-sans text-[10px] text-parchment-muted">
                Define Dados de Fome vermelhos
              </span>
            </div>
          </div>

          {/* Botão Reiniciar com confirmação rápida */}
          {confirmReset ? (
            <div className="flex items-center gap-2 rounded-xl border border-blood-neon/50 bg-obsidian px-3 py-1.5">
              <span className="font-sans text-xs text-parchment-muted">Reiniciar cena?</span>
              <button
                type="button"
                disabled={isResetting}
                onClick={() => {
                  setConfirmReset(false);
                  onReset();
                }}
                className="font-mono text-xs font-semibold text-blood-neon hover:underline cursor-pointer disabled:opacity-50"
              >
                {isResetting ? '...' : 'Confirmar'}
              </button>
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setConfirmReset(false)}
                className="font-mono text-xs text-parchment-muted hover:text-parchment cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              disabled={isResetting || isSubmittingChoice}
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar
            </Button>
          )}
        </div>
      </div>

      {/* Palco Visual Novel Cinemático */}
      <div className="overflow-hidden rounded-2xl border border-gold-antique/35 bg-obsidian shadow-[0_24px_70px_-15px_rgba(0,0,0,0.95)]">
        {/* Área Visual Principal (Widescreen) */}
        <div className="relative aspect-[16/9] min-h-[240px] max-h-[440px] w-full overflow-hidden bg-obsidian">
          <AnimatePresence mode="wait">
            <motion.img
              key={bgUrl}
              src={bgUrl}
              alt={adventure.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              onError={() => {
                if (!bgFailed) setBgFailed(true);
              }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </AnimatePresence>

          {/* Vinheta escura cinematográfica */}
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(10,10,14,0.88)_100%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-obsidian via-obsidian/65 to-transparent"
            aria-hidden="true"
          />

          {/* Sprites de Personagens (Esquerda e Direita) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-4 sm:px-10">
            <div className="flex w-[42%] max-w-[280px] justify-start">
              {leftSprite && (
                <motion.img
                  key={`left-${leftSprite}`}
                  src={leftSprite}
                  alt="Personagem à esquerda"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: isNarrator ? 0.85 : 1, x: 0 }}
                  transition={{ duration: 0.35 }}
                  onError={() => setLeftFailed(true)}
                  className="max-h-[220px] sm:max-h-[340px] w-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)]"
                />
              )}
            </div>

            <div className="flex w-[42%] max-w-[280px] justify-end">
              {rightSprite && (
                <motion.img
                  key={`right-${rightSprite}`}
                  src={rightSprite}
                  alt="Personagem à direita"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: isNarrator ? 0.85 : 1, x: 0 }}
                  transition={{ duration: 0.35 }}
                  onError={() => setRightFailed(true)}
                  className="max-h-[220px] sm:max-h-[340px] w-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.9)]"
                />
              )}
            </div>
          </div>
        </div>

        {/* Caixa de Narrativa & Escolhas */}
        <div className="relative border-t border-gold-antique/25 bg-gradient-to-b from-charcoal to-obsidian p-5 sm:p-8">
          {/* Plaqueta do Orador */}
          {currentNode.speakerName && (
            <div className="-mt-10 mb-4 inline-flex items-center gap-2 rounded-xl border border-gold-antique/60 bg-obsidian/95 px-4 py-1.5 shadow-lg">
              <Sparkles className="h-3.5 w-3.5 text-gold-bright" />
              <span className="font-decorative text-xs sm:text-sm font-bold tracking-wider text-gold-bright uppercase">
                {currentNode.speakerName}
              </span>
            </div>
          )}

          {/* Texto Narrativo */}
          <motion.div
            key={currentNode.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="font-lore text-base sm:text-lg leading-relaxed text-parchment whitespace-pre-line"
          >
            {currentNode.narrativeText}
          </motion.div>

          {/* Escolhas ou Card de Desfecho Épico */}
          {!currentNode.isEnding ? (
            <div className="mt-7 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-parchment-muted">
                  Sua Decisão
                </span>
                {isSubmittingChoice && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-gold-bright">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Processando destino...
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3">
                {currentNode.choices.map((choice) => {
                  const hasTest = Boolean(choice.attributeReq || choice.skillReq);
                  const difficulty = choice.difficulty ?? 1;
                  const pool = hasTest
                    ? estimateCharacterPool(character, choice.attributeReq, choice.skillReq)
                    : null;
                  const totalDice = pool ? Math.max(1, pool.totalDice) : 0;
                  const hungerDiceCount = pool ? Math.min(hunger, totalDice) : 0;
                  const regularDiceCount = pool ? Math.max(0, totalDice - hungerDiceCount) : 0;

                  const isBloodStyle = choice.customStyle === 'blood';

                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={isSubmittingChoice || isResetting}
                      onClick={() => onChoose(choice.id)}
                      className={cn(
                        'group w-full rounded-xl border p-4 text-left transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
                        isBloodStyle
                          ? 'border-blood-neon/50 bg-blood-dark/25 hover:border-blood-neon hover:bg-blood-dark/45'
                          : 'border-lead bg-obsidian/80 hover:border-gold-antique/70 hover:bg-charcoal-light/80',
                      )}
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <span className="font-sans text-sm sm:text-base font-medium text-parchment group-hover:text-gold-bright transition-colors">
                          {choice.choiceText}
                        </span>

                        {hasTest && pool && (
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Badge variant="gold" className="gap-1.5">
                              <Dices className="h-3 w-3" />
                              {[choice.attributeReq, choice.skillReq].filter(Boolean).join(' + ')}
                              {' • '}Dif. {difficulty}
                            </Badge>
                            <span
                              className="inline-flex items-center gap-1.5 rounded-full border border-lead bg-charcoal px-2.5 py-0.5 font-mono text-[11px]"
                              title={`Sua parada estimada: ${totalDice}d10 (${regularDiceCount} normais + ${hungerDiceCount} Dados de Fome)`}
                            >
                              <span className="text-parchment">{regularDiceCount}⚫</span>
                              {hungerDiceCount > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-blood-neon font-semibold">
                                  {hungerDiceCount}
                                  <Flame className="h-3 w-3" />
                                </span>
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Card de Desfecho Épico */
            <Card className="mt-7 border-gold-antique/55 bg-gradient-to-br from-charcoal-light via-charcoal to-obsidian p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="gold" className="gap-1.5">
                    <Award className="h-3.5 w-3.5" />
                    Desfecho da Crônica
                  </Badge>
                  <span className="font-mono text-xs text-parchment-muted">
                    Capítulo Concluído
                  </span>
                </div>

                <div>
                  <h2 className="font-decorative text-xl font-bold text-gold-bright">
                    O Ecos da Noite Foram Selados
                  </h2>
                  <p className="mt-1 font-lore text-sm text-parchment-muted">
                    Suas escolhas moldaram esta passagem em Nocturna e atualizaram sua ficha.
                  </p>
                </div>

                {hasRewards && lastRewards && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {(lastRewards.exp ?? 0) !== 0 && (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-gold-antique/45 bg-obsidian/90 px-3.5 py-2">
                        <Sparkles className="h-4 w-4 text-gold-bright" />
                        <span className="font-mono text-sm font-bold text-gold-bright">
                          {(lastRewards.exp ?? 0) > 0 ? `+${lastRewards.exp}` : lastRewards.exp} XP
                        </span>
                      </div>
                    )}
                    {(lastRewards.money ?? 0) !== 0 && (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-obsidian/90 px-3.5 py-2">
                        <Coins className="h-4 w-4 text-emerald-300" />
                        <span className="font-mono text-sm font-bold text-emerald-300">
                          {(lastRewards.money ?? 0) > 0
                            ? `+R$ ${lastRewards.money}`
                            : `R$ ${lastRewards.money}`}
                        </span>
                      </div>
                    )}
                    {(lastRewards.hunger ?? 0) !== 0 && (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-blood-neon/45 bg-obsidian/90 px-3.5 py-2">
                        <Droplets className="h-4 w-4 text-blood-neon" />
                        <span className="font-mono text-sm font-bold text-parchment">
                          {(lastRewards.hunger ?? 0) > 0
                            ? `+${lastRewards.hunger}`
                            : lastRewards.hunger}{' '}
                          Fome
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-lead/70">
                  <Button variant="outline" size="md" onClick={onBackToLobby}>
                    <BookOpen className="h-4 w-4" />
                    Voltar às Crônicas
                  </Button>
                  <Link
                    to={`/personagem/${characterId}/ficha`}
                    className={buttonVariants({ variant: 'gold', size: 'md' })}
                  >
                    <UserCheck className="h-4 w-4" />
                    Gastar XP na Ficha
                  </Link>
                  <Button
                    variant="blood"
                    size="md"
                    disabled={isResetting}
                    onClick={onReset}
                  >
                    <RotateCcw className="h-4 w-4" />
                    Rejogar Crônica
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
