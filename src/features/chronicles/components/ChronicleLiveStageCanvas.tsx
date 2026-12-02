import { useEffect, useMemo, useRef } from 'react';
import {
  mapStoryNodeToStageScene,
  type ChronicleActionType,
  type ChronicleActiveSpeakerSide,
  type ChronicleRightActor,
  type ChronicleSceneAtmosphere,
  type ChronicleSceneBackdrop,
} from '@/features/chronicles/model/chronicleStageMapper';
import type { StoryChoice, StoryNode } from '@/features/chronicles/types/story';
import { cn } from '@/shared/lib/cn';

export type ChronicleActionPulse =
  | 'idle'
  | 'acting'
  | 'success'
  | 'critical'
  | 'messy'
  | 'failure';

export interface ChronicleLiveStageCanvasProps {
  node: StoryNode;
  adventureTitle?: string | null;
  characterName?: string | null;
  hunger: number;
  activeChoice?: StoryChoice | null;
  actionPulse?: ChronicleActionPulse;
  className?: string;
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

function drawSpeechDotsBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  frameTick: number,
  reducedMotion: boolean,
) {
  const bw = 46;
  const bh = 20;
  const bx = x - bw / 2;
  const by = y - bh;

  ctx.save();
  ctx.fillStyle = 'rgba(13, 13, 15, 0.92)';
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.8)';
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, bx, by, bw, bh, 9);
  ctx.fill();
  ctx.stroke();

  // Pontinha do balão
  ctx.fillStyle = 'rgba(13, 13, 15, 0.92)';
  ctx.beginPath();
  ctx.moveTo(x - 4, y);
  ctx.lineTo(x + 4, y);
  ctx.lineTo(x, y + 5);
  ctx.closePath();
  ctx.fill();

  const activeDot = reducedMotion ? 2 : Math.floor(frameTick / 16) % 3;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i <= activeDot ? '#e5c76b' : 'rgba(201, 168, 76, 0.32)';
    ctx.beginPath();
    ctx.arc(x - 10 + i * 10, by + bh / 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlayerVampireActor(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  frameTick: number,
  isSpeaking: boolean,
  isActing: boolean,
  actionType: ChronicleActionType,
  reducedMotion: boolean,
) {
  const isStealth = actionType === 'stealth';
  const isInvestigating = actionType === 'investigation';
  const isCombat = actionType === 'combat';
  const isFeeding = actionType === 'feeding';
  const crouchY = isStealth ? 8 : 0;

  const breath = reducedMotion
    ? 0
    : Math.sin(frameTick * (isCombat ? 0.14 : 0.055)) * (isCombat ? 2.4 : 1.6);
  const capeSway = reducedMotion
    ? 0
    : Math.sin(frameTick * (isCombat || actionType === 'travel' ? 0.14 : 0.07)) * 4.5 +
      (isActing || isCombat ? 7 : 0);

  ctx.save();

  // Aura vampírica / foco quando falando ou agindo
  const auraRadius = isActing || isCombat || isFeeding ? 66 : isSpeaking ? 60 : isStealth ? 34 : 48;
  const aura = ctx.createRadialGradient(x, groundY - 46 + crouchY, 6, x, groundY - 46 + crouchY, auraRadius);
  aura.addColorStop(
    0,
    isCombat || isFeeding
      ? 'rgba(220, 38, 38, 0.36)'
      : isActing
        ? 'rgba(201, 168, 76, 0.34)'
        : isSpeaking
          ? 'rgba(201, 168, 76, 0.26)'
          : isStealth
            ? 'rgba(138, 3, 3, 0.16)'
            : 'rgba(138, 3, 3, 0.32)',
  );
  aura.addColorStop(1, 'rgba(13, 13, 15, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(x, groundY - 46 + crouchY, auraRadius, 0, Math.PI * 2);
  ctx.fill();

  // Capa carmesim fluida
  ctx.fillStyle = '#5c070b';
  ctx.beginPath();
  ctx.moveTo(x - 5, groundY - 62 + breath + crouchY);
  ctx.lineTo(x - 34 - capeSway, groundY - 8);
  ctx.lineTo(x + 6, groundY - 12);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(138, 3, 3, 0.7)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Cabeça pálida & olhos rubros
  ctx.fillStyle = '#f3efe6';
  ctx.beginPath();
  ctx.arc(x, groundY - 72 + breath + crouchY, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 3.5, groundY - 74 + breath + crouchY, 3.5, 2.2);

  // Tronco e pernas
  ctx.fillStyle = '#141419';
  ctx.fillRect(x - 9, groundY - 60 + breath + crouchY, 18, 36 - crouchY * 0.5);
  ctx.fillStyle = '#0d0d11';
  const stride =
    !reducedMotion && (isInvestigating || actionType === 'travel' || isCombat)
      ? Math.sin(frameTick * (isCombat ? 0.2 : 0.1)) * 4
      : 0;
  ctx.fillRect(x - 7 + stride, groundY - 24, 6, 24);
  ctx.fillRect(x + 1 - stride, groundY - 24, 6, 24);

  // Gola alta estilizada
  ctx.fillStyle = '#8A0303';
  ctx.beginPath();
  ctx.moveTo(x - 10, groundY - 60 + breath + crouchY);
  ctx.lineTo(x - 14, groundY - 69 + breath + crouchY);
  ctx.lineTo(x - 4, groundY - 61 + breath + crouchY);
  ctx.closePath();
  ctx.fill();

  // Lanterna com cone de luz varrendo o cômodo na investigação
  if (isInvestigating) {
    const sweepAngle = reducedMotion ? 0.15 : Math.sin(frameTick * 0.045) * 0.35 + 0.12;
    const handX = x + 12;
    const handY = groundY - 42 + breath;
    const beamLen = 145;
    const tipX = handX + Math.cos(sweepAngle) * beamLen;
    const tipY = handY + Math.sin(sweepAngle) * beamLen * 0.55;

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(handX - 3, handY - 2, 12, 4.5);

    const beamGrad = ctx.createRadialGradient(handX + 8, handY, 4, tipX, tipY, 110);
    beamGrad.addColorStop(0, 'rgba(253, 224, 71, 0.38)');
    beamGrad.addColorStop(0.55, 'rgba(253, 224, 71, 0.16)');
    beamGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(handX + 8, handY);
    ctx.lineTo(tipX - 18, tipY - 34);
    ctx.lineTo(tipX + 26, tipY + 34);
    ctx.closePath();
    ctx.fill();

    // Brilho de pista no chão
    const cluePulse = reducedMotion ? 0.8 : 0.45 + Math.sin(frameTick * 0.12) * 0.45;
    ctx.fillStyle = `rgba(229, 199, 107, ${cluePulse})`;
    ctx.beginPath();
    ctx.arc(tipX - 8, groundY - 6, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Braço em guarda/golpe no combate
  if (isCombat) {
    const punch = reducedMotion ? 8 : Math.max(0, Math.sin(frameTick * 0.22)) * 16;
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x + 6, groundY - 50 + breath, 14 + punch, 5);
    ctx.fillStyle = '#f3efe6';
    ctx.beginPath();
    ctx.arc(x + 21 + punch, groundY - 47.5 + breath, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isSpeaking && !isCombat && !isInvestigating) {
    drawSpeechDotsBubble(ctx, x, groundY - 94 + breath + crouchY, frameTick, reducedMotion);
  }

  ctx.restore();
}

function drawRightActor(
  ctx: CanvasRenderingContext2D,
  actor: ChronicleRightActor,
  x: number,
  groundY: number,
  frameTick: number,
  isSpeaking: boolean,
  reducedMotion: boolean,
) {
  if (actor === 'none') return;

  const breath = reducedMotion ? 0 : Math.sin(frameTick * 0.05 + 1.4) * 1.4;
  ctx.save();

  // Halo de destaque quando está falando
  if (isSpeaking) {
    const halo = ctx.createRadialGradient(x, groundY - 46, 6, x, groundY - 46, 64);
    halo.addColorStop(0, 'rgba(201, 168, 76, 0.34)');
    halo.addColorStop(1, 'rgba(201, 168, 76, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, groundY - 46, 64, 0, Math.PI * 2);
    ctx.fill();
  }

  if (actor === 'phone') {
    // Mesa / aparador escuro
    ctx.fillStyle = '#14151c';
    ctx.strokeStyle = 'rgba(201, 168, 76, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.fillRect(x - 24, groundY - 36, 48, 6);
    ctx.strokeRect(x - 24, groundY - 36, 48, 6);
    ctx.fillRect(x - 18, groundY - 30, 5, 30);
    ctx.fillRect(x + 13, groundY - 30, 5, 30);

    // Smartphone sobre a mesa
    ctx.fillStyle = '#090b10';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, x - 9, groundY - 56, 18, 20, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.fillRect(x - 6, groundY - 52, 12, 12);

    // Ondas azuis / douradas pulsando
    const wavePulse = reducedMotion ? 0.5 : (frameTick % 60) / 60;
    for (let i = 0; i < 2; i++) {
      const t = (wavePulse + i * 0.5) % 1;
      const radius = 14 + t * 28;
      ctx.strokeStyle =
        i === 0
          ? `rgba(56, 189, 248, ${(1 - t) * 0.75})`
          : `rgba(201, 168, 76, ${(1 - t) * 0.65})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, groundY - 46, radius, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    if (isSpeaking) {
      drawSpeechDotsBubble(ctx, x, groundY - 76, frameTick, reducedMotion);
    }
    ctx.restore();
    return;
  }

  if (actor === 'victim') {
    // Aura sutil de alvo
    const targetAura = ctx.createRadialGradient(x, groundY - 44, 4, x, groundY - 44, 44);
    targetAura.addColorStop(0, 'rgba(239, 68, 68, 0.22)');
    targetAura.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = targetAura;
    ctx.beginPath();
    ctx.arc(x, groundY - 44, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isSpeaking ? '#e2e8f0' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(x, groundY - 68 + breath, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 8, groundY - 57 + breath, 16, 33);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 6, groundY - 24, 5, 24);
    ctx.fillRect(x + 1, groundY - 24, 5, 24);
  } else if (actor === 'vampire_noble') {
    // Capa nobre escura com borda dourada/carmesim
    ctx.fillStyle = '#2a080d';
    ctx.beginPath();
    ctx.moveTo(x + 5, groundY - 63 + breath);
    ctx.lineTo(x + 32, groundY - 8);
    ctx.lineTo(x - 7, groundY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 168, 76, 0.6)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Gola alta aristocrática
    ctx.fillStyle = '#8A0303';
    ctx.beginPath();
    ctx.moveTo(x + 8, groundY - 60 + breath);
    ctx.lineTo(x + 15, groundY - 73 + breath);
    ctx.lineTo(x + 2, groundY - 62 + breath);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f3efe6';
    ctx.beginPath();
    ctx.arc(x, groundY - 72 + breath, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C9A84C';
    ctx.fillRect(x - 7, groundY - 74 + breath, 3.5, 2);

    ctx.fillStyle = '#14141a';
    ctx.fillRect(x - 9, groundY - 60 + breath, 18, 36);
    ctx.fillRect(x - 7, groundY - 24, 6, 24);
    ctx.fillRect(x + 1, groundY - 24, 6, 24);
  } else if (actor === 'guard') {
    // Silhueta tática armada com lanterna/mira
    ctx.fillStyle = isSpeaking ? '#cbd5e1' : '#788496';
    ctx.beginPath();
    ctx.arc(x, groundY - 70 + breath, 9, 0, Math.PI * 2);
    ctx.fill();

    // Boné / capacete
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 10, groundY - 79 + breath, 19, 6);
    ctx.fillRect(x - 14, groundY - 75 + breath, 8, 2.5);

    ctx.fillStyle = '#1f2937';
    ctx.fillRect(x - 10, groundY - 59 + breath, 20, 35);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 7, groundY - 24, 6, 24);
    ctx.fillRect(x + 2, groundY - 24, 6, 24);

    // Arma/lanterna apontando para a esquerda
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x - 26, groundY - 48 + breath, 22, 4);

    // Cone de lanterna tática
    const beam = ctx.createLinearGradient(x - 26, groundY - 46 + breath, x - 145, groundY - 40);
    beam.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
    beam.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 26, groundY - 46 + breath);
    ctx.lineTo(x - 145, groundY - 74);
    ctx.lineTo(x - 145, groundY - 14);
    ctx.closePath();
    ctx.fill();
  } else {
    // informant: chapéu + sobretudo misterioso
    ctx.fillStyle = isSpeaking ? '#e2e8f0' : '#94a3b8';
    ctx.beginPath();
    ctx.arc(x, groundY - 69 + breath, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // Chapéu fedora
    ctx.fillStyle = '#161821';
    ctx.fillRect(x - 14, groundY - 76 + breath, 28, 3);
    ctx.fillRect(x - 8, groundY - 84 + breath, 16, 8);

    // Sobretudo
    ctx.fillStyle = isSpeaking ? '#334155' : '#262b38';
    ctx.fillRect(x - 9, groundY - 58 + breath, 18, 36);
    ctx.fillStyle = '#141720';
    ctx.fillRect(x - 6, groundY - 22, 5, 22);
    ctx.fillRect(x + 1, groundY - 22, 5, 22);
  }

  if (isSpeaking) {
    drawSpeechDotsBubble(ctx, x, groundY - 94 + breath, frameTick, reducedMotion);
  }

  ctx.restore();
}

function drawAlleyBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  frameTick: number,
  reducedMotion: boolean,
) {
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, '#06070c');
  sky.addColorStop(0.6, '#0f121e');
  sky.addColorStop(1, '#1a1218');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Lua discreta
  ctx.beginPath();
  ctx.arc(w * 0.78, 58, 22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(229, 199, 107, 0.18)';
  ctx.fill();

  // Prédios em paralaxe suave
  const drift = reducedMotion ? 0 : Math.sin(frameTick * 0.008) * 6;
  const buildings = [
    { x: -10, bw: w * 0.16, bh: 170 },
    { x: w * 0.13, bw: w * 0.15, bh: 135 },
    { x: w * 0.3, bw: w * 0.18, bh: 195 },
    { x: w * 0.52, bw: w * 0.16, bh: 150 },
    { x: w * 0.7, bw: w * 0.17, bh: 185 },
    { x: w * 0.85, bw: w * 0.18, bh: 145 },
  ];

  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    const bx = b.x + drift * (i % 2 === 0 ? 0.5 : 1);
    ctx.fillStyle = i % 2 === 0 ? '#0b0d14' : '#10121c';
    ctx.fillRect(bx, groundY - b.bh, b.bw, b.bh);
    ctx.strokeStyle = 'rgba(201, 168, 76, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, groundY - b.bh, b.bw, b.bh);

    ctx.fillStyle = 'rgba(229, 199, 107, 0.12)';
    for (let wy = groundY - b.bh + 18; wy < groundY - 30; wy += 24) {
      ctx.fillRect(bx + 14, wy, 8, 10);
      if (b.bw > 85) ctx.fillRect(bx + 36, wy, 8, 10);
    }
  }

  // 2 letreiros neon vetoriais discretos (carmesim & ciano)
  const neonFlicker = reducedMotion ? 1 : 0.82 + Math.sin(frameTick * 0.18) * 0.18;
  ctx.save();
  ctx.globalAlpha = neonFlicker;
  ctx.fillStyle = 'rgba(13, 13, 15, 0.92)';
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, w * 0.16, groundY - 122, 62, 18, 3);
  ctx.fill();
  ctx.stroke();
  ctx.font = 'bold 9px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fca5a5';
  ctx.fillText('NOCTURNA', w * 0.16 + 31, groundY - 109.5);

  ctx.strokeStyle = '#22d3ee';
  drawRoundedRect(ctx, w * 0.72, groundY - 140, 52, 17, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a5f3fc';
  ctx.fillText('24H', w * 0.72 + 26, groundY - 128);
  ctx.restore();

  // Postes de luz com cones amarelos
  const lampPositions = [w * 0.24, w * 0.68];
  for (const lx of lampPositions) {
    ctx.strokeStyle = '#2b2b34';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, groundY);
    ctx.lineTo(lx, groundY - 145);
    ctx.lineTo(lx + 18, groundY - 145);
    ctx.stroke();

    const cone = ctx.createRadialGradient(lx + 18, groundY - 142, 4, lx + 18, groundY - 62, 105);
    cone.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
    cone.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(lx + 18, groundY - 145);
    ctx.lineTo(lx - 65, groundY);
    ctx.lineTo(lx + 100, groundY);
    ctx.closePath();
    ctx.fill();
  }

  // Calçada / asfalto molhado
  ctx.fillStyle = '#0d0d12';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(w, groundY);
  ctx.stroke();
}

function drawRoomBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  frameTick: number,
  rainDrops: Array<{ x: number; y: number; len: number; speed: number }>,
  reducedMotion: boolean,
) {
  // Parede escura interior
  const wall = ctx.createLinearGradient(0, 0, 0, groundY);
  wall.addColorStop(0, '#0b0c12');
  wall.addColorStop(1, '#15151e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, groundY);

  // Janela grande ao fundo mostrando a cidade chuvosa à noite
  const winW = Math.min(240, w * 0.34);
  const winH = Math.min(155, groundY * 0.56);
  const winX = w * 0.5 - winW * 0.5;
  const winY = Math.max(28, groundY - winH - 58);

  ctx.save();
  ctx.beginPath();
  ctx.rect(winX, winY, winW, winH);
  ctx.clip();

  // Céu noturno atrás da janela
  ctx.fillStyle = '#060810';
  ctx.fillRect(winX, winY, winW, winH);

  // Prédios distantes fora da janela
  ctx.fillStyle = '#0d111b';
  for (let i = 0; i < 6; i++) {
    const bx = winX + i * (winW / 6);
    const bh = 45 + ((i * 29) % 55);
    ctx.fillRect(bx, winY + winH - bh, winW / 6 - 3, bh);
    ctx.fillStyle = 'rgba(201, 168, 76, 0.16)';
    ctx.fillRect(bx + 6, winY + winH - bh + 12, 4, 5);
    ctx.fillStyle = '#0d111b';
  }

  // Chuva escorrendo DO LADO DE FORA da janela
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 36; i++) {
    const d = rainDrops[i % rainDrops.length];
    const rx = winX + ((d.x * 0.7) % winW);
    const ry = winY + ((d.y + (reducedMotion ? 0 : frameTick * d.speed * 0.65)) % winH);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 2.5, ry + 10);
    ctx.stroke();
  }
  ctx.restore();

  // Moldura da janela
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(winX, winY, winW, winH);
  ctx.beginPath();
  ctx.moveTo(winX + winW / 2, winY);
  ctx.lineTo(winX + winW / 2, winY + winH);
  ctx.moveTo(winX, winY + winH / 2);
  ctx.lineTo(winX + winW, winY + winH / 2);
  ctx.stroke();

  // Silhueta minimalista de cama à esquerda-centro
  ctx.fillStyle = '#121218';
  ctx.fillRect(w * 0.12, groundY - 30, 115, 30);
  ctx.fillRect(w * 0.12, groundY - 52, 10, 52);
  ctx.fillStyle = '#2a0d12';
  ctx.fillRect(w * 0.12 + 12, groundY - 34, 96, 10);

  // Mesa lateral e abajur emitindo cone de luz quente
  const lampX = w * 0.42;
  ctx.fillStyle = '#16161d';
  ctx.fillRect(lampX - 18, groundY - 34, 36, 34);
  ctx.fillStyle = '#C9A84C';
  ctx.fillRect(lampX - 2, groundY - 52, 4, 18);
  ctx.fillStyle = '#e5c76b';
  ctx.beginPath();
  ctx.moveTo(lampX - 11, groundY - 52);
  ctx.lineTo(lampX + 11, groundY - 52);
  ctx.lineTo(lampX + 7, groundY - 66);
  ctx.lineTo(lampX - 7, groundY - 66);
  ctx.closePath();
  ctx.fill();

  const warmCone = ctx.createRadialGradient(lampX, groundY - 54, 4, lampX, groundY - 22, 95);
  warmCone.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
  warmCone.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = warmCone;
  ctx.beginPath();
  ctx.moveTo(lampX - 10, groundY - 52);
  ctx.lineTo(lampX - 68, groundY);
  ctx.lineTo(lampX + 68, groundY);
  ctx.lineTo(lampX + 10, groundY - 52);
  ctx.closePath();
  ctx.fill();

  // Piso interior
  ctx.fillStyle = '#09090d';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.24)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(w, groundY);
  ctx.stroke();
}

function drawCorridorBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  frameTick: number,
  reducedMotion: boolean,
) {
  ctx.fillStyle = '#08090d';
  ctx.fillRect(0, 0, w, h);

  const vpX = w * 0.5;
  const vpY = groundY * 0.45;
  const innerW = w * 0.24;
  const innerH = groundY * 0.44;
  const innerLeft = vpX - innerW / 2;
  const innerTop = vpY - innerH / 2;

  // Parede do fundo
  ctx.fillStyle = '#0d0e14';
  ctx.fillRect(innerLeft, innerTop, innerW, innerH);

  // Linhas de perspectiva do corredor
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.2)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(innerLeft, innerTop, innerW, innerH);
  const corners = [
    [0, 0, innerLeft, innerTop],
    [w, 0, innerLeft + innerW, innerTop],
    [0, groundY, innerLeft, innerTop + innerH],
    [w, groundY, innerLeft + innerW, innerTop + innerH],
  ];
  for (const [x1, y1, x2, y2] of corners) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Portas laterais com faixa de luz sob uma porta
  ctx.fillStyle = '#12131b';
  ctx.fillRect(w * 0.08, groundY - 155, 58, 155);
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.28)';
  ctx.strokeRect(w * 0.08, groundY - 155, 58, 155);

  ctx.fillRect(w * 0.82, groundY - 155, 58, 155);
  ctx.strokeRect(w * 0.82, groundY - 155, 58, 155);

  // Faixa de luz dourada vazando por baixo da porta da direita
  const doorGlow = ctx.createLinearGradient(w * 0.82, groundY, w * 0.72, groundY + 18);
  doorGlow.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
  doorGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = doorGlow;
  ctx.beginPath();
  ctx.moveTo(w * 0.82, groundY);
  ctx.lineTo(w * 0.82 + 58, groundY);
  ctx.lineTo(w * 0.82 + 40, groundY + 24);
  ctx.lineTo(w * 0.72, groundY + 24);
  ctx.closePath();
  ctx.fill();

  // Lâmpada fluorescente superior com flicker sutil
  const flickerRoll = reducedMotion ? 1 : (frameTick % 140 < 6 ? 0.35 : 0.92 + Math.sin(frameTick * 0.25) * 0.08);
  ctx.save();
  ctx.globalAlpha = flickerRoll;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(vpX - 36, 22, 72, 4);

  const lightCone = ctx.createRadialGradient(vpX, 24, 8, vpX, groundY * 0.55, groundY * 0.85);
  lightCone.addColorStop(0, 'rgba(226, 232, 240, 0.2)');
  lightCone.addColorStop(1, 'rgba(226, 232, 240, 0)');
  ctx.fillStyle = lightCone;
  ctx.beginPath();
  ctx.moveTo(vpX - 36, 26);
  ctx.lineTo(vpX - 180, groundY);
  ctx.lineTo(vpX + 180, groundY);
  ctx.lineTo(vpX + 36, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Piso
  ctx.fillStyle = '#0c0c10';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.26)';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(w, groundY);
  ctx.stroke();
}

function drawSewerBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  frameTick: number,
  reducedMotion: boolean,
) {
  ctx.fillStyle = '#07090b';
  ctx.fillRect(0, 0, w, h);

  // Arcos subterrâneos em perspectiva
  const archCount = 4;
  for (let i = 0; i < archCount; i++) {
    const scale = 1 - i * 0.17;
    const radiusX = w * 0.44 * scale;
    const radiusY = groundY * 0.85 * scale;
    ctx.strokeStyle = `rgba(148, 163, 184, ${0.18 - i * 0.03})`;
    ctx.lineWidth = 4 - i * 0.6;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, groundY, radiusX, radiusY, 0, Math.PI, 0);
    ctx.stroke();
  }

  // Luz fria filtrada do alto
  const grateGlow = ctx.createRadialGradient(w * 0.5, 18, 6, w * 0.5, groundY * 0.55, 160);
  grateGlow.addColorStop(0, 'rgba(148, 163, 184, 0.2)');
  grateGlow.addColorStop(1, 'rgba(13, 13, 15, 0)');
  ctx.fillStyle = grateGlow;
  ctx.fillRect(0, 0, w, groundY);

  // Água escura refletindo no piso
  const waterGrad = ctx.createLinearGradient(0, groundY, 0, h);
  waterGrad.addColorStop(0, '#0a1218');
  waterGrad.addColorStop(1, '#05070a');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, groundY, w, h - groundY);

  // Ondulações sutis na água
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  const rippleShift = reducedMotion ? 0 : Math.sin(frameTick * 0.05) * 10;
  for (let i = 0; i < 4; i++) {
    const ry = groundY + 14 + i * 11;
    ctx.beginPath();
    ctx.moveTo(w * 0.2 + i * 35 + rippleShift, ry);
    ctx.lineTo(w * 0.48 + i * 25 + rippleShift, ry);
    ctx.stroke();
  }
}

function drawSalonBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
) {
  const wall = ctx.createLinearGradient(0, 0, 0, groundY);
  wall.addColorStop(0, '#09080c');
  wall.addColorStop(0.6, '#140c12');
  wall.addColorStop(1, '#1d1016');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, groundY);

  // Cortinados carmesim sutis ao fundo
  ctx.fillStyle = 'rgba(138, 3, 3, 0.22)';
  ctx.fillRect(w * 0.34, 0, w * 0.32, groundY);

  // Colunas escuras com detalhes em ouro antigo
  const colPositions = [w * 0.14, w * 0.32, w * 0.68, w * 0.86];
  for (const cx of colPositions) {
    ctx.fillStyle = '#111117';
    ctx.fillRect(cx - 14, 0, 28, groundY);
    ctx.strokeStyle = 'rgba(201, 168, 76, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(cx - 14, 0, 28, groundY);

    // Capitel & base dourados
    ctx.fillStyle = '#C9A84C';
    ctx.fillRect(cx - 18, 12, 36, 5);
    ctx.fillRect(cx - 18, groundY - 8, 36, 8);
  }

  // Holofotes suaves vindos do teto
  const spotPositions = [w * 0.3, w * 0.5, w * 0.7];
  for (const sx of spotPositions) {
    const spot = ctx.createRadialGradient(sx, 14, 4, sx, groundY * 0.65, 130);
    spot.addColorStop(0, 'rgba(229, 199, 107, 0.22)');
    spot.addColorStop(1, 'rgba(229, 199, 107, 0)');
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.moveTo(sx - 12, 0);
    ctx.lineTo(sx - 85, groundY);
    ctx.lineTo(sx + 85, groundY);
    ctx.lineTo(sx + 12, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Piso de mármore escuro
  ctx.fillStyle = '#0b0a0f';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = 'rgba(201, 168, 76, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(w, groundY);
  ctx.stroke();
}

export function ChronicleLiveStageCanvas({
  node,
  adventureTitle,
  characterName,
  hunger,
  activeChoice = null,
  actionPulse = 'idle',
  className,
}: ChronicleLiveStageCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const staticDrawRef = useRef<(() => void) | null>(null);

  const scene = useMemo(
    () => mapStoryNodeToStageScene(node, adventureTitle, characterName, activeChoice),
    [node, adventureTitle, characterName, activeChoice],
  );

  const simRef = useRef<{
    backdrop: ChronicleSceneBackdrop;
    atmosphere: ChronicleSceneAtmosphere;
    rightActor: ChronicleRightActor;
    activeSpeakerSide: ChronicleActiveSpeakerSide;
    actionType: ChronicleActionType;
    actionPulse: ChronicleActionPulse;
    flashStrength: number;
    flashColor: string;
    lastPulse: ChronicleActionPulse;
  }>({
    backdrop: scene.backdrop,
    atmosphere: scene.atmosphere,
    rightActor: scene.rightActor,
    activeSpeakerSide: scene.activeSpeakerSide,
    actionType: scene.actionType,
    actionPulse,
    flashStrength: 0,
    flashColor: 'rgba(201, 168, 76, 0.25)',
    lastPulse: 'idle',
  });

  useEffect(() => {
    const prevPulse = simRef.current.lastPulse;
    let flashStrength = simRef.current.flashStrength;
    let flashColor = simRef.current.flashColor;

    if (actionPulse !== prevPulse) {
      if (actionPulse === 'success') {
        flashStrength = 1;
        flashColor = 'rgba(52, 211, 153, 0.28)';
      } else if (actionPulse === 'critical') {
        flashStrength = 1;
        flashColor = 'rgba(229, 199, 107, 0.36)';
      } else if (actionPulse === 'messy') {
        flashStrength = 1;
        flashColor = 'rgba(239, 68, 68, 0.3)';
      } else if (actionPulse === 'failure') {
        flashStrength = 1;
        flashColor = 'rgba(138, 3, 3, 0.38)';
      }
    }

    simRef.current = {
      backdrop: scene.backdrop,
      atmosphere: scene.atmosphere,
      rightActor: scene.rightActor,
      activeSpeakerSide: scene.activeSpeakerSide,
      actionType: scene.actionType,
      actionPulse,
      flashStrength,
      flashColor,
      lastPulse: actionPulse,
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      staticDrawRef.current?.();
    }
  }, [scene, actionPulse]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = mediaQuery.matches;

    let stageWidth = Math.max(320, Math.floor(container.clientWidth));
    let stageHeight = Math.max(260, Math.floor(container.clientHeight));

    const applyCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(stageWidth * dpr);
      canvas.height = Math.floor(stageHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    applyCanvasSize();

    const rainDrops = Array.from({ length: 75 }, () => ({
      x: Math.random() * stageWidth,
      y: Math.random() * stageHeight,
      len: 10 + Math.random() * 14,
      speed: 6 + Math.random() * 4.5,
    }));

    const leaves = Array.from({ length: 22 }, () => ({
      x: Math.random() * stageWidth,
      y: Math.random() * stageHeight,
      vx: -1.1 - Math.random() * 1.2,
      vy: 0.9 + Math.random() * 1.0,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.06,
      color: ['#d97706', '#9a3412', '#78350f', '#b45309'][Math.floor(Math.random() * 4)],
    }));

    const dustMotes = Array.from({ length: 28 }, () => ({
      x: Math.random() * stageWidth,
      y: 24 + Math.random() * (stageHeight - 70),
      r: 1 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      vy: -0.15 - Math.random() * 0.25,
    }));

    const ceilingDrops = Array.from({ length: 8 }, (_, i) => ({
      x: ((i + 1) / 9) * stageWidth,
      y: Math.random() * (stageHeight * 0.6),
      speed: 3.5 + Math.random() * 2.5,
    }));

    let frameTick = 0;
    let playerStepOffset = 0;
    let rafId = 0;

    const renderFrame = () => {
      frameTick += 1;
      const sim = simRef.current;
      const w = stageWidth;
      const h = stageHeight;
      const groundY = h - 54;

      // Passo à frente / patrulha / avanço de combate
      const isCombat = sim.actionType === 'combat';
      const isInvestigating = sim.actionType === 'investigation';
      const isFeeding = sim.actionType === 'feeding';

      const baseStep =
        sim.actionPulse === 'acting'
          ? Math.min(54, w * 0.08)
          : isCombat
            ? Math.min(w * 0.16, 130) + (reducedMotion ? 0 : Math.sin(frameTick * 0.18) * 14)
            : isInvestigating
              ? Math.min(w * 0.18, 150) + (reducedMotion ? 0 : Math.sin(frameTick * 0.025) * 48)
              : isFeeding
                ? Math.min(w * 0.15, 115)
                : 0;

      playerStepOffset = reducedMotion
        ? baseStep
        : playerStepOffset + (baseStep - playerStepOffset) * 0.12;

      // 1. Cenário Vetorial Noir
      switch (sim.backdrop) {
        case 'room':
          drawRoomBackdrop(ctx, w, h, groundY, frameTick, rainDrops, reducedMotion);
          break;
        case 'corridor':
          drawCorridorBackdrop(ctx, w, h, groundY, frameTick, reducedMotion);
          break;
        case 'sewer':
          drawSewerBackdrop(ctx, w, h, groundY, frameTick, reducedMotion);
          break;
        case 'salon':
          drawSalonBackdrop(ctx, w, h, groundY);
          break;
        case 'alley':
        default:
          drawAlleyBackdrop(ctx, w, h, groundY, frameTick, reducedMotion);
          break;
      }

      // 2. Atores Silhueta (Esquerda = Jogador Vampiro, Direita = NPC/Alvo)
      const leftActorX = Math.max(72, w * 0.22) + playerStepOffset;
      const combatRightPull = isCombat
        ? Math.min(w * 0.16, 130) + (reducedMotion ? 0 : Math.cos(frameTick * 0.18) * 10)
        : 0;
      const rightActorX = Math.min(w - 72, w * 0.78) - combatRightPull;
      const effectiveRightActor: ChronicleRightActor =
        isCombat && sim.rightActor === 'none' ? 'guard' : sim.rightActor;

      drawPlayerVampireActor(
        ctx,
        leftActorX,
        groundY,
        frameTick,
        sim.activeSpeakerSide === 'left',
        sim.actionPulse === 'acting',
        sim.actionType,
        reducedMotion,
      );

      drawRightActor(
        ctx,
        effectiveRightActor,
        rightActorX,
        groundY,
        frameTick,
        sim.activeSpeakerSide === 'right',
        reducedMotion,
      );

      // Faíscas de impacto no centro durante combate
      if (isCombat && !reducedMotion) {
        const clashCycle = frameTick % 34;
        if (clashCycle < 10) {
          const midX = (leftActorX + rightActorX) * 0.5;
          const midY = groundY - 46;
          ctx.save();
          ctx.strokeStyle = clashCycle % 2 === 0 ? '#fde047' : '#ef4444';
          ctx.lineWidth = 1.6;
          for (let s = 0; s < 5; s++) {
            const ang = (s / 5) * Math.PI * 2 + frameTick * 0.2;
            const len = 8 + clashCycle * 1.4;
            ctx.beginPath();
            ctx.moveTo(midX + Math.cos(ang) * 4, midY + Math.sin(ang) * 4);
            ctx.lineTo(midX + Math.cos(ang) * len, midY + Math.sin(ang) * len);
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // 3. Partículas & Atmosfera da Cena
      if (!reducedMotion) {
        if (sim.atmosphere === 'rain') {
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
          ctx.lineWidth = 1;
          for (let i = 0; i < 55; i++) {
            const d = rainDrops[i];
            d.x -= 1.4;
            d.y += d.speed;
            if (d.y > groundY) {
              ctx.fillStyle = 'rgba(186, 230, 253, 0.2)';
              ctx.fillRect(d.x - 2, groundY, 4, 1);
              d.y = -12;
              d.x = Math.random() * w;
            }
            if (d.x < 0) d.x = w;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x - 2.4, d.y + d.len);
            ctx.stroke();
          }
        } else if (sim.atmosphere === 'leaves') {
          for (const lf of leaves) {
            lf.x += lf.vx;
            lf.y += lf.vy;
            lf.angle += lf.spin;
            if (lf.y > groundY + 8 || lf.x < -16) {
              lf.x = Math.random() * (w + 40);
              lf.y = -10;
            }
            ctx.save();
            ctx.translate(lf.x, lf.y);
            ctx.rotate(lf.angle);
            ctx.fillStyle = lf.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, 4.2, 2.1, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else if (sim.atmosphere === 'window_rain' || sim.atmosphere === 'gold_dust') {
          const isGold = sim.atmosphere === 'gold_dust';
          for (const m of dustMotes) {
            m.y += m.vy;
            m.x += Math.sin(frameTick * 0.025 + m.phase) * 0.25;
            if (m.y < 20) {
              m.y = groundY - 12;
              m.x = Math.random() * w;
            }
            const alpha = isGold
              ? 0.28 + Math.sin(frameTick * 0.04 + m.phase) * 0.18
              : 0.16 + Math.sin(frameTick * 0.04 + m.phase) * 0.1;
            ctx.fillStyle = isGold
              ? `rgba(229, 199, 107, ${alpha})`
              : `rgba(251, 191, 36, ${alpha})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (sim.atmosphere === 'sewer_mist') {
          for (let band = 0; band < 3; band++) {
            const fogY = groundY - 32 + band * 14;
            const fogX = ((frameTick * (0.3 + band * 0.14)) % (w + 260)) - 260;
            const grad = ctx.createLinearGradient(fogX, fogY, fogX + 320, fogY);
            grad.addColorStop(0, 'rgba(148, 163, 184, 0)');
            grad.addColorStop(0.5, 'rgba(148, 163, 184, 0.14)');
            grad.addColorStop(1, 'rgba(148, 163, 184, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, fogY - 12, w, 24);
          }

          ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
          for (const cd of ceilingDrops) {
            cd.y += cd.speed;
            if (cd.y > groundY) {
              ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
              ctx.beginPath();
              ctx.ellipse(cd.x, groundY + 4, 7, 2, 0, 0, Math.PI * 2);
              ctx.stroke();
              cd.y = 14;
            }
            ctx.fillRect(cd.x, cd.y, 1.5, 6);
          }
        }
      }

      // 4. Vinheta Noir Cinematográfica
      const vignette = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        Math.min(w, h) * 0.28,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72,
      );
      vignette.addColorStop(0, 'rgba(13, 13, 15, 0)');
      vignette.addColorStop(1, 'rgba(13, 13, 15, 0.65)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      // 5. Flash atmosférico curto de veredito
      if (sim.flashStrength > 0.01) {
        ctx.save();
        ctx.globalAlpha = sim.flashStrength;
        ctx.fillStyle = sim.flashColor;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        sim.flashStrength = reducedMotion ? 0 : sim.flashStrength * 0.91;
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      if (reducedMotion) {
        renderFrame();
      } else {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };
    staticDrawRef.current = renderFrame;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nextW = Math.max(320, Math.floor(entry.contentRect.width));
        const nextH = Math.max(260, Math.floor(entry.contentRect.height));
        if (nextW !== stageWidth || nextH !== stageHeight) {
          stageWidth = nextW;
          stageHeight = nextH;
          applyCanvasSize();
          if (reducedMotion) renderFrame();
        }
      }
    });
    resizeObserver.observe(container);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      startLoop();
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    startLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const clampedHunger = Math.max(0, Math.min(5, hunger));

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative h-[260px] sm:h-[340px] lg:h-[360px] w-full overflow-hidden bg-[#0D0D0F]',
        className,
      )}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* HUD Minimalista sobre o Canvas */}
      <div className="pointer-events-none absolute top-3 inset-x-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-antique/40 bg-[#0D0D0F]/85 px-3 py-1 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-bright" aria-hidden="true" />
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-gold-bright">
              {scene.backdropLabel}
            </span>
          </div>

          {scene.actionLabel && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blood-neon/45 bg-[#0D0D0F]/85 px-3 py-1 backdrop-blur-md">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-parchment">
                {scene.actionLabel}
              </span>
            </div>
          )}
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-gold-antique/40 bg-[#0D0D0F]/85 px-3 py-1 backdrop-blur-md">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-parchment truncate max-w-[160px] sm:max-w-[240px]">
            {scene.speakerLabel}
          </span>
          <span className="text-lead">|</span>
          <span className="font-mono text-[10.5px] font-semibold text-blood-neon">
            🩸 {clampedHunger}/5
          </span>
        </div>
      </div>

      {/* Degradê inferior suave para transição com a caixa narrativa */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-charcoal/90 via-obsidian/35 to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
