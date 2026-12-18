import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 04. TOO MANY NIGHTS — An Endless Night Without an Exit
 * Preserves the exact beloved dark futuristic city & receding highway environment,
 * with a crisp, refined editorial typography polish for even cleaner contrast and legibility.
 */
export const TooManyNightsCity: React.FC<ExclusiveTreatmentProps> = ({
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
    let zOff = 0;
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
      if (!reducedMotion && playRef.current) zOff = (zOff + dt * (0.65 + a.intensity * 0.45)) % 1;

      ctx.clearRect(0, 0, w, h);

      const horizonY = h * 0.56;
      const cx = w * 0.5;

      // Distant futuristic skyline monoliths (preserved)
      ctx.fillStyle = 'rgba(10, 14, 34, 0.85)';
      const towers = 16;
      const tw = w / towers;
      for (let i = 0; i < towers; i++) {
        const th = 45 + ((i * 53) % 130);
        ctx.fillRect(i * tw + 2, horizonY - th, tw - 4, th);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(129, 140, 248, 0.25)' : 'rgba(167, 139, 250, 0.16)';
        ctx.fillRect(i * tw + tw * 0.45, horizonY - th + 10, 2, th - 18);
        ctx.fillStyle = 'rgba(10, 14, 34, 0.85)';
      }

      // Endless receding perspective highway lines (preserved)
      ctx.strokeStyle = `rgba(129, 140, 248, ${(0.22 + a.ambientBreath * 0.14).toFixed(3)})`;
      ctx.lineWidth = 1;
      for (let lane = -4; lane <= 4; lane++) {
        ctx.beginPath();
        ctx.moveTo(cx + lane * 14, horizonY);
        ctx.lineTo(cx + lane * (w * 0.28), h);
        ctx.stroke();
      }
      for (let k = 0; k < 10; k++) {
        const p = (k / 10 + zOff) % 1;
        const y = horizonY + Math.pow(p, 2.2) * (h - horizonY);
        ctx.strokeStyle = `rgba(165, 180, 252, ${(p * 0.28).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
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
            'linear-gradient(180deg, #030510 0%, #0b1029 48%, #16133a 56%, #050712 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
          >
            {/* Refined subtle architectural echo */}
            <p
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-6 font-editorial italic text-2xl sm:text-4xl text-indigo-300/14 blur-[1px] select-none line-clamp-1"
            >
              {line.text}
            </p>

            {/* Refined crisp high-legibility nocturnal editorial-sans typography */}
            <p className="relative font-editorial text-4xl sm:text-5xl md:text-[3.75rem] tracking-[0.015em] leading-[1.14] flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <span
                    key={`${line.id}-tmn-${i}`}
                    className="inline-block transition-all duration-300"
                    style={{
                      color: isCurrent ? '#ffffff' : isPast ? 'rgba(224, 231, 255, 0.86)' : 'rgba(165, 180, 252, 0.36)',
                      textShadow: isCurrent
                        ? '0 0 26px rgba(129, 140, 248, 0.9), 0 0 54px rgba(99, 102, 241, 0.45), 0 4px 18px rgba(0,0,0,0.85)'
                        : '0 2px 16px rgba(0, 0, 0, 0.85)',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-indigo-200/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
