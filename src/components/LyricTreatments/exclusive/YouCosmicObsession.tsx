import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 10. YOU — Lost Inside You
 * True full-viewport dark violet/midnight-blue/muted-magenta cosmic orbit
 * (gradient + canvas outside perspective wrapper so zero rectangular clipping occurs).
 */
export const YouCosmicObsession: React.FC<ExclusiveTreatmentProps> = ({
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
      if (!reducedMotion && playRef.current) t += dt * (0.55 + a.ambientBreath * 0.35);
      else if (!reducedMotion) t += dt * 0.18;

      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w * 0.5, h * 0.48);
      for (let r = 0; r < 5; r++) {
        ctx.save();
        ctx.rotate(t * (0.18 + r * 0.06) * (r % 2 === 0 ? 1 : -1));
        const rad = Math.min(w, h) * (0.16 + r * 0.095);
        ctx.strokeStyle =
          r % 2 === 0
            ? `rgba(168, 85, 247, ${(0.18 + a.beatPulse * 0.14).toFixed(3)})`
            : `rgba(192, 38, 211, ${(0.14 + a.ambientBreath * 0.12).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(0, 0, rad, rad * (0.35 + (r % 3) * 0.18), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      const yMir = h * 0.8;
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = `rgba(139, 92, 246, ${(0.14 - i * 0.018).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, yMir + i * 14, w * (0.18 + i * 0.09), 10 + i * 3, 0, 0, Math.PI * 2);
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
            'radial-gradient(ellipse 84% 72% at 50% 46%, rgba(88, 28, 135, 0.36) 0%, rgba(30, 27, 75, 0.58) 45%, #04030c 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div
        className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none"
        style={{ perspective: '1000px' }}
      >
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateY: -18, scale: 0.92, filter: 'blur(8px)' }}
            animate={{ opacity: 1, rotateY: 0, scale: 1, filter: 'blur(0px)' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotateY: 18, scale: 1.06, filter: 'blur(10px)' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-editorial text-4xl sm:text-5xl md:text-6xl leading-[1.16] tracking-[0.02em] flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <span
                    key={`${line.id}-yc-${i}`}
                    className="inline-block transition-all duration-400"
                    style={{
                      color: isCurrent ? '#faf5ff' : isPast ? 'rgba(233, 213, 255, 0.8)' : 'rgba(192, 132, 252, 0.28)',
                      textShadow: isCurrent
                        ? '0 0 28px rgba(217, 70, 239, 0.85), 0 0 58px rgba(109, 40, 217, 0.55)'
                        : '0 4px 20px rgba(0, 0, 0, 0.85)',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-fuchsia-200/70" />
          </motion.div>
        )}
      </div>
    </>
  );
};
