import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 15. HIGHEST IN THE ROOM — Above Reality (Travis Scott)
 * Full-screen surreal dark-teal & violet high-altitude aerial world (zero vertical bars!):
 * distant futuristic city bokeh far below, drifting nocturnal cloud strata,
 * silhouetted megastructure spires in layered fog, and levitating mist motes.
 * Preserves existing lyric animation, typography & color palette.
 */
export const HighestAboveReality: React.FC<ExclusiveTreatmentProps> = ({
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

    const cloudStrata = Array.from({ length: 10 }, (_, i) => ({
      x: (i / 10) * w,
      y: h * (0.2 + (i % 5) * 0.16),
      rx: 200 + (i % 3) * 110,
      ry: 50 + (i % 3) * 24,
      vx: (i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 4),
      teal: i % 2 === 0,
    }));

    const cityLights = Array.from({ length: reducedMotion ? 24 : 72 }, (_, i) => ({
      x: Math.random() * w,
      y: h * (0.64 + Math.random() * 0.34),
      r: 1.2 + (i % 4) * 1.3,
      phase: Math.random() * Math.PI * 2,
      teal: i % 3 !== 0,
    }));

    const risingMotes = Array.from({ length: reducedMotion ? 10 : 30 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: -(12 + (i % 5) * 8),
      r: 1 + (i % 3) * 0.9,
      phase: i * 0.6,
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
      const spd = reducedMotion ? 0.12 : playRef.current ? 1 + a.ambientBreath * 0.5 : 0.25;
      t += dt * spd;

      ctx.clearRect(0, 0, w, h);

      // 1. Drifting high-altitude dark-teal & violet cloud strata
      for (const c of cloudStrata) {
        c.x += c.vx * dt * spd;
        if (c.x - c.rx > w) c.x = -c.rx;
        if (c.x + c.rx < 0) c.x = w + c.rx;
        const g = ctx.createRadialGradient(c.x, c.y, 12, c.x, c.y, c.rx);
        g.addColorStop(
          0,
          c.teal
            ? `rgba(20, 184, 166, ${(0.09 + a.ambientBreath * 0.06).toFixed(3)})`
            : `rgba(124, 58, 237, ${(0.09 + a.ambientBreath * 0.06).toFixed(3)})`
        );
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Distant futuristic city bokeh lights glittering far below in the haze
      for (const l of cityLights) {
        const tw = 0.45 + 0.55 * Math.sin(t * 2.1 + l.phase);
        const alpha = tw * (0.28 + a.beatPulse * 0.25);
        ctx.fillStyle = l.teal
          ? `rgba(45, 212, 191, ${alpha.toFixed(3)})`
          : `rgba(167, 139, 250, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Levitating zero-gravity mist motes drifting upward
      for (const m of risingMotes) {
        m.y += m.vy * dt * spd;
        m.x += Math.sin(t + m.phase) * 8 * dt;
        if (m.y < -12) {
          m.y = h + 12;
          m.x = Math.random() * w;
        }
        ctx.fillStyle = `rgba(204, 251, 241, ${(0.24 + a.beatPulse * 0.24).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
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
            'radial-gradient(ellipse 85% 65% at 50% 34%, rgba(15, 118, 110, 0.34) 0%, rgba(76, 29, 149, 0.26) 46%, #02060a 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div
        className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none"
        style={{ perspective: '900px' }}
      >
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.72, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1.04 + audio.ambientBreath * 0.04, filter: 'blur(0px)' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -48, scale: 1.24, filter: 'blur(12px)' }}
            transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-5xl text-center"
          >
            <p className="font-sans font-bold uppercase text-4xl sm:text-6xl md:text-7xl leading-[1.06] tracking-[0.04em] flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                const depthY = reducedMotion ? 0 : ((i % 2) * 2 - 1) * 10;
                return (
                  <motion.span
                    key={`${line.id}-hr-${i}`}
                    animate={{ y: isCurrent ? depthY - 8 : depthY, scale: isCurrent ? 1.12 : 1 }}
                    transition={{ duration: 0.45 }}
                    className="inline-block"
                    style={{
                      color: isCurrent ? '#f0fdfa' : isPast ? 'rgba(153, 246, 228, 0.8)' : 'rgba(94, 234, 212, 0.3)',
                      textShadow: isCurrent
                        ? '0 0 28px rgba(45, 212, 191, 0.85), 0 0 60px rgba(124, 58, 237, 0.55)'
                        : '0 6px 24px rgba(0, 0, 0, 0.85)',
                    }}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-5 text-center mx-auto text-teal-100/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
