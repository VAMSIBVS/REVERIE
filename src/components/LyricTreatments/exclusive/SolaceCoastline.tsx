import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 12. SOLACE — Finding Peace in Being Alone (Txmy)
 * Dedicated living coastal environment (never a static wallpaper):
 * slowly drifting sea-mist banks, parallax rolling coastline ridges, animated ocean tide waves
 * reflecting soft golden sunlight, and serene drifting light motes reacting gently to audio breath.
 */
export const SolaceCoastline: React.FC<ExclusiveTreatmentProps> = ({
  line,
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

    const mist = Array.from({ length: 7 }, (_, i) => ({
      x: (i / 7) * w,
      y: h * (0.28 + (i % 4) * 0.1),
      rx: 180 + (i % 3) * 90,
      ry: 42 + (i % 2) * 20,
      vx: 5 + (i % 3) * 4,
    }));

    const motes = Array.from({ length: reducedMotion ? 10 : 28 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.7,
      vy: -(5 + (i % 4) * 4),
      r: 1 + (i % 3) * 0.8,
      phase: i * 0.9,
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
      const spd = reducedMotion ? 0.1 : playRef.current ? 1 + a.ambientBreath * 0.4 : 0.25;
      t += dt * spd;

      ctx.clearRect(0, 0, w, h);

      const horizon = h * 0.62;
      const sunX = w * (0.5 + Math.sin(t * 0.08) * 0.08);

      // Soft warm sunlight halo breaking through coastal mist
      const sg = ctx.createRadialGradient(sunX, horizon - 30, 8, sunX, horizon - 30, Math.min(w, h) * 0.36);
      sg.addColorStop(0, `rgba(254, 243, 199, ${(0.28 + a.ambientBreath * 0.14).toFixed(3)})`);
      sg.addColorStop(0.45, 'rgba(226, 199, 153, 0.14)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sunX, horizon - 30, Math.min(w, h) * 0.36, 0, Math.PI * 2);
      ctx.fill();

      // Drifting sea-mist layers
      for (const m of mist) {
        m.x += m.vx * dt * spd;
        if (m.x - m.rx > w) m.x = -m.rx;
        const mg = ctx.createRadialGradient(m.x, m.y, 10, m.x, m.y, m.rx);
        mg.addColorStop(0, 'rgba(203, 213, 225, 0.08)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gently parallaxing distant coastal mountains
      ctx.fillStyle = 'rgba(24, 34, 48, 0.62)';
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      for (let x = 0; x <= w; x += 32) {
        const ridge = Math.sin((x + t * 8) * 0.0032) * 44 + Math.cos((x + t * 5) * 0.0075) * 18;
        ctx.lineTo(x, horizon - 46 - ridge);
      }
      ctx.lineTo(w, horizon);
      ctx.closePath();
      ctx.fill();

      // Animated rolling ocean tide waves & warm golden sun-path ripples
      for (let r = 0; r < 16; r++) {
        const y = horizon + 10 + r * ((h - horizon) / 16);
        const drift = Math.sin(t * 0.85 + r * 0.65) * 32;
        const span = w * (0.24 + (1 - r / 16) * 0.36);
        ctx.strokeStyle =
          r < 6
            ? `rgba(253, 230, 138, ${((0.24 - r * 0.028) * (1 + a.ambientBreath * 0.35)).toFixed(3)})`
            : `rgba(148, 163, 184, ${(0.14 - r * 0.005).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(sunX - span * 0.5 + drift, y);
        ctx.lineTo(sunX + span * 0.5 + drift, y);
        ctx.stroke();
      }

      // Quiet drifting warm motes
      for (const mo of motes) {
        mo.y += mo.vy * dt * spd;
        mo.x += Math.sin(t * 0.7 + mo.phase) * 8 * dt;
        if (mo.y < -10) {
          mo.y = horizon;
          mo.x = Math.random() * w;
        }
        ctx.fillStyle = `rgba(254, 243, 199, ${(0.25 + a.ambientBreath * 0.25).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mo.x, mo.y, mo.r, 0, Math.PI * 2);
        ctx.fill();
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
            'radial-gradient(ellipse 75% 55% at 50% 54%, rgba(226, 199, 153, 0.26) 0%, rgba(71, 85, 105, 0.46) 46%, #0a121b 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-8 sm:px-16 select-none">
        {line ? (
          <motion.div
            key={line.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0.92, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl text-center"
          >
            <p className="font-serif-poetic font-light text-3xl sm:text-4xl md:text-5xl text-[#f5efe6] tracking-[0.04em] leading-relaxed">
              {line.text}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-slate-200/70" />
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-[#e8dcc8]/65">
            <div className="w-14 h-[1px] bg-[#e8dcc8]/40" />
            <span className="font-serif-poetic italic text-lg sm:text-xl tracking-[0.08em]">
              Finding peace in being alone
            </span>
            <span className="font-mono-code text-[9px] tracking-[0.3em] uppercase opacity-65">
              Solace · Instrumental
            </span>
          </div>
        )}
      </div>
    </>
  );
};
