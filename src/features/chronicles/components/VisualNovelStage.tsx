import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Coins,
  Dices,
  Droplets,
  History,
  Loader2,
  RotateCcw,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type { CharacterDetail } from '@/features/character/types/characterDetail';
import { ChronicleWeatherOverlay } from '@/features/chronicles/components/ChronicleWeatherOverlay';
import { calculateExactV5Chance } from '@/features/chronicles/model/chronicleProbability';
import { mapStoryNodeToStageScene } from '@/features/chronicles/model/chronicleStageMapper';
import {
  resolveChronicleBackdropImage,
  resolveChroniclePlayerPortrait,
  resolveChronicleRightLabel,
  resolveChronicleRightPortrait,
} from '@/features/chronicles/model/storyMedia';
import type {
  StoryAdventureSummary,
  StoryChoice,
  StoryNode,
  StoryRewards,
} from '@/features/chronicles/types/story';
import { estimateCharacterPool } from '@/features/missions/model/missionHelpers';
import { cn } from '@/shared/lib/cn';

export interface ChronicleHistoryEntry {
  nodeId: string;
  speakerName: string;
  narrativeText: string;
  chosenText?: string;
}

export interface VisualNovelStageProps {
  characterId: string;
  character: CharacterDetail | null;
  adventure: StoryAdventureSummary;
  currentNode: StoryNode;
  lastRewards: StoryRewards | null;
  sceneHistory?: ChronicleHistoryEntry[];
  isSubmittingChoice: boolean;
  isResetting: boolean;
  onBackToLobby: () => void;
  onChoose: (choiceId: string) => void;
  onReset: () => void;
}

const CHAMFER_CLIP =
  'polygon(16px 0, calc(100% - 16px) 0, 100% 50%, calc(100% - 16px) 100%, 16px 100%, 0 50%)';

function GothicCornerOrnaments() {
  const corners = [
    'top-[-1px] left-[-1px]',
    'top-[-1px] right-[-1px] -scale-x-100',
    'bottom-[-1px] left-[-1px] -scale-y-100',
    'bottom-[-1px] right-[-1px] -scale-100',
  ];

  return (
    <>
      {corners.map((posClass, idx) => (
        <svg
          key={idx}
          aria-hidden="true"
          viewBox="0 0 28 28"
          fill="none"
          className={cn(
            'pointer-events-none absolute z-[4] h-6 w-6 text-[rgba(190,196,208,0.65)]',
            posClass,
          )}
        >
          <path
            d="M2 24V6C2 3.8 3.8 2 6 2H24M6 12C6 8.5 8.5 6 12 6M2 2L9 9"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="9.5" cy="9.5" r="1.4" fill="currentColor" />
        </svg>
      ))}
    </>
  );
}

