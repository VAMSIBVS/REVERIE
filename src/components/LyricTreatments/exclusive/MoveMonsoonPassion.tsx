import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 14. MOVE — YEH ISHQ ISHQ — Love as a Force of Nature
 * Full-screen Indian cinematic romantic monsoon universe: deep crimson & molten gold
 * floating diya/lantern bokeh lights, slanted monsoon rain, swirling rose & marigold petals,
 * and ornate architectural arch framing preserved typography.
 */
export const MoveMonsoonPassion: React.FC<ExclusiveTreatmentProps> = ({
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

    const rain = Array.from({ length: reducedMotion ? 16 : 68 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      len: 18 + Math.random() * 28,
      spd: 380 + Math.random() * 260,
    }));

    const petals = Array.from({ length: reducedMotion ? 10 : 30 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 4 + (i % 4) * 2,
      vx: -35 - Math.random() * 40,
      vy: 45 + Math.random() * 45,
      rot: Math.random() * Math.PI * 2,
      gold: i % 4 === 0,
    }));

    const lanterns = Array.from({ length: reducedMotion ? 6 : 16 }, (_, i) => ({
      x: Math.random() * w,
      y: h * (0.25 + Math.random() * 0.7),
      r: 22 + (i % 4) * 18,
      vy: -(6 + (i % 3) * 4),
      phase: Math.random() * Math.PI * 2,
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
      const mult = reducedMotion ? 0.12 : playRef.current ? 1 + a.intensity * 0.65 : 0.3;
      t += dt * mult;

      ctx.clearRect(0, 0, w, h);

      // 1. Warm glowing floating diya / lantern bokeh orbs
      for (const l of lanterns) {
        l.y += l.vy * dt * mult;
        l.x += Math.sin(t * 0.6 + l.phase) * 10 * dt;
        if (l.y + l.r < 0) {
          l.y = h + l.r;
          l.x = Math.random() * w;
        }
        const g = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.r);
        g.addColorStop(0, `rgba(254, 240, 138, ${(0.22 + a.beatPulse * 0.14).toFixed(3)})`);
        g.addColorStop(0.5, 'rgba(245, 158, 11, 0.12)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Slanted monsoon rain streaks
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.15)';
      ctx.lineWidth = 1;
      for (const r of rain) {
        r.x -= r.spd * 0.22 * dt * mult;
        r.y += r.spd * dt * mult;
        if (r.y > h + 30) {
          r.y = -30;
          r.x = Math.random() * (w + 180);
        }
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
        ctx.stroke();
      }

      // 3. Swirling crimson rose & marigold petals
      for (const p of petals) {
        p.x += p.vx * dt * mult;
        p.y += p.vy * dt * mult;
        p.rot += dt * 1.6 * mult;
        if (p.y > h + 20 || p.x < -20) {
          p.y = -20;
          p.x = Math.random() * (w + 120);
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.gold ? 'rgba(245, 158, 11, 0.56)' : 'rgba(225, 29, 72, 0.62)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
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
            'radial-gradient(ellipse 82% 68% at 50% 42%, rgba(180, 83, 9, 0.34) 0%, rgba(136, 19, 55, 0.42) 44%, rgba(12, 16, 40, 0.96) 82%, #06040e 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        <svg
          viewBox="0 0 600 120"
          className="pointer-events-none w-56 sm:w-80 h-10 mb-4 opacity-55"
          aria-hidden="true"
        >
          <path
            d="M 20 110 Q 150 95 300 14 Q 450 95 580 110"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.4"
          />
        </svg>

        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, filter: 'blur(8px)' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-editorial text-4xl sm:text-5xl md:text-6xl leading-[1.16] flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <span
                    key={`${line.id}-mp-${i}`}
                    className="inline-block transition-all duration-300"
                    style={{
                      color: isCurrent ? '#fef3c7' : isPast ? '#fde68a' : 'rgba(254, 215, 170, 0.36)',
                      textShadow: isCurrent
                        ? '0 0 26px rgba(245, 158, 11, 0.85), 0 0 54px rgba(190, 18, 60, 0.65)'
                        : '0 4px 18px rgba(0, 0, 0, 0.8)',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-amber-100/85" />
          </motion.div>
        )}
      </div>
    </>
  );
};
