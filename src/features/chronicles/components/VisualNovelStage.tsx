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
  resolveChronicleNpcLayerMedia,
  resolveChronicleRightLabel,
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

function renderHighlightedNarrative(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#f0d080]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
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

  const npcMedia = useMemo(
    () => resolveChronicleNpcLayerMedia(currentNode, scene),
    [currentNode, scene],
  );

  const isOpaqueJpg = Boolean(
    npcMedia.src && /\.jpe?g(\?.*)?$/i.test(npcMedia.src),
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

  const speakerBadgeLabel = useMemo(() => {
    const firstNamedBlock = narrativeBlocks.find((b) => b.speaker)?.speaker;
    if (firstNamedBlock && firstNamedBlock !== 'NARRADOR') {
      return firstNamedBlock;
    }
    if (defaultSpeaker === 'NARRADOR' && !npcMedia.src) {
      return 'NARRADOR';
    }
    if (!rightLabel.isSoloScene && rightLabel.title) {
      return rightLabel.title.toUpperCase();
    }
    return defaultSpeaker;
  }, [defaultSpeaker, narrativeBlocks, npcMedia.src, rightLabel.isSoloScene, rightLabel.title]);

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
    <div className="relative h-full w-full overflow-hidden bg-[#07080b] text-[#e7e4dc]">
      {/* CAMADA 1: Fundo Fullscreen + Vinheta + Atmosfera */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#07080b]">
        <AnimatePresence mode="wait">
          <motion.img
            key={backdropSrc}
            src={backdropSrc}
            alt={scene.backdropLabel}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.45 }}
            className={cn(
              'h-full w-full scale-[1.02] object-cover object-center',
              scene.backdrop === 'sewer'
                ? 'brightness-[0.72] contrast-[1.1] hue-rotate-[55deg] saturate-[0.78]'
                : 'brightness-[0.82] contrast-[1.04] saturate-[0.96]',
            )}
          />
        </AnimatePresence>
      </div>

      {/* Vinheta cinematográfica + halo carmesim se Fome >= 3 ou decisão predadora */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 z-[1] transition-shadow duration-300',
          (hunger >= 3 || isPredatorHover) && 'shadow-[inset_0_0_150px_rgba(138,3,3,0.45)]',
        )}
        style={{
          background:
            'linear-gradient(180deg, rgba(6,7,10,0.62) 0%, rgba(6,7,10,0.06) 24%, rgba(6,7,10,0.18) 58%, rgba(6,7,10,0.92) 100%)',
        }}
      />

      {/* Clima Leve Sem Bonequinhos */}
      <ChronicleWeatherOverlay atmosphere={scene.atmosphere} />

      {/* CAMADA 4 + CAMADA 3 + CAMADA 2 ANCORADA: Shell do Palco */}
      <div className="relative z-20 flex h-full w-full flex-col justify-between px-4 pb-3 pt-3 sm:px-7 sm:pt-4">
        {/* CAMADA 4: HUD Minimalista no Topo */}
        <header className="z-30 flex shrink-0 flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 py-0.5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBackToLobby}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[rgba(12,13,18,0.82)] px-3 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#c7cad4] backdrop-blur-md transition-all hover:border-[rgba(201,168,76,0.55)] hover:text-[#f0d080]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar às Crônicas</span>
            </button>

            <div className="hidden min-w-0 sm:block">
              <span className="block truncate font-serif text-xs uppercase tracking-[0.12em] text-[#cbb174] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                {adventure.title} • {scene.backdropLabel}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Pílula Discreta do Jogador (Fome V5 + Saldo) */}
            <div
              className="inline-flex items-center gap-2.5 rounded-md border border-white/15 bg-[rgba(12,13,18,0.82)] px-3 py-1.5 backdrop-blur-md"
              title={`Fome V5: ${hunger}/5`}
            >
              <span className="hidden md:inline max-w-[130px] truncate font-serif text-[11px] font-semibold uppercase tracking-wider text-[#cbb174]">
                {character?.name ?? 'Você'}
              </span>
              <span className="hidden md:inline text-white/20">|</span>
              <div className="flex items-center gap-1" aria-label={`Fome V5: ${hunger} de 5`}>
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
              {typeof character?.money === 'number' && (
                <>
                  <span className="text-white/20">|</span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-300">
                    R$ {character.money.toLocaleString('pt-BR')}
                  </span>
                </>
              )}
            </div>

            {sceneHistory.length > 0 && (
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[rgba(12,13,18,0.82)] px-2.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#c7cad4] backdrop-blur-md transition-all hover:border-[rgba(201,168,76,0.55)] hover:text-[#f0d080]"
              >
                <History className="h-3.5 w-3.5" />
                <span>Histórico</span>
              </button>
            )}

            {confirmReset ? (
              <div className="inline-flex items-center gap-2 rounded-md border border-red-500/45 bg-[rgba(16,15,20,0.92)] px-3 py-1 backdrop-blur-md">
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[rgba(12,13,18,0.82)] px-2.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#c7cad4] backdrop-blur-md transition-all hover:border-[rgba(201,168,76,0.55)] hover:text-[#f0d080] disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar</span>
              </button>
            )}
          </div>
        </header>

        {/* CAMADA 3: Bloco Inferior (NPC Ancorado Atrás + Caixa de Diálogo + Div de Escolhas) */}
        <main
          aria-label="Narrativa e escolhas"
          className="mt-auto flex w-full max-w-[1040px] flex-col gap-2.5 self-center pb-1 sm:pb-2"
        >
          <div className="relative">
            {/* CAMADA 2: NPC Ancorado Atrás da Caixa de Diálogo (Enquadramento Meio-Corpo) */}
            <div
              aria-hidden={!npcMedia.src}
              className="pointer-events-none absolute bottom-full left-2 sm:left-6 -mb-8 z-10 flex items-end"
            >
              <AnimatePresence mode="wait">
                {npcMedia.src && (
                  <motion.div
                    key={npcMedia.src}
                    initial={{ opacity: 0, x: -20, y: 12 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="relative flex items-end justify-center"
                  >
                    <motion.div
                      animate={{ y: [0, -4, 0], scaleY: [1, 1.008, 1] }}
                      transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                      className={cn(
                        'origin-bottom',
                        isOpaqueJpg &&
                          'overflow-hidden rounded-t-xl border border-[#cbb174]/45 bg-[#0d0e13] shadow-[0_18px_40px_rgba(0,0,0,0.92)]',
                      )}
                    >
                      {npcMedia.isVideo ? (
                        <video
                          src={npcMedia.src}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="h-[290px] w-[250px] sm:h-[360px] sm:w-[310px] lg:h-[420px] lg:w-[360px] object-cover object-top brightness-[0.94] contrast-[1.04] drop-shadow-[0_14px_30px_rgba(0,0,0,0.9)]"
                          style={{
                            WebkitMaskImage:
                              'linear-gradient(to top, transparent 0%, black 8%, black 100%)',
                            maskImage:
                              'linear-gradient(to top, transparent 0%, black 8%, black 100%)',
                          }}
                        />
                      ) : (
                        <img
                          src={npcMedia.src}
                          alt={rightLabel.title}
                          className="h-[290px] w-[250px] sm:h-[360px] sm:w-[310px] lg:h-[420px] lg:w-[360px] object-cover object-top brightness-[0.94] contrast-[1.04] drop-shadow-[0_14px_30px_rgba(0,0,0,0.9)]"
                          style={{
                            WebkitMaskImage:
                              'linear-gradient(to top, transparent 0%, black 8%, black 100%)',
                            maskImage:
                              'linear-gradient(to top, transparent 0%, black 8%, black 100%)',
                          }}
                        />
                      )}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Caixa de Diálogo (z-20 na frente da base do NPC) */}
            <section className="relative z-20 flex flex-col border-[1.5px] border-[rgba(212,207,195,0.45)] bg-[rgba(11,12,17,0.94)] shadow-[0_24px_60px_rgba(0,0,0,0.9),inset_0_0_36px_rgba(0,0,0,0.55)] backdrop-blur-md">
            {/* Plaquinha do Orador estilo Visual Novel */}
            <div className="absolute -top-4 left-4 z-[5] border-[1.5px] border-[#cbb174]/85 bg-[#121319] px-4 py-1 shadow-[0_6px_18px_rgba(0,0,0,0.75)]">
              <span className="font-serif text-xs font-bold uppercase tracking-[0.14em] text-[#f0d080]">
                {speakerBadgeLabel}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[4px] border border-[rgba(164,173,189,0.14)]"
            />
            <GothicCornerOrnaments />

            <div className="relative z-[2] max-h-[145px] overflow-y-auto px-5 pb-3.5 pt-5 sm:px-7">
              <motion.div
                key={currentNode.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-2.5"
              >
                {currentNode.routedViaDeadNpc && (
                  <div className="rounded-lg border border-amber-500/45 bg-amber-950/40 px-3.5 py-2 font-sans text-xs text-amber-200">
                    ⚠️ <strong>Mundo Compartilhado:</strong> O contato original desta cena já morreu em Nocturna — você seguiu pela rota alternativa da cena do crime.
                  </div>
                )}
                {narrativeBlocks.map((block, idx) => (
                  <article key={idx} className="flex flex-col gap-0.5">
                    {block.speaker && idx > 0 && (
                      <div className="font-serif text-[12px] font-bold uppercase tracking-[0.08em] text-[#cbb174]">
                        {block.speaker}
                      </div>
                    )}
                    <p className="font-sans text-[14.5px] sm:text-[15px] leading-[1.6] text-[#ece9e2] whitespace-pre-line">
                      {renderHighlightedNarrative(block.text)}
                    </p>
                  </article>
                ))}
              </motion.div>
            </div>
          </section>
          </div>

          {/* Div de Escolhas ou Desfecho logo abaixo do Diálogo */}
          {!currentNode.isEnding ? (
            <div className="flex shrink-0 flex-col gap-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="font-serif text-[11px] font-semibold uppercase tracking-[0.14em] text-[#cbb174]/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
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

              <div className="flex flex-col gap-1.5">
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
                        'drop-shadow-[0_8px_16px_rgba(0,0,0,0.65)] hover:-translate-y-[1px]',
                        predator
                          ? 'bg-gradient-to-r from-[rgba(220,75,75,0.75)] via-[rgba(153,27,27,0.6)] to-[rgba(220,75,75,0.75)] hover:from-[#f87171] hover:via-[#ef4444] hover:to-[#f87171]'
                          : 'bg-gradient-to-r from-[rgba(145,152,168,0.55)] via-[rgba(105,112,126,0.42)] to-[rgba(145,152,168,0.55)] hover:from-[rgba(236,210,139,0.85)] hover:via-[rgba(201,168,76,0.72)] hover:to-[rgba(236,210,139,0.85)]',
                      )}
                    >
                      <div
                        style={{ clipPath: CHAMFER_CLIP }}
                        className={cn(
                          'flex min-h-[40px] w-full flex-col justify-between gap-1.5 px-4 py-1.5 transition-colors sm:flex-row sm:items-center sm:gap-3',
                          predator
                            ? 'bg-gradient-to-b from-[rgba(132,24,24,0.96)] to-[rgba(78,11,11,0.98)] group-hover:from-[rgba(158,28,28,0.98)] group-hover:to-[rgba(96,13,13,0.99)]'
                            : 'bg-gradient-to-b from-[rgba(28,31,39,0.96)] to-[rgba(15,17,22,0.98)] group-hover:from-[rgba(40,43,53,0.98)] group-hover:to-[rgba(22,24,31,0.99)]',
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
                          <div className="min-w-0 font-sans text-[13px] font-medium leading-snug text-[#f3f1eb]">
                            {tag && (
                              <span className="mr-1.5 font-bold tracking-[0.03em] text-[#f5efe0]">
                                {tag}
                              </span>
                            )}
                            <span>{body}</span>

                            {(requiredMoney > 0 || requiredEquipmentId) && (
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {requiredMoney > 0 && (
                                  <span
                                    className={cn(
                                      'inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10.5px] font-semibold',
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
                                      'inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10.5px] font-semibold',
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
        </main>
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
