import { useEffect, useRef } from 'react';
import type { ChronicleSceneAtmosphere } from '@/features/chronicles/model/chronicleStageMapper';
import { cn } from '@/shared/lib/cn';

export interface ChronicleWeatherOverlayProps {
  atmosphere: ChronicleSceneAtmosphere;
  className?: string;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  size: number;
  alpha: number;
}

interface MistBand {
  x: number;
  y: number;
  rx: number;
  ry: number;
  speed: number;
  alpha: number;
}

export function ChronicleWeatherOverlay({
  atmosphere,
  className,
}: ChronicleWeatherOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const drops: RainDrop[] = Array.from({ length: 90 }, (_, i) => ({
      x: ((i * 89) % 1000) / 1000,
      y: ((i * 157) % 1000) / 1000,
      len: 13 + (i % 14),
      speed: 0.011 + (i % 6) * 0.0022,
      alpha: 0.07 + (i % 4) * 0.035,
    }));

    const motes: DustMote[] = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 71) % 1000) / 1000,
      y: ((i * 193) % 1000) / 1000,
      r: 1 + (i % 3) * 0.55,
      phase: i * 0.65,
      speed: 0.00028 + (i % 4) * 0.00008,
    }));

    const leaves: LeafParticle[] = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 131) % 1000) / 1000,
      y: ((i * 211) % 1000) / 1000,
      vx: 0.0014 + (i % 4) * 0.0004,
      vy: 0.0012 + (i % 3) * 0.0004,
      rot: i * 0.9,
      vRot: 0.02 + (i % 3) * 0.01,
      size: 3 + (i % 3) * 1.4,
      alpha: 0.18 + (i % 3) * 0.07,
    }));

    const mistBands: MistBand[] = Array.from({ length: 7 }, (_, i) => ({
      x: (i * 0.18) % 1,
      y: 0.72 + (i % 3) * 0.08,
      rx: 190 + (i % 3) * 65,
      ry: 42 + (i % 2) * 18,
      speed: 0.00025 + (i % 3) * 0.00012,
      alpha: 0.045 + (i % 3) * 0.018,
    }));

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let tick = 0;

    const renderFrame = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      if (atmosphere === 'rain' || atmosphere === 'window_rain') {
        const isWindow = atmosphere === 'window_rain';
        ctx.lineWidth = 1;
        for (const d of drops) {
          d.y = (d.y + (isWindow ? d.speed * 0.65 : d.speed)) % 1;
          d.x = (d.x - (isWindow ? 0.001 : 0.002) + 1) % 1;
          const px = d.x * width;
          const py = d.y * height;
          ctx.strokeStyle = `rgba(176, 194, 218, ${isWindow ? d.alpha * 0.7 : d.alpha})`;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - (isWindow ? 3 : 5), py + d.len);
          ctx.stroke();
        }
      } else if (atmosphere === 'gold_dust') {
        for (const m of motes) {
          const px = ((m.x + Math.sin(tick * 0.008 + m.phase) * 0.02 + 1) % 1) * width;
          const py = ((m.y - tick * m.speed + 100) % 1) * height;
          ctx.fillStyle = 'rgba(236, 194, 114, 0.22)';
          ctx.beginPath();
          ctx.arc(px, py, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (atmosphere === 'sewer_mist') {
        for (const band of mistBands) {
          band.x = (band.x + band.speed) % 1.25;
          const cx = (band.x - 0.12) * width;
          const cy = band.y * height;
          const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, band.rx);
          grad.addColorStop(0, `rgba(110, 148, 128, ${band.alpha})`);
          grad.addColorStop(1, 'rgba(110, 148, 128, 0)');
          ctx.fillStyle = grad;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(1, band.ry / band.rx);
          ctx.beginPath();
          ctx.arc(0, 0, band.rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (atmosphere === 'leaves') {
        for (const leaf of leaves) {
          leaf.x = (leaf.x + leaf.vx) % 1.05;
          leaf.y = (leaf.y + leaf.vy) % 1.05;
          leaf.rot += leaf.vRot;
          const px = leaf.x * width;
          const py = leaf.y * height;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(leaf.rot);
          ctx.fillStyle = `rgba(34, 32, 38, ${leaf.alpha})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, leaf.size, leaf.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (atmosphere === 'flicker') {
        const pulse =
          0.025 +
          Math.max(0, Math.sin(tick * 0.05) * 0.02 + Math.sin(tick * 0.23) * 0.015);
        ctx.fillStyle = `rgba(218, 195, 140, ${pulse})`;
        ctx.fillRect(0, 0, width, height);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [atmosphere]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-0 z-[2] h-full w-full', className)}
    />
  );
}
