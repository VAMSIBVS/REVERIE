import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 06. NEW DROP — Impact and Dominance
 * Full-screen brutalist futuristic industrial arena: receding perspective steel trusses,
 * molten furnace floor vents, radial impact shockwave rings, and forge-spark blasts.
 * Preserves heavy slam-impact metallic typography.
 */
export const NewDropImpact: React.FC<ExclusiveTreatmentProps> = ({
  line,
  lineIndex,
  activeWordIndex,
  audio,
  isPlaying,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef(0);
  const audioRef = useRef(audio);
  const playRef = useRef(isPlaying);
  audioRef.current = audio;
  playRef.current = isPlaying;

  useEffect(() => {
    burstRef.current += 1;
  }, [line?.id]);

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

    const sparks = Array.from({ length: reducedMotion ? 18 : 76 }, () => ({
      x: w * 0.5,
      y: h * 0.5,
      vx: (Math.random() - 0.5) * 440,
      vy: (Math.random() - 0.5) * 360,
      life: Math.random(),
    }));

    let lastBurst = burstRef.current;
    let shockwave = 0;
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
      if (!reducedMotion && playRef.current) t += dt * (0.9 + a.intensity * 0.6);

      if (burstRef.current !== lastBurst) {
        lastBurst = burstRef.current;
        shockwave = 1;
        for (const s of sparks) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 150 + Math.random() * 520;
          s.x = w * 0.5 + (Math.random() - 0.5) * 200;
          s.y = h * 0.5 + (Math.random() - 0.5) * 70;
          s.vx = Math.cos(ang) * spd;
          s.vy = Math.sin(ang) * spd - 70;
          s.life = 1;
        }
      }

      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      // 1. Futuristic angled brutalist industrial steel girders receding into depth
      ctx.strokeStyle = `rgba(249, 115, 22, ${(0.12 + a.beatPulse * 0.16).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const inset = (i + 1) * 0.085;
        const xL = w * inset;
        const xR = w * (1 - inset);
        ctx.beginPath();
        ctx.moveTo(xL, 0);
        ctx.lineTo(xL + 36, h * 0.5);
        ctx.lineTo(xL, h);
        ctx.moveTo(xR, 0);
        ctx.lineTo(xR - 36, h * 0.5);
        ctx.lineTo(xR, h);
        ctx.stroke();
      }

      // 2. Molten industrial furnace underglow pulsing with bass
      const fg = ctx.createRadialGradient(cx, h * 0.95, 20, cx, h * 0.95, w * 0.55);
      fg.addColorStop(0, `rgba(234, 88, 12, ${(0.34 + a.bass * 0.25).toFixed(3)})`);
      fg.addColorStop(0.5, 'rgba(185, 28, 28, 0.14)');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, h * 0.45, w, h * 0.55);

      // 3. Expanding metallic impact shockwave ring
      if (shockwave > 0.02) {
        shockwave = Math.max(0, shockwave - dt * 1.9);
        const rad = (1 - shockwave) * Math.hypot(w, h) * 0.48;
        ctx.strokeStyle = `rgba(255, 140, 66, ${(shockwave * 0.45).toFixed(3)})`;
        ctx.lineWidth = 2 + shockwave * 5;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4. Radial forge sparks
      for (const s of sparks) {
        if (!reducedMotion && playRef.current) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vy += 420 * dt;
          s.life = Math.max(0, s.life - dt * 0.88);
        }
        if (s.life <= 0.02) continue;
        ctx.strokeStyle = `rgba(251, 146, 60, ${s.life.toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.026, s.y - s.vy * 0.026);
        ctx.stroke();
      }

      void t;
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
            'radial-gradient(ellipse 75% 58% at 50% 50%, rgba(220, 38, 38, 0.3) 0%, rgba(234, 88, 12, 0.14) 40%, #070404 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-8 sm:px-20 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.55, y: -32 }}
            animate={{ opacity: 1, scale: 1 + audio.beatPulse * 0.04, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.78, y: 24 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-condensed uppercase font-bold text-5xl sm:text-7xl md:text-8xl leading-[0.92] tracking-[0.03em] flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <span
                    key={`${line.id}-nd-${i}`}
                    className={`inline-block px-1.5 transition-all duration-150 ${
                      isCurrent
                        ? 'bg-[#ff4d1a] text-black shadow-[0_0_32px_rgba(255,77,26,0.75)]'
                        : isPast
                        ? 'text-white'
                        : 'text-white/32'
                    }`}
                  >
                    {w.text}
                  </span>
                );
              })}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3 font-mono-code text-[10px] tracking-[0.28em] uppercase text-orange-400/60">
              <span className="w-10 h-[2px] bg-orange-500/70" />
              <span>IMPACT // {String(lineIndex + 1).padStart(2, '0')}</span>
              <span className="w-10 h-[2px] bg-orange-500/70" />
            </div>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-3 text-center mx-auto text-orange-100/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
