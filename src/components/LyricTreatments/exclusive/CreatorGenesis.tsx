import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 18. CREATOR — The Birth of Something Extraordinary (Lena Raine)
 * Full-screen evolving hexagonal spiral & luminous sacred-geometry lattice:
 * interlocking hexagonal rings construct, connect with energy filaments, separate,
 * and bloom across the entire viewport in sync with musical energy.
 */
export const CreatorGenesis: React.FC<ExclusiveTreatmentProps> = ({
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

    const drawHex = (x: number, y: number, r: number, rot: number) => {
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const ang = rot + (i / 6) * Math.PI * 2;
        const px = x + Math.cos(ang) * r;
        const py = y + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const hexNodes = Array.from({ length: reducedMotion ? 16 : 36 }, (_, i) => ({
      arm: i % 6,
      step: Math.floor(i / 6) + 1,
      phase: i * 0.52,
      color: i % 4 === 0 ? '#22d3ee' : i % 4 === 1 ? '#34d399' : i % 4 === 2 ? '#a78bfa' : '#fbbf24',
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
      if (!reducedMotion && playRef.current) t += dt * (0.65 + a.intensity * 0.7);
      else if (!reducedMotion) t += dt * 0.18;

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxDim = Math.hypot(w, h) * 0.52;
      const bloom = 0.72 + a.ambientBreath * 0.28 + a.beatPulse * 0.24;

      // Central genesis radiant core
      const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, maxDim * 0.55);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
      cg.addColorStop(0.22, 'rgba(52, 211, 153, 0.26)');
      cg.addColorStop(0.55, 'rgba(139, 92, 246, 0.16)');
      cg.addColorStop(0.85, 'rgba(251, 191, 36, 0.08)');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, maxDim * 0.55, 0, Math.PI * 2);
      ctx.fill();

      // Full-screen concentric rotating hexagonal spiral rings
      const ringColors = ['#22d3ee', '#34d399', '#a78bfa', '#fbbf24'];
      for (let r = 0; r < 8; r++) {
        const rad = maxDim * (0.09 + r * 0.115) * (0.9 + bloom * 0.14);
        ctx.strokeStyle = ringColors[r % ringColors.length];
        ctx.globalAlpha = 0.14 + a.beatPulse * 0.14;
        ctx.lineWidth = 1.2 + (r === 2 || r === 5 ? 0.8 : 0);
        drawHex(cx, cy, rad, t * (0.14 + r * 0.025) * (r % 2 === 0 ? 1 : -1) + r * 0.26);
        ctx.stroke();
      }

      // Evolving spiral hex nodes that connect & separate across the entire screen
      for (const n of hexNodes) {
        const spiralAng = (n.arm / 6) * Math.PI * 2 + n.step * 0.36 + t * 0.22;
        const breathe = 0.85 + 0.18 * Math.sin(t * 0.9 + n.phase);
        const dist = (n.step / 6.2) * maxDim * breathe;
        const nx = cx + Math.cos(spiralAng) * dist;
        const ny = cy + Math.sin(spiralAng) * dist;
        const hexR = (14 + n.step * 6) * (0.85 + a.bass * 0.3);

        // Energy filament back toward center
        ctx.strokeStyle = n.color;
        ctx.globalAlpha = 0.08 + a.beatPulse * 0.08;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(spiralAng) * (dist * 0.55), cy + Math.sin(spiralAng) * (dist * 0.55));
        ctx.lineTo(nx, ny);
        ctx.stroke();

        // Floating hex cell
        ctx.globalAlpha = 0.22 + a.ambientBreath * 0.18 + a.beatPulse * 0.16;
        ctx.lineWidth = 1.1;
        drawHex(nx, ny, hexR, spiralAng + t * 0.35);
        ctx.stroke();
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
            'radial-gradient(ellipse 85% 75% at 50% 50%, rgba(16, 185, 129, 0.24) 0%, rgba(91, 33, 182, 0.24) 44%, #040710 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line ? (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.15, filter: 'blur(8px)' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-editorial text-4xl sm:text-5xl md:text-6xl leading-[1.16] flex flex-wrap items-center justify-center gap-x-[0.28em] gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <span
                    key={`${line.id}-cg-${i}`}
                    className="inline-block transition-all duration-300"
                    style={{
                      color: isCurrent ? '#fefce8' : isPast ? '#a7f3d0' : 'rgba(167, 139, 250, 0.36)',
                      textShadow: isCurrent
                        ? '0 0 24px rgba(52, 211, 153, 0.9), 0 0 52px rgba(251, 191, 36, 0.55)'
                        : 'none',
                    }}
                  >
                    {w.text}
                  </span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-emerald-100/75" />
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-emerald-100/75">
            <span className="font-editorial italic text-xl sm:text-2xl tracking-[0.06em]">
              The Birth of Something Extraordinary
            </span>
            <span className="font-mono-code text-[9px] tracking-[0.32em] uppercase text-amber-200/60">
              Creator · Lena Raine
            </span>
          </div>
        )}
      </div>
    </>
  );
};
