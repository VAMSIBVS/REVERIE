import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 05. NO POLE — Velvet After Dark
 * Full-screen luxurious mysterious burgundy, crimson & deep-plum velvet sanctuary
 * (distinct from No Idea): sweeping layered silk drapery, curling volumetric smoke plumes,
 * dark glass reflections, and subtle chandelier bokeh glints. Preserves curved serif typography.
 */
export const NoPoleVelvet: React.FC<ExclusiveTreatmentProps> = ({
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

    const plumes = Array.from({ length: reducedMotion ? 6 : 14 }, (_, i) => ({
      x: (i / 14) * w,
      y: h * (0.55 + (i % 4) * 0.14),
      r: 90 + (i % 4) * 45,
      vy: -(12 + (i % 3) * 8),
      phase: i * 1.1,
    }));

    const glints = Array.from({ length: reducedMotion ? 8 : 22 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.65,
      r: 2 + (i % 4) * 1.8,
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
      const spd = reducedMotion ? 0.1 : playRef.current ? 1 + a.ambientBreath * 0.45 : 0.22;
      t += dt * spd;

      ctx.clearRect(0, 0, w, h);

      // 1. Flowing burgundy & deep-plum velvet silk folds spanning full viewport
      for (let c = 0; c < 8; c++) {
        ctx.beginPath();
        const xBase = w * (0.04 + c * 0.135);
        for (let y = 0; y <= h; y += 26) {
          const sway = Math.sin(y * 0.0045 + t * 0.95 + c * 1.2) * (34 + a.ambientBreath * 22);
          if (y === 0) ctx.moveTo(xBase + sway, y);
          else ctx.lineTo(xBase + sway, y);
        }
        ctx.strokeStyle =
          c % 2 === 0
            ? `rgba(159, 18, 57, ${(0.22 + a.beatPulse * 0.08).toFixed(3)})`
            : `rgba(88, 28, 135, ${(0.18 + a.ambientBreath * 0.07).toFixed(3)})`;
        ctx.lineWidth = 54 + c * 4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // 2. Curling volumetric velvet smoke plumes rising smoothly
      for (const p of plumes) {
        p.y += p.vy * dt * spd;
        p.x += Math.sin(t * 0.7 + p.phase) * 14 * dt;
        if (p.y + p.r < 0) {
          p.y = h + p.r * 0.6;
          p.x = Math.random() * w;
        }
        const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
        g.addColorStop(0, 'rgba(225, 29, 72, 0.08)');
        g.addColorStop(0.5, 'rgba(76, 5, 25, 0.06)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Subtle chandelier crimson-rose crystal bokeh glints
      for (const gl of glints) {
        const tw = 0.3 + 0.7 * Math.sin(t * 1.8 + gl.phase);
        ctx.fillStyle = `rgba(254, 205, 211, ${(tw * (0.18 + a.beatPulse * 0.2)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(gl.x, gl.y, gl.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  const words = line?.words ?? [];
  const mid = (words.length - 1) / 2;

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 72% at 50% 45%, rgba(136, 19, 55, 0.4) 0%, rgba(59, 7, 100, 0.26) 46%, #060105 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen blur-[10px]" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(12px)', y: 10 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(14px)', y: -12 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-editorial italic text-4xl sm:text-5xl md:text-6xl leading-[1.2] flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-2">
              {words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                const arc = Math.abs(i - mid);
                const rot = reducedMotion ? 0 : (i - mid) * 1.4;
                const yCurve = reducedMotion ? 0 : arc * arc * 1.6;
                return (
                  <motion.span
                    key={`${line.id}-np-${i}`}
                    animate={{ y: isCurrent ? yCurve - 4 : yCurve, rotate: rot }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block transition-colors duration-400"
                    style={{
                      color: isCurrent ? '#fff1f2' : isPast ? 'rgba(254, 205, 211, 0.82)' : 'rgba(244, 114, 182, 0.3)',
                      textShadow: isCurrent
                        ? '0 0 26px rgba(225, 29, 72, 0.8), 0 0 54px rgba(136, 19, 55, 0.55)'
                        : '0 4px 18px rgba(0, 0, 0, 0.8)',
                    }}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-5 text-center mx-auto text-rose-200/70" />
          </motion.div>
        )}
      </div>
    </>
  );
};
