import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 02. LEMONADE — Liquid Luxury
 * Preserves the flowing liquid-gold waves & chrome typography, upgraded with a cohesive
 * full-viewport liquid-luxury environment: iridescent golden caustic ribbons across the sky,
 * glossy floating chrome-gold orbs, and warm specular reflections.
 */
export const LemonadeLiquidLuxury: React.FC<ExclusiveTreatmentProps> = ({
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

    const chromeOrbs = Array.from({ length: reducedMotion ? 8 : 22 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 5 + (i % 5) * 4.5,
      vy: -(12 + (i % 5) * 10),
      phase: i * 0.9,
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
      if (!reducedMotion && playRef.current) t += dt * (1.15 + a.intensity * 0.8);
      else if (!reducedMotion) t += dt * 0.25;

      ctx.clearRect(0, 0, w, h);

      // Upper liquid-gold caustic reflections complementing the waves below
      for (let c = 0; c < 3; c++) {
        const yTop = h * (0.16 + c * 0.12);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 30) {
          const y = yTop + Math.sin(x * 0.004 + t * (0.9 + c * 0.2) + c * 2) * 28;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(254, 240, 138, ${(0.08 + a.ambientBreath * 0.06).toFixed(3)})`;
        ctx.lineWidth = 24 - c * 4;
        ctx.stroke();
      }

      // Preserved flowing liquid gold & chrome waves on the lower reflective stage
      for (let r = 0; r < 5; r++) {
        const yBase = h * (0.64 + r * 0.07);
        const grad = ctx.createLinearGradient(0, yBase - 40, w, yBase + 40);
        grad.addColorStop(0, 'rgba(245, 158, 11, 0.18)');
        grad.addColorStop(0.35, 'rgba(254, 240, 138, 0.36)');
        grad.addColorStop(0.65, 'rgba(251, 146, 60, 0.26)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.2)');

        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 28) {
          const wave =
            Math.sin(x * 0.0055 + t * (1.5 + r * 0.22) + r) * (20 + a.bass * 34) +
            Math.cos(x * 0.011 - t * 1.1 + r * 2) * 10;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // Floating specular chrome-gold luxury spheres
      for (const d of chromeOrbs) {
        d.y += (d.vy * dt) / Math.max(1, h);
        if (d.y < -0.06) {
          d.y = 1.06;
          d.x = Math.random();
        }
        const cx = d.x * w + Math.sin(t * 1.4 + d.phase) * 16;
        const cy = d.y * h;
        const rad = d.r * (1 + a.beatPulse * 0.28);
        const g = ctx.createRadialGradient(cx - rad * 0.32, cy - rad * 0.32, 0.5, cx, cy, rad);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        g.addColorStop(0.4, 'rgba(253, 224, 71, 0.58)');
        g.addColorStop(0.75, 'rgba(234, 88, 12, 0.28)');
        g.addColorStop(1, 'rgba(234, 88, 12, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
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
            'radial-gradient(ellipse 85% 68% at 50% 44%, rgba(245, 158, 11, 0.32) 0%, rgba(194, 65, 12, 0.18) 46%, #0b0703 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleX: 1.32, scaleY: 0.72, y: 24 }}
            animate={{ opacity: 1, scaleX: 1, scaleY: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleX: 0.82, scaleY: 1.25, y: -18 }}
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-kinetic font-extrabold uppercase text-4xl sm:text-5xl md:text-6xl lg:text-[4.2rem] leading-[1.08] tracking-[-0.02em] flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <motion.span
                    key={`${line.id}-ll-${i}`}
                    animate={
                      reducedMotion
                        ? undefined
                        : {
                            scaleY: isCurrent ? 1.12 + audio.beatPulse * 0.08 : 1,
                            scaleX: isCurrent ? 0.96 : 1,
                            y: isCurrent ? -5 : 0,
                          }
                    }
                    transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                    className="inline-block bg-clip-text text-transparent"
                    style={{
                      backgroundImage: isCurrent
                        ? 'linear-gradient(180deg, #ffffff 0%, #fef08a 38%, #f59e0b 75%, #fffbeb 100%)'
                        : isPast
                        ? 'linear-gradient(180deg, #fef9c3 0%, #fbbf24 100%)'
                        : 'linear-gradient(180deg, rgba(254,240,138,0.45) 0%, rgba(245,158,11,0.3) 100%)',
                      filter: isCurrent ? 'drop-shadow(0 6px 22px rgba(251, 191, 36, 0.65))' : undefined,
                    }}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </p>
            <p
              aria-hidden="true"
              className="pointer-events-none mt-2 font-kinetic font-extrabold uppercase text-2xl sm:text-3xl md:text-4xl leading-none tracking-[-0.02em] text-amber-200/20 blur-[2px] scale-y-[-0.65] select-none line-clamp-1"
            >
              {line.text}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-3 text-center mx-auto text-amber-100/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
