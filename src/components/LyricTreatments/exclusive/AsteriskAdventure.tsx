import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 20. ASTERISK — Hope and Adventure (ORANGE RANGE)
 * Organic layered anime energy ribbons, multi-depth sweeping light arcs & floating star sparks
 * responding dynamically to beat intensity without static spokes. Preserves bouncy typography.
 */
export const AsteriskAdventure: React.FC<ExclusiveTreatmentProps> = ({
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

    const stars = Array.from({ length: reducedMotion ? 14 : 36 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      depth: 0.4 + (i % 4) * 0.25,
      size: 4 + (i % 4) * 3,
      rot: Math.random() * Math.PI * 2,
      vRot: (i % 2 === 0 ? 1 : -1) * (0.6 + (i % 3) * 0.4),
      color: i % 3 === 0 ? '#fb923c' : i % 3 === 1 ? '#60a5fa' : '#fde047',
    }));

    let raf = 0;
    let t = 0;
    let last = performance.now();

    const drawAsterisk = (x: number, y: number, r: number, rot: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const ang = (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(ang) * r, -Math.sin(ang) * r);
        ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        ctx.stroke();
      }
      ctx.restore();
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const a = audioRef.current;
      if (!reducedMotion && playRef.current) t += dt * (1.2 + a.intensity * 0.95);
      else if (!reducedMotion) t += dt * 0.25;

      ctx.clearRect(0, 0, w, h);

      // Organic layered sweeping energy ribbons across full viewport
      const ribbonColors = ['rgba(249, 115, 22, 0.22)', 'rgba(59, 130, 246, 0.22)', 'rgba(253, 224, 71, 0.18)'];
      for (let r = 0; r < 5; r++) {
        const yCenter = h * (0.2 + r * 0.16);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 26) {
          const y =
            yCenter +
            Math.sin(x * 0.0045 + t * (1.1 + r * 0.18) + r * 1.4) * (34 + a.bass * 38) +
            Math.cos(x * 0.009 - t * 0.8 + r) * 16;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = ribbonColors[r % ribbonColors.length];
        ctx.lineWidth = 3 + a.beatPulse * 4;
        ctx.stroke();
      }

      // Multi-depth floating spinning asterisk stars
      for (const s of stars) {
        s.x += (28 + a.intensity * 35) * s.depth * dt;
        s.y -= (14 + a.ambientBreath * 18) * s.depth * dt;
        s.rot += s.vRot * dt * (1 + a.beatPulse * 1.4);
        if (s.x > w + 30) s.x = -30;
        if (s.y < -30) s.y = h + 30;
        drawAsterisk(s.x, s.y, s.size * s.depth * (1 + a.beatPulse * 0.25), s.rot, s.color, 0.25 + s.depth * 0.35);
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
            'radial-gradient(ellipse 80% 65% at 50% 42%, rgba(249, 115, 22, 0.28) 0%, rgba(37, 99, 235, 0.26) 46%, #060a18 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.82, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.12, y: -16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className="max-w-4xl text-center"
          >
            <p className="font-kinetic font-extrabold text-3xl sm:text-5xl md:text-6xl leading-[1.12] tracking-[-0.01em] flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <motion.span
                    key={`${line.id}-aa-${i}`}
                    animate={
                      reducedMotion
                        ? undefined
                        : {
                            y: isCurrent ? -8 : 0,
                            rotate: isCurrent ? (i % 2 === 0 ? -3 : 3) : 0,
                            scale: isCurrent ? 1.12 : 1,
                          }
                    }
                    transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                    className="inline-block"
                    style={{
                      color: isCurrent ? '#fde047' : isPast ? '#ffffff' : 'rgba(191, 219, 254, 0.42)',
                      textShadow: isCurrent
                        ? '0 4px 0 #f97316, 0 0 26px rgba(59, 130, 246, 0.85)'
                        : '0 3px 12px rgba(0, 0, 0, 0.7)',
                    }}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-5 text-center mx-auto text-yellow-100/85" />
          </motion.div>
        )}
      </div>
    </>
  );
};
