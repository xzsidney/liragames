import { useEffect, useRef } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { MissionCountdownResult } from '@/features/character/hooks/useMissionCountdown';
import type {
  ActiveIdleMissionResponse,
  ActiveMissionTimelineStep,
  CharacterDetail,
  NightStatusResponse,
  WeatherType,
} from '@/features/character/types/characterDetail';
import {
  resolveActorArchetype,
  resolveCheckpointEntityType,
  type ActorArchetype,
  type CheckpointEntityType,
} from '@/features/missions/model/missionHelpers';
import { cn } from '@/shared/lib/cn';

const NIGHT_WEATHER_LIST: WeatherType[] = [
  'rain',
  'storm',
  'heavy_wind',
  'falling_leaves',
  'fog',
  'snow',
  'clear_night',
];

const WEATHER_BADGE_META: Record<WeatherType, { icon: string; label: string }> = {
  rain: { icon: '🌧', label: 'Garoa' },
  storm: { icon: '⛈', label: 'Tempestade' },
  heavy_wind: { icon: '💨', label: 'Vento Forte' },
  falling_leaves: { icon: '🍃', label: 'Folhas ao Vento' },
  fog: { icon: '🌫', label: 'Neblina' },
  snow: { icon: '❄', label: 'Neve' },
  clear_night: { icon: '🌙', label: 'Noite Limpa' },
  sunny: { icon: '☀', label: 'Sol' },
  overcast_day: { icon: '☁', label: 'Nublado' },
};

