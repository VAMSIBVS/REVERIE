import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 17. ARIA MATH — A Digital World of Wonder (C418)
 * Living, evolving 3D isometric voxel environment across the entire viewport:
 * constructing/dissolving voxel towers, perspective digital horizon grid,
 * drifting glowing data fireflies, and music-reactive voxel elevation.
 */
export const AriaMathVoxels: React.FC<ExclusiveTreatmentProps> = ({
  line,
  activeWordIndex,
  audio,
  isPlaying,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef(audio);
  const playRef = useRef(isPlaying);
  audioRef.current = audio;
  playRef.current = isPlaying;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = window.innerWidth;
    let h = window.innerHeight;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Layered floating voxel clusters (far, mid, near) that construct & dissolve
    const clusters = Array.from({ length: reducedMotion ? 16 : 38 }, (_, i) => ({
      nx: (i * 0.137) % 1.0,
      ny: 0.14 + ((i * 0.293) % 0.72),
      depth: 0.45 + (i % 5) * 0.16,
      baseSize: 10 + (i % 5) * 7,
      phase: i * 1.15,
      cycleSpeed: 0.28 + (i % 4) * 0.11,
      emerald: i % 3 === 0,
      stack: 1 + (i % 3),
    }));

    const motes = Array.from({ length: reducedMotion ? 14 : 42 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: -(10 + (i % 5) * 8),
      size: 1.5 + (i % 3) * 0.9,
      phase: i * 0.7,
    }));

    const drawIsoVoxel = (cx: number, cy: number, s: number, alpha: number, emerald: boolean, pulse: number) => {
      if (alpha < 0.03) return;
      const dx = s * 0.866;
      const dy = s * 0.5;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Top illuminated face
      ctx.fillStyle = emerald
        ? `rgba(52, 211, 153, ${(0.28 + pulse * 0.25).toFixed(3)})`
        : `rgba(34, 211, 238, ${(0.28 + pulse * 0.25).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.lineTo(cx + dx, cy - dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx - dx, cy - dy);
      ctx.closePath();
      ctx.fill();
      // Left shaded face
      ctx.fillStyle = emerald ? 'rgba(6, 95, 70, 0.42)' : 'rgba(14, 116, 144, 0.42)';
      ctx.beginPath();
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + s);
      ctx.lineTo(cx - dx, cy + dy);
      ctx.closePath();
      ctx.fill();
      // Right deep face
      ctx.fillStyle = 'rgba(8, 20, 38, 0.65)';
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - dy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + s);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = emerald ? 'rgba(110, 231, 183, 0.52)' : 'rgba(103, 232, 249, 0.52)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.restore();
    };

    let raf = 0;
    let t = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const a = audioRef.current;
      if (!reducedMotion && playRef.current) t += dt * (0.75 + a.intensity * 0.55);
      else if (!reducedMotion) t += dt * 0.22;

      ctx.clearRect(0, 0, w, h);

      // Perspective digital horizon grid
      const horizonY = h * 0.66;
      ctx.strokeStyle = `rgba(34, 211, 238, ${(0.09 + a.ambientBreath * 0.06).toFixed(3)})`;
      ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * 34, horizonY);
        ctx.lineTo(w * 0.5 + i * (w * 0.22), h);
        ctx.stroke();
      }
      for (let r = 0; r < 8; r++) {
        const p = (r / 8 + (t * 0.14) % 1) % 1;
        const y = horizonY + Math.pow(p, 2.0) * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Evolving voxel stacks (construct -> float -> dissolve)
      for (const c of clusters) {
        const life = 0.5 + 0.5 * Math.sin(t * c.cycleSpeed + c.phase);
        const s = c.baseSize * c.depth * (0.65 + life * 0.42 + a.bass * 0.18);
        const cx = ((c.nx + t * 0.008 * c.depth) % 1.12 - 0.06) * w;
        const cyBase = c.ny * h + Math.sin(t * 0.7 + c.phase) * 22 * c.depth - a.beatPulse * 8 * c.depth;

        for (let k = 0; k < c.stack; k++) {
          const blockAlpha = Math.min(0.92, (0.25 + life * 0.75) * (0.55 + c.depth * 0.45));
          drawIsoVoxel(cx, cyBase - k * s * 1.05, s, blockAlpha, c.emerald, a.beatPulse);
        }
      }

      // Luminous data fireflies
      for (const m of motes) {
        m.y += m.vy * dt * (1 + a.intensity * 0.5);
        m.x += Math.sin(t + m.phase) * 10 * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        ctx.fillStyle = `rgba(165, 243, 252, ${(0.35 + a.beatPulse * 0.35).toFixed(3)})`;
        ctx.fillRect(m.x, m.y, m.size, m.size);
      }
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 65% at 50% 42%, rgba(14, 116, 144, 0.36) 0%, rgba(6, 78, 59, 0.22) 48%, #030912 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line ? (
          <motion.div
            key={line.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
            className="max-w-4xl text-center"
          >
            <p className="font-mono-code uppercase text-3xl sm:text-5xl leading-[1.2] tracking-[0.1em] flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <span
                    key={`${line.id}-am-${i}`}
                    className="inline-block px-2 py-0.5 border transition-all duration-200"
                    style={{
                      borderColor: isCurrent ? 'rgba(34,211,238,0.85)' : 'rgba(34,211,238,0.14)',
                      backgroundColor: isCurrent ? 'rgba(34,211,238,0.16)' : 'transparent',
                      color: isCurrent ? '#ecfeff' : isPast ? '#a5f3fc' : 'rgba(103,232,249,0.34)',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-cyan-100/75" />
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-cyan-100/70">
            <motion.div
              animate={reducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
              className="w-11 h-11 border border-cyan-300/45 flex items-center justify-center"
            >
              <div className="w-4 h-4 bg-emerald-300/45 rotate-45" />
            </motion.div>
            <span className="font-mono-code text-[11px] tracking-[0.34em] uppercase">
              Aria Math · Digital World of Wonder
            </span>
          </div>
        )}
      </div>
    </>
  );
};
