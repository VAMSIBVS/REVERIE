import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 09. TORE UP — Controlled Destruction
 * Cohesive full-screen industrial fracture arena: glowing electric-red fracture lines
 * splitting the dark concrete backdrop on beats, depth-layered rotating glass/steel shards
 * with motion-streak trails, and colliding kinetic typography preserved intact.
 */
export const ToreUpDestruction: React.FC<ExclusiveTreatmentProps> = ({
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

    const shards = Array.from({ length: reducedMotion ? 12 : 34 }, (_, i) => {
      const depth = 0.45 + (i % 4) * 0.25;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 160 * depth,
        vy: (Math.random() - 0.5) * 150 * depth,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 3.6,
        size: (12 + (i % 5) * 10) * depth,
        depth,
        red: i % 3 === 0,
      };
    });

    // Jagged glowing structural fracture seams across the arena
    const cracks = [
      [
        [0, 0.22],
        [0.18, 0.3],
        [0.32, 0.26],
        [0.45, 0.42],
      ],
      [
        [1, 0.78],
        [0.82, 0.68],
        [0.68, 0.72],
        [0.54, 0.58],
      ],
      [
        [0.12, 1],
        [0.24, 0.78],
        [0.38, 0.82],
      ],
    ];

    let raf = 0;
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
      const spd = reducedMotion ? 0.1 : playRef.current ? 1 + a.intensity * 1.45 + a.beatPulse * 1.2 : 0.22;

      ctx.clearRect(0, 0, w, h);

      // 1. Structural fracture fissures pulsing electric red with bass
      for (const pts of cracks) {
        ctx.strokeStyle = `rgba(239, 68, 68, ${(0.18 + a.beatPulse * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1.4 + a.beatPulse * 2.2;
        ctx.beginPath();
        pts.forEach(([nx, ny], idx) => {
          if (idx === 0) ctx.moveTo(nx * w, ny * h);
          else ctx.lineTo(nx * w, ny * h);
        });
        ctx.stroke();
      }

      // 2. Depth-layered rotating glass & steel shards with subtle speed streaks
      for (const s of shards) {
        s.x += s.vx * dt * spd;
        s.y += s.vy * dt * spd;
        s.rot += s.vRot * dt * spd;
        if (s.x < -70) s.x = w + 70;
        if (s.x > w + 70) s.x = -70;
        if (s.y < -70) s.y = h + 70;
        if (s.y > h + 70) s.y = -70;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.red
          ? `rgba(239, 68, 68, ${(0.16 + s.depth * 0.12).toFixed(3)})`
          : `rgba(255, 255, 255, ${(0.06 + s.depth * 0.06).toFixed(3)})`;
        ctx.strokeStyle = s.red
          ? `rgba(251, 146, 60, ${(0.35 + a.beatPulse * 0.35).toFixed(3)})`
          : 'rgba(255, 255, 255, 0.24)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.72, s.size * 0.38);
        ctx.lineTo(-s.size * 0.58, s.size * 0.68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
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
            'radial-gradient(ellipse 80% 65% at 50% 50%, rgba(220, 38, 38, 0.3) 0%, #090304 66%, #020101 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            className="max-w-5xl text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <p className="font-kinetic font-black uppercase text-4xl sm:text-6xl md:text-7xl leading-[0.98] tracking-[-0.03em] flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                const fromX = i % 2 === 0 ? -48 : 48;
                const fromRot = i % 2 === 0 ? -9 : 9;
                return (
                  <motion.span
                    key={`${line.id}-tu-${i}`}
                    initial={reducedMotion ? false : { x: fromX, rotate: fromRot, opacity: 0, scale: 1.25 }}
                    animate={{
                      x: 0,
                      rotate: isCurrent ? (i % 2 === 0 ? -2 : 2) : 0,
                      opacity: 1,
                      scale: isCurrent ? 1.12 + audio.beatPulse * 0.08 : 1,
                    }}
                    transition={{ duration: 0.26, delay: i * 0.025, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block"
                    style={{
                      color: isCurrent ? '#ff2a2a' : isPast ? '#ffffff' : 'rgba(255,255,255,0.34)',
                      textShadow: isCurrent
                        ? '0 0 28px rgba(239, 68, 68, 0.9), -2px 0 0 #fff, 2px 0 0 #fb923c'
                        : '0 4px 16px rgba(0,0,0,0.85)',
                    }}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-red-100/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
