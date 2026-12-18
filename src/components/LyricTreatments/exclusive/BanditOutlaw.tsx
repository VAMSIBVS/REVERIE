import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 08. BANDIT — Outlaws of the Night
 * Immersive underground concrete street-racing tunnel: receding perspective tunnel arches,
 * passing overhead sodium-vapor lamps, twin volumetric headlights cutting through fog,
 * and crimson taillight asphalt reflections. Preserves graffiti-stroke typography.
 */
export const BanditOutlaw: React.FC<ExclusiveTreatmentProps> = ({
  line,
  lineIndex,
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
    let zPhase = 0;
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
      const spd = reducedMotion ? 0.1 : playRef.current ? 1 + a.intensity * 0.95 : 0.2;
      t += dt * spd;
      zPhase = (zPhase + dt * 0.95 * spd) % 1;

      ctx.clearRect(0, 0, w, h);

      const vpX = w * (0.5 + Math.sin(t * 0.65) * 0.06);
      const vpY = h * 0.48;

      // 1. Receding 3D concrete tunnel arches + overhead sodium lamps
      for (let i = 0; i < 9; i++) {
        const p = (i / 9 + zPhase) % 1;
        const sc = Math.pow(p, 2.2);
        const rx = w * 0.68 * sc;
        const ry = h * 0.62 * sc;

        ctx.strokeStyle = `rgba(113, 113, 122, ${(0.08 + p * 0.24).toFixed(3)})`;
        ctx.lineWidth = 2 + p * 6;
        ctx.beginPath();
        ctx.ellipse(vpX, vpY + ry * 0.2, rx, ry, 0, Math.PI, Math.PI * 2);
        ctx.stroke();

        // Overhead sodium-orange tunnel light fixture
        const lampY = vpY + ry * 0.2 - ry;
        const lg = ctx.createRadialGradient(vpX, lampY, 1, vpX, lampY, 30 + p * 90);
        lg.addColorStop(0, `rgba(255, 237, 213, ${(p * 0.6).toFixed(3)})`);
        lg.addColorStop(0.4, `rgba(249, 115, 22, ${(p * 0.28).toFixed(3)})`);
        lg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(vpX, lampY, 30 + p * 90, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Twin volumetric car headlights + crimson tail-glow on wet asphalt
      const hlY = h * 0.72;
      for (const side of [-1, 1]) {
        const hx = vpX + side * (w * 0.14);
        const cone = ctx.createRadialGradient(hx, hlY, 4, hx, hlY, 260 + a.beatPulse * 50);
        cone.addColorStop(0, `rgba(255, 245, 230, ${(0.28 + a.beatPulse * 0.18).toFixed(3)})`);
        cone.addColorStop(0.35, 'rgba(220, 38, 38, 0.18)');
        cone.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.ellipse(hx, hlY, 260, 120, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Wet asphalt reflection horizon
      const roadG = ctx.createLinearGradient(0, h * 0.68, 0, h);
      roadG.addColorStop(0, 'rgba(185, 28, 28, 0.12)');
      roadG.addColorStop(1, 'rgba(5, 5, 7, 0.85)');
      ctx.fillStyle = roadG;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  const tilt = lineIndex % 2 === 0 ? -3.2 : 2.6;

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 62% at 50% 54%, rgba(153, 27, 27, 0.28) 0%, rgba(18, 16, 20, 0.96) 62%, #040406 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 90, skewX: -14, rotate: tilt }}
            animate={{ opacity: 1, x: 0, skewX: -6, rotate: tilt }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -90, skewX: -18 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-handwritten text-5xl sm:text-6xl md:text-7xl leading-[1.1] tracking-[0.02em] flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <span
                    key={`${line.id}-bo-${i}`}
                    className="inline-block transition-all duration-150"
                    style={{
                      color: isCurrent ? '#fff7ed' : isPast ? '#e4e4e7' : 'rgba(161, 161, 170, 0.36)',
                      textShadow: isCurrent
                        ? '0 0 22px rgba(249, 115, 22, 0.9), 4px 4px 0px rgba(185, 28, 28, 0.95)'
                        : '3px 3px 0px rgba(0, 0, 0, 0.85)',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-zinc-200/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
