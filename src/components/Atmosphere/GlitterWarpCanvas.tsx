import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../../engines/AudioEngine';

interface GlitterWarpCanvasProps {
  audioIntensity?: number;
  audioBass?: number;
  beatPulse?: number;
  active?: boolean;
  reducedMotion?: boolean;
  dimForLyrics?: boolean;
  className?: string;
}

interface WarpStar {
  x: number;
  y: number;
  z: number;
  prevZ: number;
  size: number;
  twinklePhase: number;
  color: string;
}

const STAR_COLORS = ['#ffffff', '#dbeafe', '#c4b5fd', '#bae6fd', '#fde68a'];

/**
 * GlitterWarpCanvas — Calm, hypnotic glittering starfield warp tunnel.
 * Cruises gently through deep space and surges smoothly in speed, streak length,
 * and diamond glitter sparkle directly on 60fps audioEngine beats.
 */
export const GlitterWarpCanvas: React.FC<GlitterWarpCanvasProps> = ({
  active = true,
  reducedMotion = false,
  dimForLyrics = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dimRef = useRef(dimForLyrics);
  dimRef.current = dimForLyrics;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const starCount = 260;
    const createStar = (randomZ = true): WarpStar => {
      const z = randomZ ? 0.1 + Math.random() * 0.9 : 0.95 + Math.random() * 0.05;
      const angle = Math.random() * Math.PI * 2;
      const rad = 0.07 + Math.pow(Math.random(), 0.72) * 1.12;
      return {
        x: Math.cos(angle) * rad,
        y: Math.sin(angle) * rad,
        z,
        prevZ: z,
        size: 0.9 + Math.random() * 1.8,
        twinklePhase: Math.random() * Math.PI * 2,
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      };
    };

    const stars: WarpStar[] = Array.from({ length: starCount }, () => createStar(true));
    let smoothedBeat = 0;
    let smoothedBass = 0;

    const drawFrame = (dt: number, nowSec: number) => {
      const live = active ? audioEngine.getAnalysis() : { bass: 0.05, mid: 0.04, treble: 0.03, energy: 0.05, beatPulse: 0 };

      smoothedBass += (live.bass - smoothedBass) * Math.min(1, dt * 10);
      smoothedBeat =
        live.beatPulse > smoothedBeat
          ? smoothedBeat + (live.beatPulse - smoothedBeat) * Math.min(1, dt * 22)
          : smoothedBeat + (live.beatPulse - smoothedBeat) * Math.min(1, dt * 5);

      ctx.fillStyle = '#03040a';
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5 + Math.sin(nowSec * 0.25) * w * 0.035;
      const cy = h * 0.5 + Math.cos(nowSec * 0.2) * h * 0.025;
      const fov = Math.min(w, h) * 0.62;

      // Beat-reactive central tunnel core bloom
      const coreR = Math.min(w, h) * (0.26 + smoothedBeat * 0.22 + smoothedBass * 0.12);
      const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR);
      coreGrad.addColorStop(0, `rgba(156, 202, 255, ${0.10 + smoothedBeat * 0.24})`);
      coreGrad.addColorStop(0.48, `rgba(122, 92, 224, ${0.05 + smoothedBass * 0.12})`);
      coreGrad.addColorStop(1, 'rgba(3, 4, 10, 0)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, w, h);

      // Calm cinematic cruise speed (0.048) that surges noticeably on real beats (~0.17)
      const warpSpeed = 0.048 + live.energy * 0.045 + smoothedBeat * 0.135;
      const alphaScale = dimRef.current ? 0.84 : 1;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.prevZ = s.z;
        if (active && !reducedMotion && dt > 0) {
          s.z -= warpSpeed * dt;
          if (s.z <= 0.03) {
            Object.assign(s, createStar(false));
            continue;
          }
        }

        const sx = cx + (s.x / s.z) * fov;
        const sy = cy + (s.y / s.z) * fov;

        // Subtle trail during cruise, elongated warp streak on beat drop
        const streakZ = Math.min(1, s.prevZ + warpSpeed * (0.09 + smoothedBeat * 0.28));
        const px = cx + (s.x / streakZ) * fov;
        const py = cy + (s.y / streakZ) * fov;

        if (sx < -60 || sx > w + 60 || sy < -60 || sy > h + 60) {
          if (active && !reducedMotion) Object.assign(s, createStar(false));
          continue;
        }

        const depth = 1 - s.z;
        const glitter = 0.5 + 0.5 * Math.sin(nowSec * 5.2 + s.twinklePhase + smoothedBeat * 4.5);
        const alpha = Math.min(1, depth * 1.15) * (0.55 + glitter * 0.45) * alphaScale;
        const radius = s.size * (0.42 + depth * 1.45) * (1 + smoothedBeat * 0.55);

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = alpha * (0.55 + smoothedBeat * 0.35);
        ctx.lineWidth = Math.max(0.7, radius * 0.65);
        ctx.stroke();

        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(sx, sy, radius * 0.62, 0, Math.PI * 2);
        ctx.fill();

        // Crisp 4-point diamond glitter glint on beats & bright close stars
        if ((glitter > 0.85 || smoothedBeat > 0.45) && depth > 0.42) {
          const arm = radius * (2.2 + smoothedBeat * 3.8);
          ctx.beginPath();
          ctx.moveTo(sx - arm, sy);
          ctx.lineTo(sx + arm, sy);
          ctx.moveTo(sx, sy - arm);
          ctx.lineTo(sx, sy + arm);
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = alpha * (0.45 + smoothedBeat * 0.45);
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
    };

    drawFrame(0, 0);

    if (!active || reducedMotion) {
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      drawFrame(dt, now * 0.001);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 ${className}`}
      aria-hidden="true"
    />
  );
};