function resolveFallbackWeather(missionId: string, isDaytime: boolean): WeatherType {
  if (isDaytime) return 'sunny';
  let hash = 0;
  for (let i = 0; i < missionId.length; i++) {
    hash = (hash * 31 + missionId.charCodeAt(i)) >>> 0;
  }
  return NIGHT_WEATHER_LIST[hash % NIGHT_WEATHER_LIST.length];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBuildingEntity(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  stageWidth: number,
  frameTick: number,
  label: string,
  doorOpen: boolean,
  insideActive: boolean,
) {
  if (x < -110 || x > stageWidth + 160) return;

  const bw = 92;
  const bh = 126;
  const left = x - bw / 2;
  const top = groundY - bh;

  ctx.save();

  // Corpo escuro texturizado da fachada
  ctx.fillStyle = '#11131b';
  ctx.fillRect(left, top, bw, bh);
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(left, top, bw, bh);

  // Cornija do topo
  ctx.fillStyle = '#1b1f2d';
  ctx.fillRect(left - 3, top - 6, bw + 6, 7);

  // Letreiro neon no topo
  const signW = Math.min(bw - 10, Math.max(44, label.length * 7.5 + 14));
  const signX = x - signW / 2;
  const signY = top + 8;
  ctx.fillStyle = 'rgba(9, 10, 15, 0.94)';
  ctx.strokeStyle = insideActive ? '#f59e0b' : '#c9a84c';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, signX, signY, signW, 16, 3);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 9px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = insideActive ? '#fde68a' : '#e5c76b';
  ctx.fillText(label.slice(0, 11), x, signY + 11.5);

  // 2 fileiras de janelas retangulares iluminadas
  const winCols = [left + 14, left + 39, left + 64];
  const winRows = [top + 34, top + 60];
  for (let r = 0; r < winRows.length; r++) {
    for (let c = 0; c < winCols.length; c++) {
      const isPulseWin = insideActive && r === 0 && c === 1;
      const pulseAlpha = isPulseWin ? 0.55 + Math.sin(frameTick * 0.2) * 0.35 : 0.22;
      ctx.fillStyle = isPulseWin
        ? `rgba(251, 191, 36, ${pulseAlpha})`
        : (r + c) % 2 === 0
          ? 'rgba(229, 199, 107, 0.2)'
          : 'rgba(148, 163, 184, 0.14)';
      ctx.fillRect(winCols[c], winRows[r], 14, 16);
      ctx.strokeStyle = 'rgba(201, 168, 76, 0.22)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(winCols[c], winRows[r], 14, 16);
    }
  }

  // Porta central na altura do chão
  const doorW = 22;
  const doorH = 36;
  const doorX = x - doorW / 2;
  const doorY = groundY - doorH;

  if (doorOpen) {
    const glow = ctx.createRadialGradient(x, doorY + doorH / 2, 2, x, doorY + doorH / 2, 34);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.65)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, doorY + doorH / 2, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(245, 158, 11, 0.78)';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    // Folha da porta aberta para dentro
    ctx.fillStyle = '#090a0f';
    ctx.fillRect(doorX, doorY, 6, doorH);
  } else {
    ctx.fillStyle = '#1c1816';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(doorX + doorW - 5, doorY + doorH / 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(201, 168, 76, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(doorX, doorY, doorW, doorH);

  ctx.restore();
}

function drawInformantEntity(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  stageWidth: number,
  frameTick: number,
  isInteracting: boolean,
  dialogueSnippet?: string,
) {
  if (x < -120 || x > stageWidth + 160) return;

  ctx.save();
  // Boneco estilizado (proporção igual aos demais NPCs)
  ctx.fillStyle = isInteracting ? '#e2e8f0' : '#94a3b8';
  ctx.beginPath();
  ctx.arc(x, groundY - 54, 8, 0, Math.PI * 2);
  ctx.fill();

  // Sobretudo discreto cinza-dourado
  ctx.fillStyle = isInteracting ? '#475569' : '#334155';
  ctx.fillRect(x - 8, groundY - 44, 16, 29);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - 6, groundY - 15, 5, 15);
  ctx.fillRect(x + 1, groundY - 15, 5, 15);

  // Balão de fala vetorial acima do NPC quando interagindo
  if (isInteracting) {
    const snippet = dialogueSnippet
      ? dialogueSnippet.length > 34
        ? `${dialogueSnippet.slice(0, 32)}…`
        : dialogueSnippet
      : '';
    const dotCount = (Math.floor(frameTick / 18) % 3) + 1;
    const dots = '• '.repeat(dotCount).trim();
    const bubbleText = snippet || dots;

    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    const textW = ctx.measureText(bubbleText).width;
    const bw = Math.max(54, textW + 20);
    const bh = 22;
    const bx = Math.min(stageWidth - bw / 2 - 8, Math.max(bw / 2 + 8, x));
    const by = groundY - 90;

    ctx.fillStyle = 'rgba(14, 16, 24, 0.94)';
    ctx.strokeStyle = 'rgba(201, 168, 76, 0.75)';
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, bx - bw / 2, by - bh, bw, bh, 9);
    ctx.fill();
    ctx.stroke();

    // Pontinha do balão
    ctx.fillStyle = 'rgba(14, 16, 24, 0.94)';
    ctx.beginPath();
    ctx.moveTo(x - 4, by);
    ctx.lineTo(x + 4, by);
    ctx.lineTo(x, by + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.fillText(bubbleText, bx, by - 7.5);
  }

  ctx.restore();
}

function drawCheckpointEntity(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  stageWidth: number,
  frameTick: number,
  type: CheckpointEntityType,
  isInteracting: boolean,
  buildingLabel: string,
  doorOpen: boolean,
  insideActive: boolean,
  dialogueSnippet?: string,
) {
  if (type === 'building') {
    drawBuildingEntity(
      ctx,
      x,
      groundY,
      stageWidth,
      frameTick,
      buildingLabel,
      doorOpen,
      insideActive,
    );
    return;
  }
  if (type === 'informant') {
    drawInformantEntity(
      ctx,
      x,
      groundY,
      stageWidth,
      frameTick,
      isInteracting,
      dialogueSnippet,
    );
    return;
  }

  if (x < -80 || x > stageWidth + 160) return;

  ctx.save();
  if (type === 'victim') {
    ctx.fillStyle = isInteracting ? '#ef4444' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(x, groundY - 52, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 7, groundY - 42, 14, 28);
    ctx.fillRect(x - 6, groundY - 14, 5, 14);
    ctx.fillRect(x + 1, groundY - 14, 5, 14);

    if (isInteracting) {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, groundY - 35, 22 + Math.sin(frameTick * 0.16) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (type === 'terminal') {
    ctx.fillStyle = '#1e1e26';
    ctx.strokeStyle = isInteracting ? '#38bdf8' : '#c9a84c';
    ctx.lineWidth = 2;
    ctx.fillRect(x - 16, groundY - 46, 32, 46);
    ctx.strokeRect(x - 16, groundY - 46, 32, 46);
    ctx.fillStyle = isInteracting ? '#38bdf8' : '#e5c76b';
    ctx.fillRect(x - 9, groundY - 36, 18, 12);
  } else {
    ctx.fillStyle = isInteracting ? '#f87171' : '#64748b';
    ctx.beginPath();
    ctx.arc(x, groundY - 54, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 9, groundY - 44, 18, 30);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x - 22, groundY - 36, 24, 4);
  }
  ctx.restore();
}

function drawSupernaturalActor(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  frameTick: number,
  archetype: ActorArchetype,
  isActing: boolean,
  isPaused: boolean,
  alpha = 1,
  windStrength = 0,
) {
  if (alpha <= 0.02) return;

  const speed = isPaused ? 0 : isActing ? 0.1 : 0.26;
  const bob = isPaused ? 0 : Math.sin(frameTick * speed) * (isActing ? 1.5 : 3.5);
  const stride = isPaused ? 0 : isActing ? 2 : Math.sin(frameTick * 0.26) * 8;
  const capeFlutter = windStrength > 0 ? Math.sin(frameTick * 0.35) * 6 + windStrength * 10 : 0;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  if (archetype === 'vampire') {
    const aura = ctx.createRadialGradient(x, groundY - 38, 4, x, groundY - 38, 46);
    aura.addColorStop(0, 'rgba(185, 28, 28, 0.35)');
    aura.addColorStop(1, 'rgba(185, 28, 28, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, groundY - 38, 46, 0, Math.PI * 2);
    ctx.fill();

    // Capa esvoaçante (reage ao vento forte!)
    ctx.fillStyle = '#450a0e';
    ctx.beginPath();
    ctx.moveTo(x - 4, groundY - 48 + bob);
    ctx.lineTo(x - 28 - Math.abs(stride) - capeFlutter, groundY - 10 - windStrength * 4);
    ctx.lineTo(x + 4, groundY - 12);
    ctx.closePath();
    ctx.fill();

    // Cabeça & Olhos rubros
    ctx.fillStyle = '#f3efe6';
    ctx.beginPath();
    ctx.arc(x, groundY - 56 + bob, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x + 3, groundY - 58 + bob, 3, 2);

    // Tronco & Pernas
    ctx.fillStyle = '#18181d';
    ctx.fillRect(x - 7, groundY - 46 + bob, 14, 28);
    ctx.fillRect(x - 6 + stride * 0.5, groundY - 18, 5, 18);
    ctx.fillRect(x + 1 - stride * 0.5, groundY - 18, 5, 18);
  } else if (archetype === 'werewolf') {
    const wolfBob = bob * 1.25;
    ctx.fillStyle = '#3f3b37';
    ctx.beginPath();
    ctx.ellipse(x, groundY - 44 + wolfBob, 15, 22, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 8, groundY - 66 + wolfBob, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 2, groundY - 74 + wolfBob);
    ctx.lineTo(x + 5, groundY - 85 + wolfBob);
    ctx.lineTo(x + 10, groundY - 74 + wolfBob);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 11, groundY - 68 + wolfBob, 4, 2.5);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 12, groundY - 42 + wolfBob);
    ctx.lineTo(x + 26 + (isActing ? 8 : 0), groundY - 36 + wolfBob);
    ctx.stroke();
    ctx.fillStyle = '#292524';
    ctx.fillRect(x - 9 + stride * 0.7, groundY - 24, 7, 24);
    ctx.fillRect(x + 3 - stride * 0.7, groundY - 24, 7, 24);
  } else if (archetype === 'mage') {
    const floatY = isPaused ? -6 : Math.sin(frameTick * 0.12) * 5 - 6;
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, groundY - 4, 22, 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#2e1065';
    ctx.beginPath();
    ctx.moveTo(x - 9, groundY - 46 + floatY);
    ctx.lineTo(x + 9, groundY - 46 + floatY);
    ctx.lineTo(x + 13, groundY - 12 + floatY);
    ctx.lineTo(x - 13, groundY - 12 + floatY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e9d5ff';
    ctx.beginPath();
    ctx.arc(x, groundY - 56 + floatY, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(x + 18, groundY - 40 + floatY, isActing ? 7 : 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x - 8, groundY - 45 + bob, 16, 27);
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.arc(x, groundY - 55 + bob, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 2, groundY - 57 + bob, 6, 3);

    const beam = ctx.createLinearGradient(x + 12, groundY - 38 + bob, x + 130, groundY - 30);
    beam.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
    beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + 12, groundY - 40 + bob);
    ctx.lineTo(x + 135, groundY - 62);
    ctx.lineTo(x + 135, groundY - 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#111827';
    ctx.fillRect(x - 6 + stride * 0.5, groundY - 18, 5, 18);
    ctx.fillRect(x + 2 - stride * 0.5, groundY - 18, 5, 18);
  }

  ctx.restore();
}

export interface MissionLiveStageCanvasProps {
  mission: ActiveIdleMissionResponse;
  character: CharacterDetail;
  nightStatus: NightStatusResponse | null;
  countdown: MissionCountdownResult;
  activeStep: ActiveMissionTimelineStep | null;
}

export function MissionLiveStageCanvas({
  mission,
  character,
  nightStatus,
  countdown,
  activeStep,
}: MissionLiveStageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isPaused = Boolean(mission.isPausedBySunHazard);
  const isReady = Boolean(mission.readyToResolve) || (!isPaused && countdown.isExpired);
  const isDaytime = Boolean(nightStatus?.isDaytime);

  const archetype = resolveActorArchetype(character);
  const checkpointType: CheckpointEntityType =
    activeStep?.entityType ??
    resolveCheckpointEntityType(
      mission.DefinitionMissionIdle?.category,
      mission.DefinitionMissionIdle?.baseDifficulty,
    );
  const buildingLabel = activeStep?.buildingLabel ?? 'PRÉDIO';
  const dialogueSnippet = activeStep?.dialogueSnippet;
  const isStepCompleted = activeStep?.status === 'COMPLETED';

  const resolvedWeather: WeatherType =
    mission.currentReport?.weather ?? resolveFallbackWeather(mission.id, isDaytime);
  const weatherMeta = WEATHER_BADGE_META[resolvedWeather] ?? WEATHER_BADGE_META.rain;

  const title =
    mission.currentReport?.title ??
    mission.DefinitionMissionIdle?.title ??
    'Operação nas Sombras';
  const steps = mission.currentReport?.steps ?? [];
  const totalStages = Math.max(1, mission.totalStages ?? steps.length ?? 1);
  const currentStage = Math.min(totalStages, Math.max(1, mission.currentStage ?? 1));

  // Ref mutável para o loop do Canvas ler o estado mais recente sem reiniciar o RAF
  const simStateRef = useRef({
    archetype,
    checkpointType,
    buildingLabel,
    dialogueSnippet,
    isStepCompleted,
    weather: resolvedWeather,
    isPaused,
    isReady,
    burstLabel: '',
    burstTone: 'gold' as 'gold' | 'emerald' | 'blood',
  });

  useEffect(() => {
    let burstLabel = 'ATUANDO NAS SOMBRAS...';
    let burstTone: 'gold' | 'emerald' | 'blood' = 'gold';

    if (isPaused) {
      burstLabel = '☀ CONGELADA PELO SOL';
      burstTone = 'blood';
    } else if (activeStep?.status === 'COMPLETED') {
      if (activeStep.outcomeBadge) {
        burstLabel = activeStep.outcomeBadge;
        burstTone = activeStep.passed ? 'emerald' : 'blood';
      } else {
        const succ = activeStep.successes ?? 0;
        burstLabel = activeStep.passed
          ? `✓ SUCESSO (${succ} ${succ === 1 ? 'SUCESSO' : 'SUCESSOS'})`
          : `✕ FALHA (${succ} ${succ === 1 ? 'SUCESSO' : 'SUCESSOS'})`;
        burstTone = activeStep.passed ? 'emerald' : 'blood';
      }
    } else if (isReady) {
      burstLabel = '✦ PRONTA PARA COLETA';
      burstTone = 'emerald';
    }

    simStateRef.current = {
      archetype,
      checkpointType,
      buildingLabel,
      dialogueSnippet,
      isStepCompleted,
      weather: resolvedWeather,
      isPaused,
      isReady,
      burstLabel,
      burstTone,
    };
  }, [
    activeStep,
    archetype,
    buildingLabel,
    checkpointType,
    dialogueSnippet,
    isPaused,
    isReady,
    isStepCompleted,
    resolvedWeather,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let stageWidth = Math.max(320, Math.floor(container.clientWidth));
    const stageHeight = 250;
    canvas.width = stageWidth;
    canvas.height = stageHeight;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nextW = Math.max(320, Math.floor(entry.contentRect.width));
        if (nextW !== stageWidth) {
          stageWidth = nextW;
          canvas.width = stageWidth;
          canvas.height = stageHeight;
        }
      }
    });
    resizeObserver.observe(container);

    const rainDrops = Array.from({ length: 95 }, () => ({
      x: Math.random() * stageWidth,
      y: Math.random() * stageHeight,
      len: 10 + Math.random() * 14,
      speed: 6.5 + Math.random() * 5,
    }));

    const leaves = Array.from({ length: 28 }, () => ({
      x: Math.random() * stageWidth,
      y: Math.random() * stageHeight,
      vx: -1.4 - Math.random() * 1.4,
      vy: 1.0 + Math.random() * 1.2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.08,
      color: ['#d97706', '#9a3412', '#3f6212', '#b45309'][Math.floor(Math.random() * 4)],
    }));

    const snowFlakes = Array.from({ length: 55 }, () => ({
      x: Math.random() * stageWidth,
      y: Math.random() * stageHeight,
      r: 1.2 + Math.random() * 2.2,
      vy: 0.7 + Math.random() * 1.0,
      phase: Math.random() * Math.PI * 2,
    }));

    const windStreaks = Array.from({ length: 18 }, () => ({
      x: Math.random() * stageWidth,
      y: 25 + Math.random() * (stageHeight - 75),
      len: 45 + Math.random() * 75,
      speed: 6 + Math.random() * 5,
    }));

    const stars = Array.from({ length: 36 }, (_, i) => ({
      x: ((i * 73) % 97) / 97,
      y: ((i * 41) % 61) / 100,
      phase: i * 0.8,
    }));

    const skylineBuildings = Array.from({ length: 16 }, (_, i) => ({
      x: i * 95,
      w: 72 + (i % 3) * 18,
      h: 85 + ((i * 37) % 80),
    }));

    let scrollOffset = 0;
    let frameTick = 0;
    let actorX = 70;
    let checkpointX = stageWidth * 0.68;
    let phase: 'running' | 'acting' = 'running';
    let phaseTimer = 0;
    let npcWalkAwayOffset = 0;
    let rafId = 0;

    const render = () => {
      frameTick += 1;
      const sim = simStateRef.current;
      const w = stageWidth;
      const h = stageHeight;
      const groundY = h - 46;
      const actorTargetX = Math.min(w * 0.34, 230);
      const cpStopX = sim.checkpointType === 'building' ? actorTargetX + 64 : actorTargetX + 96;

      if (!sim.isPaused) {
        if (phase === 'running') {
          scrollOffset += 2.2;
          actorX += (actorTargetX - actorX) * 0.08;
          checkpointX -= 2.2;
          if (sim.checkpointType === 'informant' && sim.isStepCompleted) {
            npcWalkAwayOffset += 1.2;
          }
          if (checkpointX <= cpStopX) {
            checkpointX = cpStopX;
            phase = 'acting';
            phaseTimer = 0;
            npcWalkAwayOffset = 0;
          }
        } else {
          phaseTimer += 1;
          if (sim.checkpointType === 'informant' && sim.isStepCompleted) {
            npcWalkAwayOffset += 0.9;
          }
          if (phaseTimer > 210 && !sim.isReady) {
            phase = 'running';
            checkpointX = w + 120;
            npcWalkAwayOffset = 0;
          }
        }
      }

      // 1. Céu coerente com clima & hora
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      if (sim.isPaused) {
        skyGrad.addColorStop(0, '#1f090d');
        skyGrad.addColorStop(0.6, '#2b0d12');
        skyGrad.addColorStop(1, '#3b1518');
      } else if (sim.weather === 'sunny') {
        skyGrad.addColorStop(0, '#1e3a5f');
        skyGrad.addColorStop(0.6, '#475569');
        skyGrad.addColorStop(1, '#78350f');
      } else if (sim.weather === 'overcast_day') {
        skyGrad.addColorStop(0, '#334155');
        skyGrad.addColorStop(0.6, '#475569');
        skyGrad.addColorStop(1, '#1e293b');
      } else if (sim.weather === 'storm') {
        skyGrad.addColorStop(0, '#04050a');
        skyGrad.addColorStop(0.6, '#0b0e18');
        skyGrad.addColorStop(1, '#14111c');
      } else {
        skyGrad.addColorStop(0, '#06080f');
        skyGrad.addColorStop(0.6, '#101320');
        skyGrad.addColorStop(1, '#1a141b');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Flash de relâmpago em tempestade
      if (sim.weather === 'storm' && !sim.isPaused) {
        const boltCycle = frameTick % 260;
        if (boltCycle === 14 || boltCycle === 17) {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
          ctx.fillRect(0, 0, w, groundY);
        }
      }

      // Estrelas em noite limpa
      if (sim.weather === 'clear_night' && !sim.isPaused) {
        for (const s of stars) {
          const alpha = 0.35 + Math.sin(frameTick * 0.05 + s.phase) * 0.3;
          ctx.fillStyle = `rgba(248, 250, 252, ${alpha})`;
          ctx.fillRect(s.x * w, s.y * groundY, 1.8, 1.8);
        }
      }

      // Lua / Sol
      if (sim.weather === 'sunny' && !sim.isPaused) {
        const halo = ctx.createRadialGradient(w - 110, 56, 8, w - 110, 56, 48);
        halo.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
        halo.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(w - 110, 56, 48, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(w - 110, 56, 20, 0, Math.PI * 2);
        ctx.fillStyle = sim.isPaused
          ? 'rgba(248, 113, 113, 0.32)'
          : sim.weather === 'clear_night'
            ? 'rgba(241, 245, 249, 0.45)'
            : 'rgba(229, 199, 107, 0.2)';
        ctx.fill();
      }

      // 2. Skyline Parallax
      const totalSpan = 16 * 95;
      for (const b of skylineBuildings) {
        const bx = (((b.x - scrollOffset * 0.35) % totalSpan) + totalSpan) % totalSpan - 100;
        ctx.fillStyle = '#0b0d14';
        ctx.fillRect(bx, groundY - b.h, b.w, b.h);
        ctx.strokeStyle = 'rgba(201, 168, 76, 0.08)';
        ctx.strokeRect(bx, groundY - b.h, b.w, b.h);

        ctx.fillStyle = 'rgba(229, 199, 107, 0.13)';
        for (let wy = groundY - b.h + 14; wy < groundY - 18; wy += 22) {
          ctx.fillRect(bx + 12, wy, 7, 9);
          ctx.fillRect(bx + 30, wy, 7, 9);
        }
      }

      // 3. Postes de Luz com Cone de Névoa
      const lampSpacing = 250;
      for (let i = -1; i < Math.ceil(w / lampSpacing) + 2; i++) {
        const lx = i * lampSpacing - (scrollOffset % lampSpacing);
        ctx.strokeStyle = '#2d2d36';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx, groundY);
        ctx.lineTo(lx, groundY - 115);
        ctx.lineTo(lx + 16, groundY - 115);
        ctx.stroke();

        const cone = ctx.createRadialGradient(
          lx + 16,
          groundY - 112,
          3,
          lx + 16,
          groundY - 52,
          85,
        );
        cone.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
        cone.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(lx + 16, groundY - 115);
        ctx.lineTo(lx - 50, groundY);
        ctx.lineTo(lx + 84, groundY);
        ctx.closePath();
        ctx.fill();
      }

      // 4. Asfalto Molhado
      ctx.fillStyle = '#0e0e13';
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = 'rgba(201, 168, 76, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      ctx.fillStyle = 'rgba(201, 168, 76, 0.22)';
      for (let rx = -40; rx < w + 60; rx += 70) {
        const dashX = rx - (scrollOffset % 70);
        ctx.fillRect(dashX, groundY + 20, 32, 3);
      }

      // 5. Lógica de Prédio Entra/Sai & NPC Informante
      const isActing = phase === 'acting' && !sim.isPaused;
      const isBuilding = sim.checkpointType === 'building';
      let actorAlpha = 1;
      let renderActorX = actorX;
      let doorOpen = false;
      let insideActive = false;

      if (isBuilding && isActing) {
        if (!sim.isStepCompleted && !sim.isReady) {
          // Entra pela porta e desaparece lá dentro
          doorOpen = phaseTimer < 55;
          insideActive = phaseTimer >= 35;
          if (phaseTimer < 45) {
            const t = phaseTimer / 45;
            renderActorX = actorX + (checkpointX - actorX) * t;
            actorAlpha = Math.max(0, 1 - t * 1.15);
          } else if (phaseTimer > 165) {
            // Reaparece saindo pela porta ao concluir ciclo
            doorOpen = true;
            const t = Math.min(1, (phaseTimer - 165) / 35);
            renderActorX = checkpointX - (checkpointX - actorX) * t;
            actorAlpha = t;
          } else {
            actorAlpha = 0;
          }
        } else {
          // Etapa concluída: sai pela porta e volta à calçada
          doorOpen = phaseTimer < 40;
          const t = Math.min(1, phaseTimer / 35);
          renderActorX = checkpointX - (checkpointX - actorX) * t;
          actorAlpha = t;
        }
      }

      const entityDrawX =
        sim.checkpointType === 'informant' ? checkpointX + npcWalkAwayOffset : checkpointX;

      drawCheckpointEntity(
        ctx,
        entityDrawX,
        groundY,
        w,
        frameTick,
        sim.checkpointType,
        isActing,
        sim.buildingLabel,
        doorOpen,
        insideActive,
        sim.dialogueSnippet,
      );

      const windStrength = sim.weather === 'heavy_wind' ? 1 : sim.weather === 'storm' ? 0.6 : 0;

      drawSupernaturalActor(
        ctx,
        renderActorX,
        groundY,
        frameTick,
        sim.archetype,
        phase === 'acting',
        sim.isPaused,
        actorAlpha,
        windStrength,
      );

      // 6. Pill Flutuante de Ação / Resultado
      if ((phase === 'acting' || sim.isPaused) && sim.burstLabel) {
        ctx.save();
        ctx.font = 'bold 11px Cinzel, serif';
        ctx.textAlign = 'center';
        const pillW = ctx.measureText(sim.burstLabel).width + 26;
        const bx = Math.min(w - pillW / 2 - 12, Math.max(pillW / 2 + 12, actorX + 44));
        const by = groundY - 102 - (sim.isPaused ? 0 : Math.sin(phaseTimer * 0.08) * 3);

        ctx.fillStyle = 'rgba(14, 14, 18, 0.92)';
        ctx.strokeStyle =
          sim.burstTone === 'emerald'
            ? '#34d399'
            : sim.burstTone === 'blood'
              ? '#ef4444'
              : '#c9a84c';
        ctx.lineWidth = 1.25;
        drawRoundedRect(ctx, bx - pillW / 2, by - 15, pillW, 24, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle =
          sim.burstTone === 'emerald'
            ? '#6ee7b7'
            : sim.burstTone === 'blood'
              ? '#fca5a5'
              : '#e5c76b';
        ctx.fillText(sim.burstLabel, bx, by + 1);
        ctx.restore();
      }

      // 7. Motor de Climas Dinâmicos
      if (!sim.isPaused) {
        if (sim.weather === 'rain' || sim.weather === 'storm') {
          const isStorm = sim.weather === 'storm';
          const count = isStorm ? rainDrops.length : 55;
          const vx = isStorm ? -3.4 : -1.5;
          ctx.strokeStyle = isStorm
            ? 'rgba(186, 230, 253, 0.34)'
            : 'rgba(186, 230, 253, 0.2)';
          ctx.lineWidth = 1;
          for (let i = 0; i < count; i++) {
            const d = rainDrops[i];
            d.x += vx;
            d.y += d.speed * (isStorm ? 1.3 : 1);
            if (d.y > groundY) {
              // Respingo sutil no chão
              ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
              ctx.fillRect(d.x - 2, groundY, 4, 1);
              d.y = -15;
              d.x = Math.random() * w;
            }
            if (d.x < 0) d.x = w;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x + vx * 1.8, d.y + d.len);
            ctx.stroke();
          }
        } else if (sim.weather === 'heavy_wind' || sim.weather === 'overcast_day') {
          const isHeavy = sim.weather === 'heavy_wind';
          ctx.strokeStyle = isHeavy
            ? 'rgba(226, 232, 240, 0.22)'
            : 'rgba(226, 232, 240, 0.1)';
          ctx.lineWidth = 1.2;
          for (const ws of windStreaks) {
            ws.x -= ws.speed * (isHeavy ? 1.4 : 0.7);
            if (ws.x + ws.len < 0) {
              ws.x = w + 20;
              ws.y = 25 + Math.random() * (groundY - 35);
            }
            ctx.beginPath();
            ctx.moveTo(ws.x, ws.y);
            ctx.lineTo(ws.x + ws.len, ws.y - 2);
            ctx.stroke();
          }
        } else if (sim.weather === 'falling_leaves') {
          for (const lf of leaves) {
            lf.x += lf.vx;
            lf.y += lf.vy;
            lf.angle += lf.spin;
            if (lf.y > groundY + 12 || lf.x < -20) {
              lf.x = Math.random() * (w + 60);
              lf.y = -10;
            }
            ctx.save();
            ctx.translate(lf.x, lf.y);
            ctx.rotate(lf.angle);
            ctx.fillStyle = lf.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, 4.5, 2.2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else if (sim.weather === 'fog') {
          for (let band = 0; band < 3; band++) {
            const fogY = groundY - 40 + band * 16;
            const fogX = ((frameTick * (0.35 + band * 0.18)) % (w + 260)) - 260;
            const grad = ctx.createLinearGradient(fogX, fogY, fogX + 340, fogY);
            grad.addColorStop(0, 'rgba(203, 213, 225, 0)');
            grad.addColorStop(0.5, 'rgba(203, 213, 225, 0.14)');
            grad.addColorStop(1, 'rgba(203, 213, 225, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, fogY - 12, w, 26);
          }
        } else if (sim.weather === 'snow') {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
          for (const sf of snowFlakes) {
            sf.y += sf.vy;
            sf.x += Math.sin(frameTick * 0.03 + sf.phase) * 0.55;
            if (sf.y > groundY + 20) {
              sf.y = -8;
              sf.x = Math.random() * w;
            }
            ctx.beginPath();
            ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!prefersReducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const handleVisibilityChange = () => {
      if (!document.hidden && !prefersReducedMotion) {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(render);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    rafId = window.requestAnimationFrame(render);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative overflow-hidden rounded-2xl border bg-[#07080c] shadow-[0_24px_60px_rgba(0,0,0,0.9)]',
        isPaused
          ? 'border-red-500/65'
          : isReady
            ? 'border-emerald-400/60'
            : 'border-gold-antique/40',
      )}
    >
      <canvas ref={canvasRef} className="block w-full h-[250px]" />

      {/* Overlay HUD no topo do palco */}
      <div className="pointer-events-none absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold-antique/45 bg-obsidian/85 px-3.5 py-1 backdrop-blur-md">
          <span className="font-serif text-[11px] font-bold uppercase tracking-wider text-gold-bright truncate max-w-[200px] sm:max-w-[360px]">
            {title}
          </span>
          <span className="font-mono text-[10.5px] text-parchment-warm">
            • Etapa {currentStage}/{totalStages}
          </span>
        </div>

        <div className="inline-flex items-center gap-2.5 rounded-full border border-gold-antique/45 bg-obsidian/85 px-3.5 py-1 backdrop-blur-md">
          <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-parchment-warm">
            <span>{weatherMeta.icon}</span>
            <span className="hidden sm:inline">{weatherMeta.label}</span>
          </span>
          <span className="text-lead">|</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-gold-bright">
            {isPaused || nightStatus?.isDaytime ? (
              <Sun className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-gold-bright" aria-hidden="true" />
            )}
            {nightStatus?.currentHourFormatted ?? '20:00'}
          </span>
          <span className="text-lead">|</span>
          <span
            className={cn(
              'font-mono text-xs font-bold',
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
    </div>
  );
}
