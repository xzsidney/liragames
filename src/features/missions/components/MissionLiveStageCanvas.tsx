import { useEffect, useRef } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { MissionCountdownResult } from '@/features/character/hooks/useMissionCountdown';
import type {
  ActiveIdleMissionResponse,
  ActiveMissionTimelineStep,
  CharacterDetail,
  NightStatusResponse,
} from '@/features/character/types/characterDetail';
import {
  resolveActorArchetype,
  resolveCheckpointEntityType,
  type ActorArchetype,
  type CheckpointEntityType,
} from '@/features/missions/model/missionHelpers';
import { cn } from '@/shared/lib/cn';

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

function drawCheckpointEntity(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  stageWidth: number,
  frameTick: number,
  type: CheckpointEntityType,
  isInteracting: boolean,
) {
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
) {
  const speed = isPaused ? 0 : isActing ? 0.1 : 0.26;
  const bob = isPaused ? 0 : Math.sin(frameTick * speed) * (isActing ? 1.5 : 3.5);
  const stride = isPaused ? 0 : isActing ? 2 : Math.sin(frameTick * 0.26) * 8;

  ctx.save();

  if (archetype === 'vampire') {
    const aura = ctx.createRadialGradient(x, groundY - 38, 4, x, groundY - 38, 46);
    aura.addColorStop(0, 'rgba(185, 28, 28, 0.35)');
    aura.addColorStop(1, 'rgba(185, 28, 28, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, groundY - 38, 46, 0, Math.PI * 2);
    ctx.fill();

    // Capa esvoaçante
    ctx.fillStyle = '#450a0e';
    ctx.beginPath();
    ctx.moveTo(x - 4, groundY - 48 + bob);
    ctx.lineTo(x - 28 - Math.abs(stride), groundY - 10);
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

  const archetype = resolveActorArchetype(character);
  const checkpointType = resolveCheckpointEntityType(
    mission.DefinitionMissionIdle?.category,
    mission.DefinitionMissionIdle?.baseDifficulty,
  );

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
      const succ = activeStep.successes ?? 0;
      burstLabel = activeStep.passed
        ? `✓ SUCESSO (${succ} ${succ === 1 ? 'SUCESSO' : 'SUCESSOS'})`
        : `✕ FALHA (${succ} ${succ === 1 ? 'SUCESSO' : 'SUCESSOS'})`;
      burstTone = activeStep.passed ? 'emerald' : 'blood';
    } else if (isReady) {
      burstLabel = '✦ PRONTA PARA COLETA';
      burstTone = 'emerald';
    }

    simStateRef.current = {
      archetype,
      checkpointType,
      isPaused,
      isReady,
      burstLabel,
      burstTone,
    };
  }, [activeStep, archetype, checkpointType, isPaused, isReady]);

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

    const rainDrops = Array.from({ length: 65 }, () => ({
      x: Math.random() * stageWidth,
      y: Math.random() * stageHeight,
      len: 10 + Math.random() * 12,
      speed: 6.5 + Math.random() * 4.5,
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
    let rafId = 0;

    const render = () => {
      frameTick += 1;
      const sim = simStateRef.current;
      const w = stageWidth;
      const h = stageHeight;
      const groundY = h - 46;
      const actorTargetX = Math.min(w * 0.34, 230);
      const cpStopX = actorTargetX + 96;

      if (!sim.isPaused) {
        if (phase === 'running') {
          scrollOffset += 2.2;
          actorX += (actorTargetX - actorX) * 0.08;
          checkpointX -= 2.2;
          if (checkpointX <= cpStopX) {
            checkpointX = cpStopX;
            phase = 'acting';
            phaseTimer = 0;
          }
        } else {
          phaseTimer += 1;
          if (phaseTimer > 210 && !sim.isReady) {
            phase = 'running';
            checkpointX = w + 120;
          }
        }
      }

      // 1. Céu Noturno (ou tom avermelhado se congelada pelo sol)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      if (sim.isPaused) {
        skyGrad.addColorStop(0, '#1f090d');
        skyGrad.addColorStop(0.6, '#2b0d12');
        skyGrad.addColorStop(1, '#3b1518');
      } else {
        skyGrad.addColorStop(0, '#06080f');
        skyGrad.addColorStop(0.6, '#101320');
        skyGrad.addColorStop(1, '#1a141b');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Lua / Sol
      ctx.beginPath();
      ctx.arc(w - 110, 56, 20, 0, Math.PI * 2);
      ctx.fillStyle = sim.isPaused
        ? 'rgba(248, 113, 113, 0.32)'
        : 'rgba(229, 199, 107, 0.2)';
      ctx.fill();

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

      // 5. Entidade Checkpoint & Ator
      drawCheckpointEntity(
        ctx,
        checkpointX,
        groundY,
        w,
        frameTick,
        sim.checkpointType,
        phase === 'acting' && !sim.isPaused,
      );
      drawSupernaturalActor(
        ctx,
        actorX,
        groundY,
        frameTick,
        sim.archetype,
        phase === 'acting',
        sim.isPaused,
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

      // 7. Chuva Atmosférica
      if (!sim.isPaused) {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.2)';
        ctx.lineWidth = 1;
        for (const d of rainDrops) {
          d.x -= 1.6;
          d.y += d.speed;
          if (d.y > h) {
            d.y = -15;
            d.x = Math.random() * w;
          }
          if (d.x < 0) d.x = w;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - 3, d.y + d.len);
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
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
