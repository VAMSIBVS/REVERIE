import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 16. I WONDER — The Future I Haven't Reached Yet (Kanye West)
 * Subtle refinement preserving the warm golden horizon identity & monumental typography:
 * curving organic ascending light path (not one rigid straight line), drifting golden-hour clouds,
 * and sweeping celestial light rays responding gently to musical swells.
 */
export const IWonderHorizon: React.FC<ExclusiveTreatmentProps> = ({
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

    const clouds = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: h * (0.14 + (i % 4) * 0.1),
      rx: 160 + (i % 3) * 85,
      ry: 40 + (i % 2) * 20,
      vx: 6 + (i % 3) * 5,
    }));

    let raf = 0;
    let t = 0;
    let stepOffset = 0;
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
      const spd = reducedMotion ? 0.1 : playRef.current ? 1 + a.ambientBreath * 0.45 : 0.25;
      t += dt * spd;
      stepOffset = (stepOffset + dt * 0.22 * spd) % 1;

      ctx.clearRect(0, 0, w, h);

      // Gentle drifting horizon perspective
      const cx = w * (0.5 + Math.sin(t * 0.14) * 0.06);
      const sunY = h * (0.58 + Math.cos(t * 0.11) * 0.025);

      // Glowing golden horizon sun + diagonal hopeful light shafts
      const sunR = Math.min(w, h) * (0.32 + a.ambientBreath * 0.06);
      const sg = ctx.createRadialGradient(cx, sunY, 8, cx, sunY, sunR);
      sg.addColorStop(0, 'rgba(255, 251, 235, 0.56)');
      sg.addColorStop(0.35, 'rgba(251, 146, 60, 0.34)');
      sg.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();

      // Organic drifting sunlit clouds
      for (const c of clouds) {
        c.x += c.vx * dt * spd;
        if (c.x - c.rx > w) c.x = -c.rx;
        const cg = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, c.rx);
        cg.addColorStop(0, 'rgba(254, 243, 199, 0.11)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gently curving ascending staircase path toward the sun (organic curve, not straight line)
      for (let i = 0; i < 12; i++) {
        const p = (i / 12 + stepOffset) % 1;
        const y = h - Math.pow(p, 0.92) * (h - sunY);
        const curveX = cx + Math.sin(p * Math.PI * 1.4 + t * 0.25) * (1 - p) * (w * 0.09);
        const halfW = (1 - p * 0.8) * w * 0.32;
        ctx.strokeStyle = `rgba(254, 243, 199, ${((1 - p) * (0.28 + a.beatPulse * 0.14)).toFixed(3)})`;
        ctx.lineWidth = 1.4 + (1 - p) * 1.2;
        ctx.beginPath();
        ctx.moveTo(curveX - halfW, y);
        ctx.lineTo(curveX + halfW, y);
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
            'linear-gradient(180deg, #0a142e 0%, #1d2d58 38%, #9a3412 62%, #1a0f08 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 26, letterSpacing: '0.16em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.06em' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -20 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-5xl text-center"
          >
            <p className="font-editorial uppercase text-4xl sm:text-5xl md:text-6xl leading-[1.12] flex flex-wrap items-center justify-center gap-x-[0.3em] gap-y-2.5">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <span
                    key={`${line.id}-iw-${i}`}
                    className="inline-block transition-all duration-350"
                    style={{
                      color: isCurrent ? '#fffbeb' : isPast ? '#fde68a' : 'rgba(254, 243, 199, 0.38)',
                      textShadow: isCurrent
                        ? '0 0 28px rgba(251, 191, 36, 0.9), 0 0 60px rgba(234, 88, 12, 0.55)'
                        : '0 4px 20px rgba(12, 18, 40, 0.75)',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-amber-100/80" />
          </motion.div>
        )}
      </div>
    </>
  );
};
