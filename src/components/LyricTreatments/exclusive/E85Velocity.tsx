import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 13. E85 — Velocity Protocol (Don Toliver)
 * Sleek futuristic curved hyper-tube neon highway (no generic rectangles):
 * elliptical luminous neon-orange & electric-blue tunnel ribs, radial chrome warp streaks,
 * and beat-reactive turbo bloom. Preserves stretched HUD projection typography.
 */
export const E85Velocity: React.FC<ExclusiveTreatmentProps> = ({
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

    const trails = Array.from({ length: reducedMotion ? 16 : 48 }, (_, i) => ({
      angle: (i / 48) * Math.PI * 2,
      p: Math.random(),
      speed: 0.65 + (i % 5) * 0.22,
      orange: i % 2 === 0,
    }));

    let raf = 0;
    let ringPhase = 0;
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
      const spd = reducedMotion ? 0.1 : playRef.current ? 1 + a.intensity * 1.15 : 0.2;
      t += dt * spd;
      ringPhase = (ringPhase + dt * 1.35 * spd) % 1;

      ctx.clearRect(0, 0, w, h);

      const cx = w * (0.5 + Math.sin(t * 0.7) * 0.05);
      const cy = h * (0.5 + Math.cos(t * 0.5) * 0.03);
      const maxR = Math.hypot(w, h) * 0.62;

      // 1. Curved cylindrical hyper-tube neon ribs (no rectangles!)
      for (let i = 0; i < 10; i++) {
        const p = (i / 10 + ringPhase) % 1;
        const sc = Math.pow(p, 2.3);
        const rx = w * 0.68 * sc;
        const ry = h * 0.54 * sc;
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(249, 115, 22, ${(p * (0.38 + a.beatPulse * 0.24)).toFixed(3)})`
            : `rgba(14, 165, 233, ${(p * (0.38 + a.beatPulse * 0.24)).toFixed(3)})`;
        ctx.lineWidth = 1.2 + p * 3.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(4, rx), Math.max(3, ry), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. High-speed radial chrome & neon warp light trails
      ctx.lineCap = 'round';
      for (const tr of trails) {
        tr.p = (tr.p + dt * tr.speed * spd) % 1;
        const r1 = Math.pow(tr.p, 2.2) * maxR;
        const r2 = Math.pow(Math.min(1, tr.p + 0.14), 2.2) * maxR;
        const ang = tr.angle + Math.sin(t * 0.4) * 0.08;
        ctx.strokeStyle = tr.orange
          ? `rgba(251, 146, 60, ${(tr.p * 0.58).toFixed(3)})`
          : `rgba(56, 189, 248, ${(tr.p * 0.58).toFixed(3)})`;
        ctx.lineWidth = 1 + tr.p * 2.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1 * 0.72);
        ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2 * 0.72);
        ctx.stroke();
      }

      // 3. Vanishing-point turbo flare
      const fg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 120 + a.beatPulse * 70);
      fg.addColorStop(0, `rgba(255, 255, 255, ${(0.35 + a.beatPulse * 0.28).toFixed(3)})`);
      fg.addColorStop(0.4, 'rgba(14, 165, 233, 0.22)');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(cx, cy, 120 + a.beatPulse * 70, 0, Math.PI * 2);
      ctx.fill();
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
            'radial-gradient(ellipse 80% 65% at 50% 50%, rgba(14, 165, 233, 0.24) 0%, rgba(249, 115, 22, 0.14) 38%, #03050b 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleX: 1.8, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scaleX: 1, filter: 'blur(0px)' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleX: 1.6, filter: 'blur(8px)' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-5xl text-center"
          >
            <p className="font-sans italic font-bold uppercase text-3xl sm:text-5xl md:text-6xl leading-[1.08] tracking-[0.12em] flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <span
                    key={`${line.id}-e85-${i}`}
                    className="inline-block transition-all duration-150"
                    style={{
                      color: isCurrent ? '#ffffff' : isPast ? '#bae6fd' : 'rgba(148, 163, 184, 0.35)',
                      textShadow: isCurrent
                        ? '0 0 22px rgba(14, 165, 233, 0.9), -6px 0 18px rgba(249, 115, 22, 0.7)'
                        : 'none',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-sky-100/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
