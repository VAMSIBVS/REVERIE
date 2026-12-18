import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 07. CARDIGAN — A Memory Made of Clouds
 * Preserves the soft romantic pastel clouds & falling leaves/petals,
 * upgraded with 3 balanced depth layers (far, mid, near), gentle organic wind gusts,
 * and full-viewport dreamy cloud drift without overcrowding.
 */
export const CardiganClouds: React.FC<ExclusiveTreatmentProps> = ({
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

    const clouds = Array.from({ length: 14 }, (_, i) => ({
      x: (i / 14) * w,
      y: h * (0.12 + (i % 6) * 0.16),
      rx: 140 + (i % 4) * 65,
      ry: 52 + (i % 3) * 26,
      vx: 7 + (i % 4) * 4.5,
      color:
        i % 3 === 0
          ? 'rgba(251, 207, 232, 0.15)'
          : i % 3 === 1
          ? 'rgba(221, 214, 254, 0.15)'
          : 'rgba(186, 230, 253, 0.13)',
    }));

    // 38 balanced falling leaves/petals across 3 depths (far/mid/near)
    const leaves = Array.from({ length: reducedMotion ? 12 : 38 }, (_, i) => {
      const depth = i < 14 ? 0.55 : i < 28 ? 0.85 : 1.25;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        depth,
        size: (3.2 + (i % 4) * 1.4) * depth,
        vx: (10 + (i % 4) * 6) * depth,
        vy: (12 + (i % 5) * 6) * depth,
        rot: Math.random() * Math.PI * 2,
        vRot: (i % 2 === 0 ? 1 : -1) * (0.5 + (i % 3) * 0.35),
        swayPhase: Math.random() * Math.PI * 2,
        tint:
          i % 3 === 0
            ? 'rgba(254, 243, 199, '
            : i % 3 === 1
            ? 'rgba(251, 207, 232, '
            : 'rgba(221, 214, 254, ',
      };
    });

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
      const spd = reducedMotion ? 0.1 : playRef.current ? 1 + a.ambientBreath * 0.4 : 0.3;
      t += dt * spd;

      ctx.clearRect(0, 0, w, h);

      for (const c of clouds) {
        c.x += c.vx * dt * spd;
        if (c.x - c.rx > w) c.x = -c.rx;
        const g = ctx.createRadialGradient(c.x, c.y, 12, c.x, c.y, c.rx);
        g.addColorStop(0, c.color);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle rhythmic wind gust across the cloudscape
      const windGust = Math.sin(t * 0.45) * 18;
      for (const lf of leaves) {
        lf.x += (lf.vx + windGust * lf.depth + Math.sin(t * 1.1 + lf.swayPhase) * 14) * dt * spd;
        lf.y += lf.vy * dt * spd;
        lf.rot += lf.vRot * dt * spd;
        if (lf.x > w + 30) lf.x = -30;
        if (lf.x < -30) lf.x = w + 30;
        if (lf.y > h + 30) {
          lf.y = -20;
          lf.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(lf.x, lf.y);
        ctx.rotate(lf.rot);
        const alpha = (0.22 + lf.depth * 0.24).toFixed(3);
        ctx.fillStyle = `${lf.tint}${alpha})`;
        ctx.beginPath();
        ctx.moveTo(0, -lf.size);
        ctx.quadraticCurveTo(lf.size * 0.8, -lf.size * 0.15, 0, lf.size);
        ctx.quadraticCurveTo(-lf.size * 0.8, -lf.size * 0.15, 0, -lf.size);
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
            'radial-gradient(ellipse 85% 70% at 50% 42%, rgba(192, 132, 252, 0.28) 0%, rgba(244, 114, 182, 0.18) 40%, rgba(30, 27, 52, 0.94) 80%, #100c1d 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -18, filter: 'blur(12px)' }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-serif-poetic font-light text-4xl sm:text-5xl md:text-6xl leading-[1.2] tracking-[0.02em] flex flex-wrap items-center justify-center gap-x-[0.28em] gap-y-2.5">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <motion.span
                    key={`${line.id}-cc-${i}`}
                    animate={reducedMotion ? undefined : { y: isCurrent ? -5 - audio.ambientBreath * 4 : 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block transition-colors duration-500"
                    style={{
                      color: isCurrent ? '#fffbeb' : isPast ? 'rgba(252, 231, 243, 0.85)' : 'rgba(221, 214, 254, 0.38)',
                      textShadow: isCurrent
                        ? '0 0 28px rgba(251, 207, 232, 0.85), 0 0 55px rgba(196, 181, 253, 0.5)'
                        : '0 4px 18px rgba(18, 12, 34, 0.65)',
                    }}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-pink-100/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