function isPredatorChoice(choice: StoryChoice | null | undefined): boolean {
  if (!choice) return false;
  if (choice.customStyle === 'blood') return true;
  if (
    choice.theme?.actionType === 'feeding' ||
    choice.theme?.actionType === 'combat'
  ) {
    return true;
  }
  const upper = choice.choiceText.trim().toUpperCase();
  if (
    upper.startsWith('[PREDADOR]') ||
    upper.startsWith('[COMBATE]') ||
    upper.startsWith('[INTIMIDAR]')
  ) {
    return true;
  }
  const combined = `${choice.skillReq ?? ''} ${choice.choiceText}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return (
    combined.includes('mord') ||
    combined.includes('sangue') ||
    combined.includes('aliment') ||
    combined.includes('predador') ||
    combined.includes('briga') ||
    combined.includes('atac') ||
    combined.includes('combate')
  );
}

function parseChoiceTag(text: string): { tag: string | null; body: string } {
  const match = text.trim().match(/^(\[[^\]]+\])\s*(.*)$/);
  if (!match) return { tag: null, body: text };
  return { tag: match[1], body: match[2] };
}

interface ParsedNarrativeBlock {
  speaker: string | null;
  text: string;
}

function parseNarrativeParagraphs(
  narrativeText: string,
  defaultSpeaker: string,
): ParsedNarrativeBlock[] {
  const lines = narrativeText
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length <= 1) {
    return [{ speaker: defaultSpeaker, text: narrativeText.trim() }];
  }

  return lines.map((line, idx) => {
    const dialogMatch = line.match(/^([A-ZÀ-Ú0-9\s]{2,26}):\s+(.+)$/);
    if (dialogMatch) {
      return {
        speaker: dialogMatch[1].trim(),
        text: dialogMatch[2].trim(),
      };
    }
    return {
      speaker: idx === 0 ? defaultSpeaker : null,
      text: line,
    };
  });
}

export function VisualNovelStage({
  characterId,
  character,
  adventure,
  currentNode,
  lastRewards,
  sceneHistory = [],
  isSubmittingChoice,
  isResetting,
  onBackToLobby,
  onChoose,
  onReset,
}: VisualNovelStageProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [hoveredChoiceId, setHoveredChoiceId] = useState<string | null>(null);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);

  const hunger = Math.max(0, Math.min(5, character?.hunger ?? 1));

  const activeChoice = useMemo(
    () =>
      currentNode.choices.find(
        (c) => c.id === (isSubmittingChoice ? selectedChoiceId : hoveredChoiceId),
      ) ?? null,
    [currentNode.choices, hoveredChoiceId, isSubmittingChoice, selectedChoiceId],
  );

  const scene = useMemo(
    () =>
      mapStoryNodeToStageScene(
        currentNode,
        adventure.title,
        character?.name,
        activeChoice,
      ),
    [currentNode, adventure.title, character?.name, activeChoice],
  );

  const backdropSrc = useMemo(
    () => resolveChronicleBackdropImage(currentNode, scene),
    [currentNode, scene],
  );

  const playerPortraitSrc = useMemo(
    () => resolveChroniclePlayerPortrait(character),
    [character],
  );

  const rightPortraitSrc = useMemo(
    () => resolveChronicleRightPortrait(currentNode, scene),
    [currentNode, scene],
  );

  const rightLabel = useMemo(
    () => resolveChronicleRightLabel(currentNode, scene, character?.name),
    [currentNode, scene, character?.name],
  );

  const isPredatorHover = isPredatorChoice(activeChoice);

  const defaultSpeaker = (currentNode.speakerName?.trim() || 'NARRADOR').toUpperCase();
  const narrativeBlocks = useMemo(
    () => parseNarrativeParagraphs(currentNode.narrativeText, defaultSpeaker),
    [currentNode.narrativeText, defaultSpeaker],
  );

  const hasRewards = Boolean(
    lastRewards &&
      ((lastRewards.exp ?? 0) !== 0 ||
        (lastRewards.money ?? 0) !== 0 ||
        (lastRewards.hunger ?? 0) !== 0),
  );

  // Atalhos de teclado 1–9 para decisões
  useEffect(() => {
    if (currentNode.isEnding || currentNode.choices.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (historyOpen || isSubmittingChoice || isResetting) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const num = Number(e.key);
      if (!Number.isInteger(num) || num < 1 || num > 9) return;
      const choice = currentNode.choices[num - 1];
      if (!choice) return;

      const missingMoney = Boolean(
        choice.requiredMoney &&
          choice.requiredMoney > 0 &&
          (character?.money ?? 0) < choice.requiredMoney,
      );
      const missingEq = Boolean(
        choice.requiredEquipmentId &&
          !(character?.CharacterVampireEquipments ?? []).some(
            (eq: any) =>
              eq.definitionEquipmentId === choice.requiredEquipmentId &&
              (eq.quantity ?? 1) > 0,
          ),
      );
      if (missingMoney || missingEq) return;

      e.preventDefault();
      setSelectedChoiceId(choice.id);
      onChoose(choice.id);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentNode.choices,
    currentNode.isEnding,
    historyOpen,
    isResetting,
    isSubmittingChoice,
    onChoose,
  ]);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#07080b] text-[#e7e4dc]">
      {/* Camada 1: Fundo Fullscreen */}
      <div className="fixed inset-0 z-0 overflow-hidden bg-[#07080b]">
        <img
          src={backdropSrc}
          alt={scene.backdropLabel}
          className={cn(
            'h-full w-full scale-[1.03] object-cover object-center transition-opacity duration-500',
            scene.backdrop === 'sewer'
              ? 'brightness-[0.4] contrast-[1.12] hue-rotate-[65deg] saturate-[0.7]'
              : 'brightness-[0.45] contrast-[1.08] saturate-[0.92]',
          )}
        />
      </div>

      {/* Camada 2: Vinheta Radial + Halo Carmesim se Fome >= 3 */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none fixed inset-0 z-[1] transition-shadow duration-300',
          hunger >= 3 && 'shadow-[inset_0_0_140px_rgba(138,3,3,0.42)]',
        )}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(8, 9, 13, 0.22) 15%, rgba(6, 7, 10, 0.88) 88%), linear-gradient(180deg, rgba(6, 7, 10, 0.72) 0%, rgba(6, 7, 10, 0.14) 22%, rgba(6, 7, 10, 0.22) 76%, rgba(6, 7, 10, 0.9) 100%)',
        }}
      />

      {/* Camada 3: Clima Leve Sem Bonequinhos */}
      <ChronicleWeatherOverlay atmosphere={scene.atmosphere} />

      {/* Camada 4: Shell do Palco CRPG abaixo do GameTopHud */}
      <div className="relative z-10 flex h-full w-full flex-col justify-between px-4 pb-4 pt-[64px] sm:px-7 sm:pt-[68px]">
        {/* Topo Discreto da Crônica */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 py-1">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBackToLobby}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-[rgba(14,15,20,0.72)] px-3 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a1a4b0] backdrop-blur-md transition-all hover:border-[rgba(201,168,76,0.48)] hover:text-[#e7e4dc]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar às Crônicas</span>
            </button>

            <div className="min-w-0">
              <span className="block truncate font-serif text-xs uppercase tracking-[0.12em] text-[#cbb174] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                {adventure.title} • {scene.backdropLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {sceneHistory.length > 0 && (
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-[rgba(14,15,20,0.72)] px-2.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a1a4b0] backdrop-blur-md transition-all hover:border-[rgba(201,168,76,0.48)] hover:text-[#e7e4dc]"
              >
                <History className="h-3.5 w-3.5" />
                <span>Histórico</span>
              </button>
            )}

            {confirmReset ? (
              <div className="inline-flex items-center gap-2 rounded-md border border-red-500/45 bg-[rgba(16,15,20,0.88)] px-3 py-1 backdrop-blur-md">
                <span className="font-sans text-[11px] text-[#a1a4b0]">
                  Reiniciar?
                </span>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => {
                    setConfirmReset(false);
                    onReset();
                  }}
                  className="cursor-pointer font-mono text-[11px] font-semibold text-red-400 hover:underline disabled:opacity-50"
                >
                  {isResetting ? '...' : 'Confirmar'}
                </button>
                <button
                  type="button"
                  disabled={isResetting}
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer font-mono text-[11px] text-[#a1a4b0] hover:text-[#e7e4dc]"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isResetting || isSubmittingChoice}
                onClick={() => setConfirmReset(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-[rgba(14,15,20,0.72)] px-2.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a1a4b0] backdrop-blur-md transition-all hover:border-[rgba(201,168,76,0.48)] hover:text-[#e7e4dc] disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar</span>
              </button>
            )}
          </div>
        </header>

        {/* Palco Central Simétrico em 3 Colunas */}
        <main className="my-auto grid w-full max-w-[1380px] self-center overflow-y-auto lg:h-[clamp(460px,74vh,610px)] lg:grid-cols-[clamp(225px,20vw,300px)_1fr_clamp(225px,20vw,300px)] lg:items-stretch lg:gap-[clamp(18px,2.2vw,32px)] lg:overflow-visible gap-4">
          {/* COLUNA ESQUERDA: VOCÊ */}
          <aside
            aria-label="Seu personagem"
            className={cn(
              'hidden lg:flex h-full flex-col border-[1.5px] p-[5px] transition-all duration-250',
              'bg-gradient-to-b from-[rgba(44,48,58,0.72)] to-[rgba(18,20,25,0.9)]',
              'shadow-[0_22px_54px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.12)]',
              isPredatorHover
                ? 'border-[rgba(220,38,38,0.82)] shadow-[0_22px_54px_rgba(0,0,0,0.85),0_0_30px_rgba(185,28,28,0.34)]'
                : scene.activeSpeakerSide === 'left'
                  ? 'border-[rgba(203,177,116,0.75)] shadow-[0_22px_54px_rgba(0,0,0,0.8),0_0_26px_rgba(201,168,76,0.16)]'
                  : 'border-[rgba(164,173,189,0.34)]',
            )}
          >
            <div className="relative min-h-0 flex-1 overflow-hidden border border-[rgba(12,13,17,0.9)] bg-[#0a0b0e]">
              <img
                src={playerPortraitSrc}
                alt={character?.name ?? 'Você'}
                className={cn(
                  'block h-full w-full object-cover object-top transition-transform duration-500',
                  isPredatorHover && 'scale-[1.03]',
                )}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_-42px_46px_rgba(8,9,12,0.85),inset_0_0_24px_rgba(0,0,0,0.55)]"
              />
            </div>

            <div className="flex min-h-[64px] shrink-0 flex-col items-center justify-center gap-0.5 border-t border-[rgba(164,173,189,0.25)] bg-gradient-to-b from-[#16181f] to-[#0d0e13] px-2.5 py-2.5 text-center">
              <div className="max-w-full truncate font-serif text-[15px] font-bold uppercase tracking-[0.08em] text-[#cbb174]">
                {character?.name ?? 'Você'}
              </div>
              <div className="font-serif text-[11px] font-medium uppercase tracking-[0.08em] text-[#a1a5b2]">
                ({character?.DefinitionClan?.name ?? 'O Vampiro'})
              </div>
              <div
                className="mt-1 flex items-center gap-1.5"
                title={`Fome V5: ${hunger}/5`}
              >
                {[1, 2, 3, 4, 5].map((level) => (
                  <span
                    key={level}
                    className={cn(
                      'h-[9px] w-[7px] rounded-[50%_50%_50%_50%/64%_64%_36%_36%] border transition-all duration-200',
                      level <= hunger
                        ? 'border-[#fca5a5] bg-[radial-gradient(circle_at_35%_30%,#f87171,#8a0303_75%)] shadow-[0_0_7px_rgba(220,38,38,0.7)]'
                        : 'border-[rgba(248,113,113,0.4)] bg-white/5',
                    )}
                  />
                ))}
              </div>
            </div>
          </aside>

          {/* COLUNA CENTRAL: CAIXA NARRATIVA LIMPA + SUA DECISÃO */}
          <section
            aria-label="Narrativa e escolhas"
            className="flex h-full min-h-0 min-w-0 flex-col gap-3.5"
          >
            {/* Caixa Narrativa Superior */}
            <div className="relative flex min-h-[180px] flex-1 flex-col border-[1.5px] border-[rgba(145,152,168,0.4)] bg-[rgba(15,16,21,0.91)] shadow-[0_24px_56px_rgba(0,0,0,0.76),inset_0_0_42px_rgba(0,0,0,0.55)] backdrop-blur-md">
              {/* Moldura interna dupla fina */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[5px] border border-[rgba(164,173,189,0.14)]"
              />
              <GothicCornerOrnaments />

              <div className="relative z-[2] flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
                <motion.div
                  key={currentNode.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                  className="flex flex-col gap-3.5"
                >
                  {currentNode.routedViaDeadNpc && (
                    <div className="rounded-lg border border-amber-500/45 bg-amber-950/40 px-3.5 py-2 font-sans text-xs text-amber-200">
                      ⚠️ <strong>Mundo Compartilhado:</strong> O contato original desta cena já morreu em Nocturna — você seguiu pela rota alternativa da cena do crime.
                    </div>
                  )}
                  {narrativeBlocks.map((block, idx) => (
                    <article key={idx} className="flex flex-col gap-1">
                      {block.speaker && (
                        <div className="font-serif text-[13px] font-bold uppercase tracking-[0.08em] text-[#cbb174]">
                          {block.speaker}
                        </div>
                      )}
                      <p className="font-sans text-[14.5px] leading-[1.6] text-[#e7e4dc] whitespace-pre-line">
                        {block.text}
                      </p>
                    </article>
                  ))}
                </motion.div>
              </div>
            </div>

            {/* Área SUA DECISÃO ou DESFECHO */}
            {!currentNode.isEnding ? (
              <div className="flex shrink-0 flex-col gap-2">
                <div className="flex items-center justify-between px-1.5">
                  <span className="font-serif text-xs font-semibold uppercase tracking-[0.14em] text-[#b4b7c3]">
                    Sua Decisão
                  </span>

                  {isSubmittingChoice ? (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#ecd28b]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Processando destino...
                    </span>
                  ) : currentNode.choices.length > 0 ? (
                    <span className="hidden sm:inline font-mono text-[10px] tracking-[0.05em] text-[#a1a4b0]">
                      Teclas 1–{Math.min(9, currentNode.choices.length)}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2">
                  {currentNode.choices.map((choice, idx) => {
                    const hasTest = Boolean(choice.attributeReq || choice.skillReq);
                    const difficulty = choice.difficulty ?? 1;
                    const pool = hasTest
                      ? estimateCharacterPool(
                          character,
                          choice.attributeReq,
                          choice.skillReq,
                        )
                      : null;
                    const totalDice = pool ? Math.max(1, pool.totalDice) : 0;
                    const hungerDiceCount = pool
                      ? Math.min(hunger, totalDice)
                      : 0;
                    const regularDiceCount = pool
                      ? Math.max(0, totalDice - hungerDiceCount)
                      : 0;
                    const exactChance =
                      hasTest && pool
                        ? calculateExactV5Chance(totalDice, difficulty)
                        : null;

                    const predator = isPredatorChoice(choice);
                    const { tag, body } = parseChoiceTag(choice.choiceText);
                    const attrLabel = [choice.attributeReq, choice.skillReq]
                      .filter(Boolean)
                      .join(' + ')
                      .toUpperCase();

                    const requiredMoney = choice.requiredMoney ?? 0;
                    const missingMoney =
                      requiredMoney > 0 && (character?.money ?? 0) < requiredMoney;
                    const requiredEquipmentId = choice.requiredEquipmentId ?? null;
                    const ownedEquipment = requiredEquipmentId
                      ? (character?.CharacterVampireEquipments ?? []).some(
                          (eq: any) =>
                            eq.definitionEquipmentId === requiredEquipmentId &&
                            (eq.quantity ?? 1) > 0,
                        )
                      : true;
                    const missingEquipment = Boolean(requiredEquipmentId && !ownedEquipment);
                    const isLockedByResource = missingMoney || missingEquipment;

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={isSubmittingChoice || isResetting || isLockedByResource}
                        onMouseEnter={() => setHoveredChoiceId(choice.id)}
                        onMouseLeave={() =>
                          setHoveredChoiceId((prev) =>
                            prev === choice.id ? null : prev,
                          )
                        }
                        onFocus={() => setHoveredChoiceId(choice.id)}
                        onBlur={() =>
                          setHoveredChoiceId((prev) =>
                            prev === choice.id ? null : prev,
                          )
                        }
                        onClick={() => {
                          setSelectedChoiceId(choice.id);
                          onChoose(choice.id);
                        }}
                        style={{ clipPath: CHAMFER_CLIP }}
                        className={cn(
                          'group block w-full cursor-pointer p-[1.5px] text-left transition-all duration-150 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',
                          'drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)] hover:-translate-y-[1px]',
                          predator
                            ? 'bg-gradient-to-r from-[rgba(220,75,75,0.75)] via-[rgba(153,27,27,0.6)] to-[rgba(220,75,75,0.75)] hover:from-[#f87171] hover:via-[#ef4444] hover:to-[#f87171]'
                            : 'bg-gradient-to-r from-[rgba(145,152,168,0.55)] via-[rgba(105,112,126,0.42)] to-[rgba(145,152,168,0.55)] hover:from-[rgba(236,210,139,0.85)] hover:via-[rgba(201,168,76,0.72)] hover:to-[rgba(236,210,139,0.85)]',
                        )}
                      >
                        <div
                          style={{ clipPath: CHAMFER_CLIP }}
                          className={cn(
                            'flex min-h-[48px] w-full flex-col justify-between gap-2 px-5 py-2.5 transition-colors sm:flex-row sm:items-center sm:gap-3',
                            predator
                              ? 'bg-gradient-to-b from-[rgba(132,24,24,0.96)] to-[rgba(78,11,11,0.98)] group-hover:from-[rgba(158,28,28,0.98)] group-hover:to-[rgba(96,13,13,0.99)]'
                              : 'bg-gradient-to-b from-[rgba(31,34,42,0.96)] to-[rgba(18,20,26,0.98)] group-hover:from-[rgba(42,44,54,0.98)] group-hover:to-[rgba(24,26,33,0.99)]',
                          )}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <span
                              className={cn(
                                'shrink-0 font-mono text-[13px] font-bold',
                                predator ? 'text-[#fca5a5]' : 'text-[#cbb174]',
                              )}
                            >
                              {idx < 9 ? `${idx + 1}.` : '>'}
                            </span>
                            <div className="min-w-0 font-sans text-[13.5px] font-medium leading-snug text-[#f3f1eb]">
                              {tag && (
                                <span className="mr-1.5 font-bold tracking-[0.03em] text-[#f5efe0]">
                                  {tag}
                                </span>
                              )}
                              <span>{body}</span>

                              {(requiredMoney > 0 || requiredEquipmentId) && (
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                  {requiredMoney > 0 && (
                                    <span
                                      className={cn(
                                        'inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-semibold',
                                        missingMoney
                                          ? 'border-red-500/60 bg-red-950/70 text-red-200'
                                          : 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200',
                                      )}
                                    >
                                      {missingMoney
                                        ? `🔒 Requer R$ ${requiredMoney.toLocaleString('pt-BR')} (consiga em Missões AFK)`
                                        : `💵 Requer R$ ${requiredMoney.toLocaleString('pt-BR')}`}
                                    </span>
                                  )}
                                  {requiredEquipmentId && (
                                    <span
                                      className={cn(
                                        'inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-semibold',
                                        missingEquipment
                                          ? 'border-red-500/60 bg-red-950/70 text-red-200'
                                          : 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200',
                                      )}
                                    >
                                      {missingEquipment
                                        ? `🔒 Requer ${choice.requiredEquipmentName || 'Item Especial'} — consiga em Missões AFK`
                                        : `🎒 Possui: ${choice.requiredEquipmentName || 'Item Especial'}`}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {hasTest && pool && (
                            <span
                              className={cn(
                                'inline-flex shrink-0 items-center gap-1.5 self-start rounded-[5px] border px-2.5 py-1 font-mono text-[10.5px] text-[#f0ece2] sm:self-center',
                                predator
                                  ? 'border-[rgba(254,202,202,0.25)] bg-[rgba(42,6,6,0.62)]'
                                  : 'border-white/15 bg-[rgba(10,10,14,0.56)]',
                              )}
                              title={`Parada estimada: ${totalDice}d10 (${regularDiceCount} regulares + ${hungerDiceCount} Dados de Fome)`}
                            >
                              <Dices className="h-3 w-3 shrink-0 text-[#cbb174]" />
                              <span>
                                {attrLabel} • DIF. {difficulty}
                              </span>
                              {exactChance !== null && (
                                <span className="font-semibold text-[#ecd28b]">
                                  ({exactChance}% · {regularDiceCount}■{' '}
                                  {hungerDiceCount}🩸)
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Bloco de Desfecho da Crônica */
              <div className="flex shrink-0 flex-col gap-3 border border-[rgba(201,168,76,0.38)] bg-[rgba(15,16,21,0.92)] p-4 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 font-serif text-xs font-bold uppercase tracking-[0.12em] text-[#ecd28b]">
                    <Award className="h-4 w-4" />
                    <span>Desfecho da Crônica</span>
                  </div>

                  {hasRewards && lastRewards && (
                    <div className="flex flex-wrap items-center gap-2">
                      {(lastRewards.exp ?? 0) !== 0 && (
                        <span className="inline-flex items-center gap-1 rounded border border-[rgba(201,168,76,0.45)] bg-black/50 px-2.5 py-0.5 font-mono text-xs font-bold text-[#ecd28b]">
                          <Sparkles className="h-3 w-3" />
                          {(lastRewards.exp ?? 0) > 0
                            ? `+${lastRewards.exp}`
                            : lastRewards.exp}{' '}
                          XP
                        </span>
                      )}
                      {(lastRewards.money ?? 0) !== 0 && (
                        <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-black/50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                          <Coins className="h-3 w-3" />
                          {(lastRewards.money ?? 0) > 0
                            ? `+R$ ${lastRewards.money}`
                            : `R$ ${lastRewards.money}`}
                        </span>
                      )}
                      {(lastRewards.hunger ?? 0) !== 0 && (
                        <span className="inline-flex items-center gap-1 rounded border border-red-500/45 bg-black/50 px-2.5 py-0.5 font-mono text-xs font-bold text-red-200">
                          <Droplets className="h-3 w-3 text-red-400" />
                          {(lastRewards.hunger ?? 0) > 0
                            ? `+${lastRewards.hunger}`
                            : lastRewards.hunger}{' '}
                          Fome
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={onBackToLobby}
                    style={{ clipPath: CHAMFER_CLIP }}
                    className="cursor-pointer bg-gradient-to-r from-[rgba(145,152,168,0.55)] via-[rgba(105,112,126,0.42)] to-[rgba(145,152,168,0.55)] p-[1.5px] transition-transform hover:-translate-y-[1px] hover:from-[#ecd28b] hover:to-[#ecd28b]"
                  >
                    <span
                      style={{ clipPath: CHAMFER_CLIP }}
                      className="flex h-10 items-center justify-center gap-2 bg-gradient-to-b from-[#1f222a] to-[#12141a] px-4 font-serif text-xs font-semibold uppercase tracking-wider text-[#e7e4dc]"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-[#cbb174]" />
                      Voltar às Crônicas
                    </span>
                  </button>

                  <Link
                    to={`/personagem/${characterId}/ficha`}
                    style={{ clipPath: CHAMFER_CLIP }}
                    className="bg-gradient-to-r from-[#ecd28b] via-[#c9a84c] to-[#ecd28b] p-[1.5px] transition-transform hover:-translate-y-[1px]"
                  >
                    <span
                      style={{ clipPath: CHAMFER_CLIP }}
                      className="flex h-10 items-center justify-center gap-2 bg-gradient-to-b from-[#3d3017] to-[#21190b] px-4 font-serif text-xs font-bold uppercase tracking-wider text-[#f7e5b0]"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Gastar XP na Ficha
                    </span>
                  </Link>

                  <button
                    type="button"
                    disabled={isResetting}
                    onClick={onReset}
                    style={{ clipPath: CHAMFER_CLIP }}
                    className="cursor-pointer bg-gradient-to-r from-[rgba(220,75,75,0.75)] via-[rgba(153,27,27,0.6)] to-[rgba(220,75,75,0.75)] p-[1.5px] transition-transform hover:-translate-y-[1px] disabled:opacity-50"
                  >
                    <span
                      style={{ clipPath: CHAMFER_CLIP }}
                      className="flex h-10 items-center justify-center gap-2 bg-gradient-to-b from-[#7f1414] to-[#4b0a0a] px-4 font-serif text-xs font-semibold uppercase tracking-wider text-[#fde2e2]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Rejogar Crônica
                    </span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* COLUNA DIREITA: NPC OU CENA SOLO */}
          <aside
            aria-label="Interlocutor ou cenário da cena"
            className={cn(
              'hidden lg:flex h-full flex-col border-[1.5px] p-[5px] transition-all duration-250',
              'bg-gradient-to-b from-[rgba(44,48,58,0.72)] to-[rgba(18,20,25,0.9)]',
              'shadow-[0_22px_54px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.12)]',
              scene.activeSpeakerSide === 'right'
                ? 'border-[rgba(203,177,116,0.75)] shadow-[0_22px_54px_rgba(0,0,0,0.8),0_0_26px_rgba(201,168,76,0.16)]'
                : 'border-[rgba(164,173,189,0.34)]',
              rightLabel.isSoloScene &&
                scene.activeSpeakerSide !== 'right' &&
                'brightness-[0.86]',
            )}
          >
            <div className="relative min-h-0 flex-1 overflow-hidden border border-[rgba(12,13,17,0.9)] bg-[#0a0b0e]">
              <img
                src={rightPortraitSrc}
                alt={rightLabel.title}
                className="block h-full w-full object-cover object-top transition-opacity duration-300"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_-42px_46px_rgba(8,9,12,0.85),inset_0_0_24px_rgba(0,0,0,0.55)]"
              />
            </div>

            <div className="flex min-h-[64px] shrink-0 flex-col items-center justify-center gap-0.5 border-t border-[rgba(164,173,189,0.25)] bg-gradient-to-b from-[#16181f] to-[#0d0e13] px-2.5 py-2.5 text-center">
              <div className="max-w-full truncate font-serif text-[15px] font-bold uppercase tracking-[0.08em] text-[#cbb174]">
                {rightLabel.title}
              </div>
              {rightLabel.subtitle && (
                <div className="font-serif text-[11px] font-medium uppercase tracking-[0.08em] text-[#a1a5b2]">
                  {rightLabel.subtitle}
                </div>
              )}
            </div>
          </aside>
        </main>

        {/* Espaçador discreto inferior para equilíbrio visual */}
        <div className="h-2 shrink-0" aria-hidden="true" />
      </div>

      {/* Modal Discreto de Histórico da Sessão */}
      <AnimatePresence>
        {historyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setHistoryOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[80vh] w-full max-w-2xl flex-col border-[1.5px] border-[rgba(145,152,168,0.45)] bg-[#0f1015] shadow-2xl"
            >
              <GothicCornerOrnaments />

              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div>
                  <h2 className="font-serif text-base font-bold uppercase tracking-[0.1em] text-[#cbb174]">
                    Memória da Crônica
                  </h2>
                  <p className="font-sans text-xs text-[#a1a4b0]">
                    Cenas anteriores desta sessão
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHistoryOpen(false)}
                  className="cursor-pointer rounded p-1.5 text-[#a1a4b0] transition-colors hover:bg-white/5 hover:text-[#e7e4dc]"
                  aria-label="Fechar histórico"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                {sceneHistory.map((entry, idx) => (
                  <div
                    key={`${entry.nodeId}-${idx}`}
                    className="space-y-1.5 border-b border-white/10 pb-4 last:border-b-0 last:pb-0"
                  >
                    <div className="font-serif text-xs font-bold uppercase tracking-[0.08em] text-[#cbb174]">
                      {entry.speakerName}
                    </div>
                    <p className="font-sans text-sm leading-relaxed text-[#e7e4dc]/85 whitespace-pre-line">
                      {entry.narrativeText}
                    </p>
                    {entry.chosenText && (
                      <div className="pt-1 font-mono text-xs text-[#ecd28b]">
                        &gt; Escolha: {entry.chosenText}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
