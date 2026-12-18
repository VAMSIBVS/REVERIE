import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 01. NO IDEA — Dream You Don't Want to Wake Up From
 * True edge-to-edge full-screen floating violet/pink/deep-blue dreamscape (zero rectangular clipping!):
 * layered nebula haze clouds across the whole viewport, multi-depth impossible floating arches,
 * and music-reactive orbiting stardust trails. Preserves 3D approaching lyric typography.
 */
export const NoIdeaDreamscape: React.FC<ExclusiveTreatmentProps> = ({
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

    const nebulae = Array.from({ length: 7 }, (_, i) => ({
      nx: (i * 0.17) % 1,
      ny: (i * 0.29) % 1,
      r: 220 + (i % 3) * 110,
      phase: i * 1.1,
      rgb: i % 3 === 0 ? '139, 92, 246' : i % 3 === 1 ? '236, 72, 153' : '59, 130, 246',
    }));

    const trails = Array.from({ length: reducedMotion ? 18 : 56 }, (_, i) => ({
      angle: (i / 56) * Math.PI * 2,
      radius: 0.14 + (i % 9) * 0.055,
      speed: 0.1 + (i % 5) * 0.035,
      yOff: ((i % 11) - 5) * 0.085,
      hue: i % 3 === 0 ? '#f472b6' : i % 3 === 1 ? '#a855f7' : '#60a5fa',
      size: 1.3 + (i % 4) * 0.75,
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
      if (!reducedMotion && playRef.current) t += dt * (1 + a.intensity * 0.45);
      else if (!reducedMotion) t += dt * 0.25;

      ctx.clearRect(0, 0, w, h);

      // 1. Full-viewport drifting dream nebula mist
      for (const n of nebulae) {
        const cx = n.nx * w + Math.sin(t * 0.25 + n.phase) * 50;
        const cy = n.ny * h + Math.cos(t * 0.2 + n.phase) * 35;
        const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, n.r);
        g.addColorStop(0, `rgba(${n.rgb}, ${(0.12 + a.ambientBreath * 0.07).toFixed(3)})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Impossible floating translucent dream arches spanning full viewport
      ctx.save();
      ctx.translate(w * 0.5, h * 0.52);
      for (let k = 0; k < 5; k++) {
        const sway = Math.sin(t * 0.4 + k * 1.4) * 22;
        const rx = Math.min(w, h) * (0.2 + k * 0.125) * (1 + a.ambientBreath * 0.045);
        const ry = rx * 0.58;
        ctx.save();
        ctx.rotate(Math.sin(t * 0.2 + k) * 0.14 + k * 0.26);
        ctx.strokeStyle =
          k % 2 === 0
            ? `rgba(192, 132, 252, ${(0.14 + a.beatPulse * 0.12).toFixed(3)})`
            : `rgba(244, 114, 182, ${(0.12 + a.ambientBreath * 0.1).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(sway, -k * 12, rx, ry, 0, Math.PI * 0.92, Math.PI * 2.08);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // 3. Orbiting glowing dream-particle trails distributed across full height
      for (const tr of trails) {
        const ang = tr.angle + t * tr.speed;
        const cx = w * 0.5 + Math.cos(ang) * w * tr.radius;
        const cy = h * (0.5 + tr.yOff) + Math.sin(ang * 1.3) * h * 0.16;
        const px = w * 0.5 + Math.cos(ang - 0.14) * w * tr.radius;
        const py = h * (0.5 + tr.yOff) + Math.sin((ang - 0.14) * 1.3) * h * 0.16;

        ctx.strokeStyle = tr.hue;
        ctx.globalAlpha = 0.28 + a.beatPulse * 0.24;
        ctx.lineWidth = tr.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(cx, cy, tr.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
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
            'radial-gradient(ellipse 90% 78% at 50% 42%, rgba(124, 58, 237, 0.34) 0%, rgba(219, 39, 119, 0.18) 38%, rgba(15, 23, 66, 0.92) 74%, #060410 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div
        className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none"
        style={{ perspective: '1100px' }}
      >
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, z: -180, scale: 0.84, filter: 'blur(12px)' }}
            animate={{ opacity: 1, z: 0, scale: 1 + audio.ambientBreath * 0.03, filter: 'blur(0px)' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, z: 140, scale: 1.14, filter: 'blur(14px)' }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <p className="font-serif-poetic italic font-light text-4xl sm:text-5xl md:text-6xl leading-[1.18] flex flex-wrap items-center justify-center gap-x-[0.28em] gap-y-2.5">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                const driftY = ((i % 3) - 1) * 7;
                return (
                  <motion.span
                    key={`${line.id}-ni-${i}`}
                    animate={
                      reducedMotion
                        ? undefined
                        : {
                            y: isCurrent ? driftY - 6 : driftY,
                            scale: isCurrent ? 1.08 : 1,
                            opacity: isCurrent ? 1 : isPast ? 0.72 : 0.34,
                          }
                    }
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block"
                    style={{
                      color: isCurrent ? '#fdf2f8' : isPast ? '#e9d5ff' : '#c4b5fd',
                      textShadow: isCurrent
                        ? '0 0 28px rgba(244, 114, 182, 0.85), 0 0 60px rgba(168, 85, 247, 0.55)'
                        : '0 4px 20px rgba(15, 10, 40, 0.7)',
                    }}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-fuchsia-100/70" />
          </motion.div>
        )}
      </div>
    </>
  );
};
