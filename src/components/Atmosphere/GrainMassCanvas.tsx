import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../../engines/AudioEngine';

interface GrainMassCanvasProps {
  audioIntensity?: number;
  audioBass?: number;
  beatPulse?: number;
  active?: boolean;
  reducedMotion?: boolean;
  dimForLyrics?: boolean;
  className?: string;
}

/**
 * GrainMassCanvas — Layered silk of flowing, billowing fine-grain particles.
 * Reads live 60fps Web Audio FFT bass & beatPulse directly from audioEngine
 * so every kick drum and bass drop visibly billows, lifts, and illuminates the silk waves.
 */
export const GrainMassCanvas: React.FC<GrainMassCanvasProps> = ({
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

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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

    const layers = [
      { cols: 50, rows: 10, yCenter: 0.40, amp: 76, speed: 0.55, color: 'rgba(220, 234, 255,', phase: 0.0 },
      { cols: 46, rows: 10, yCenter: 0.52, amp: 94, speed: 0.44, color: 'rgba(182, 162, 250,', phase: 2.1 },
      { cols: 42, rows: 9, yCenter: 0.62, amp: 82, speed: 0.64, color: 'rgba(132, 218, 240,', phase: 4.2 },
    ];

    let elapsed = 0;
    let smoothedBeat = 0;
    let smoothedBass = 0;

    const drawFrame = (dt: number) => {
      const live = active ? audioEngine.getAnalysis() : { bass: 0.05, mid: 0.04, treble: 0.03, energy: 0.05, beatPulse: 0 };

      smoothedBass += (live.bass - smoothedBass) * Math.min(1, dt * 12);
      smoothedBeat =
        live.beatPulse > smoothedBeat
          ? smoothedBeat + (live.beatPulse - smoothedBeat) * Math.min(1, dt * 24)
          : smoothedBeat + (live.beatPulse - smoothedBeat) * Math.min(1, dt * 5.5);

      if (active && !reducedMotion && dt > 0) {
        elapsed += dt * (0.85 + live.energy * 1.1 + smoothedBeat * 1.6);
      }

      ctx.fillStyle = '#04050a';
      ctx.fillRect(0, 0, w, h);

      // Beat-reactive ambient center silk glow
      const glowR = Math.min(w, h) * (0.42 + smoothedBeat * 0.22 + smoothedBass * 0.14);
      const bgGlow = ctx.createRadialGradient(w * 0.5, h * 0.52, 10, w * 0.5, h * 0.52, glowR);
      bgGlow.addColorStop(0, `rgba(148, 136, 236, ${0.08 + smoothedBeat * 0.18 + smoothedBass * 0.08})`);
      bgGlow.addColorStop(0.55, `rgba(92, 168, 224, ${0.04 + smoothedBeat * 0.08})`);
      bgGlow.addColorStop(1, 'rgba(4, 5, 10, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      const dimScale = dimRef.current ? 0.84 : 1;
      // Strong, unmistakable billowing response to bass & beat drops
      const beatLift = 1 + smoothedBass * 0.85 + smoothedBeat * 1.15;

      for (let l = 0; l < layers.length; l++) {
        const layer = layers[l];
        const t = elapsed * layer.speed + layer.phase;
        const baseY = h * layer.yCenter - smoothedBeat * 18 * (l === 1 ? 1.2 : 0.7);
        const amp = layer.amp * beatLift;

        for (let r = 0; r < layer.rows; r++) {
          const rNorm = r / Math.max(1, layer.rows - 1) - 0.5;
          const rowDepth = 1 - Math.abs(rNorm) * 1.35;

          for (let c = 0; c < layer.cols; c++) {
            const cNorm = c / Math.max(1, layer.cols - 1);
            const xBase = cNorm * (w + 90) - 45;

            // Traveling beat shockwave ripple across the silk sheet
            const distFromCenter = Math.abs(cNorm - 0.5) * 2.0;
            const beatWave = Math.cos(distFromCenter * 5.0 - elapsed * 2.5) * smoothedBeat * 34;

            const waveA = Math.sin(cNorm * 5.2 + t + rNorm * 2.4) * amp * 0.58;
            const waveB = Math.cos(cNorm * 8.4 - t * 0.82 + rNorm * 3.6) * amp * 0.30;
            const foldX = Math.sin(cNorm * 4.0 + t * 0.7 + rNorm * 3.0) * (18 + smoothedBeat * 24);

            const x = xBase + foldX;
            const y = baseY + rNorm * (115 + smoothedBeat * 52) + waveA + waveB + beatWave;

            const crest = Math.max(0, Math.sin(cNorm * 5.2 + t + rNorm * 2.4));
            const alpha = Math.min(
              0.94,
              (0.16 + crest * 0.42 + smoothedBeat * 0.38 + smoothedBass * 0.16) * rowDepth * dimScale
            );
            const grainSize = 1.4 + crest * 1.4 + smoothedBeat * 1.35;

            ctx.fillStyle = `${layer.color}${alpha.toFixed(3)})`;
            ctx.fillRect(x, y, grainSize, grainSize);
          }
        }
      }
    };

    drawFrame(0);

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
      drawFrame(dt);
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
