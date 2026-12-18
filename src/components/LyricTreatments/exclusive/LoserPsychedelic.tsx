import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 11. LOSER — A Mind Going in Circles (Tame Impala)
 * Preserves the expanding psychedelic circular/star rings & melting typography,
 * enriched with drifting analog color-bleed clouds, surreal warped depth layers,
 * and floating retro prism motes.
 */
export const LoserPsychedelic: React.FC<ExclusiveTreatmentProps> = ({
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

    const clouds = Array.from({ length: 6 }, (_, i) => ({
      ang: (i / 6) * Math.PI * 2,
      rad: 0.22 + (i % 3) * 0.14,
      size: 180 + (i % 3) * 80,
      rgb: i % 3 === 0 ? '217, 119, 6' : i % 3 === 1 ? '236, 72, 153' : '147, 51, 234',
    }));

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
      if (!reducedMotion && playRef.current) t += dt * (0.85 + a.ambientBreath * 0.5);
      else if (!reducedMotion) t += dt * 0.25;

      ctx.clearRect(0, 0, w, h);

      const cx = w * (0.5 + Math.sin(t * 0.22) * 0.04);
      const cy = h * (0.5 + Math.cos(t * 0.18) * 0.03);
      const maxR = Math.hypot(w, h) * 0.6;

      // 1. Surreal orbiting analog color-bleed clouds behind rings
      for (const cl of clouds) {
        const ox = cx + Math.cos(cl.ang + t * 0.16) * w * cl.rad;
        const oy = cy + Math.sin(cl.ang + t * 0.14) * h * cl.rad;
        const cg = ctx.createRadialGradient(ox, oy, 10, ox, oy, cl.size);
        cg.addColorStop(0, `rgba(${cl.rgb}, ${(0.14 + a.ambientBreath * 0.08).toFixed(3)})`);
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(ox, oy, cl.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Preserved hypnotic psychedelic concentric warped star-rings
      const palette = [
        'rgba(217, 119, 6, 0.22)',
        'rgba(234, 179, 8, 0.18)',
        'rgba(236, 72, 153, 0.2)',
        'rgba(147, 51, 234, 0.22)',
      ];

      for (let i = 0; i < 12; i++) {
        const phase = (i / 12 + t * 0.12) % 1;
        const r = phase * maxR;
        ctx.strokeStyle = palette[i % palette.length];
        ctx.lineWidth = 1.8 + phase * 6.5;
        ctx.beginPath();
        for (let aIdx = 0; aIdx <= 72; aIdx++) {
          const ang = (aIdx / 72) * Math.PI * 2;
          const warp = Math.sin(ang * 5 + t * 1.8 + i) * (10 + phase * 24 + a.bass * 14);
          const x = cx + Math.cos(ang + t * 0.2) * (r + warp);
          const y = cy + Math.sin(ang + t * 0.2) * (r + warp);
          if (aIdx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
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
            'radial-gradient(circle at 50% 50%, rgba(126, 34, 206, 0.34) 0%, rgba(180, 83, 9, 0.22) 45%, #0f0714 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, rotate: -3, scale: 0.9 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotate: 3, scale: 1.08 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
          >
            <p
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-5 font-editorial italic text-3xl sm:text-5xl text-pink-300/18 blur-[1.5px] -rotate-2 line-clamp-1"
            >
              {line.text}
            </p>

            <p className="relative font-editorial italic text-4xl sm:text-5xl md:text-6xl leading-[1.18] flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                const waveY = reducedMotion ? 0 : Math.sin(i * 1.1) * 7;
                const skew = reducedMotion ? 0 : isCurrent ? -5 : Math.cos(i) * 2;
                return (
                  <motion.span
                    key={`${line.id}-lp-${i}`}
                    animate={{ y: isCurrent ? waveY - 5 : waveY, skewY: skew }}
                    transition={{ duration: 0.45 }}
                    className="inline-block"
                    style={{
                      color: isCurrent ? '#fef08a' : isPast ? '#fbcfe8' : 'rgba(253, 186, 116, 0.35)',
                      textShadow: isCurrent
                        ? '0 0 24px rgba(236, 72, 153, 0.8), 0 0 48px rgba(217, 119, 6, 0.55)'
                        : '0 4px 18px rgba(0, 0, 0, 0.7)',
                    }}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-amber-100/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
