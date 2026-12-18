import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 19. DREITON — The Beautiful Loneliness of Exploration (C418)
 * Living panoramic exploration world: 3 parallax mountain/island depth layers scrolling smoothly
 * at different speeds, glowing drifting mist motes, shimmering calm turquoise water reflections,
 * and music-responsive atmospheric light shifts.
 */
export const DreitonExploration: React.FC<ExclusiveTreatmentProps> = ({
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

    const islands = [
      { nx: 0.16, ny: 0.34, rx: 84, ry: 24, depth: 0.45, phase: 0.2 },
      { nx: 0.56, ny: 0.26, rx: 112, ry: 30, depth: 0.72, phase: 1.7 },
      { nx: 0.86, ny: 0.4, rx: 66, ry: 18, depth: 0.95, phase: 3.1 },
      { nx: 0.36, ny: 0.44, rx: 52, ry: 15, depth: 0.58, phase: 4.5 },
    ];

    const motes = Array.from({ length: reducedMotion ? 14 : 42 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.72,
      vx: -(6 + (i % 5) * 4),
      size: 1.2 + (i % 3) * 1.1,
      phase: i * 0.8,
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
      if (!reducedMotion && playRef.current) t += dt * (0.45 + a.ambientBreath * 0.35);
      else if (!reducedMotion) t += dt * 0.14;

      ctx.clearRect(0, 0, w, h);

      const seaY = h * 0.66;

      // Soft celestial moon/mist glow drifting slowly across sky
      const moonX = w * (0.5 + Math.sin(t * 0.08) * 0.18);
      const moonY = h * 0.28;
      const mg = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, Math.min(w, h) * 0.38);
      mg.addColorStop(0, `rgba(167, 243, 208, ${(0.24 + a.ambientBreath * 0.12).toFixed(3)})`);
      mg.addColorStop(0.45, 'rgba(45, 212, 191, 0.12)');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(moonX, moonY, Math.min(w, h) * 0.38, 0, Math.PI * 2);
      ctx.fill();

      // 2 parallax distant mountain ranges moving continuously at different speeds
      for (let layer = 0; layer < 2; layer++) {
        const speed = layer === 0 ? 12 : 24;
        const amp = layer === 0 ? 58 : 38;
        ctx.fillStyle = layer === 0 ? 'rgba(13, 74, 88, 0.42)' : 'rgba(6, 46, 56, 0.62)';
        ctx.beginPath();
        ctx.moveTo(0, seaY);
        for (let x = 0; x <= w; x += 28) {
          const sx = x + t * speed;
          const ridge =
            Math.sin(sx * 0.0028 + layer * 2.2) * amp +
            Math.cos(sx * 0.0072 + layer) * (amp * 0.42);
          ctx.lineTo(x, seaY - 38 - layer * 16 - ridge);
        }
        ctx.lineTo(w, seaY);
        ctx.closePath();
        ctx.fill();
      }

      // Parallax drifting floating islands + water reflection
      for (const isl of islands) {
        const cx = (((isl.nx - t * 0.012 * isl.depth) % 1.24) + 1.24) % 1.24 * w - w * 0.12;
        const cy = isl.ny * h + Math.sin(t * 0.65 + isl.phase) * 14 * isl.depth;
        ctx.fillStyle = `rgba(20, 184, 166, ${(0.16 + isl.depth * 0.14).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(cx - isl.rx, cy);
        ctx.quadraticCurveTo(cx, cy - isl.ry * 1.45, cx + isl.rx, cy);
        ctx.lineTo(cx + isl.rx * 0.34, cy + isl.ry * 1.9);
        ctx.lineTo(cx - isl.rx * 0.26, cy + isl.ry * 1.35);
        ctx.closePath();
        ctx.fill();
      }

      // Calm turquoise ocean reflections shimmering horizontally
      const seaGrad = ctx.createLinearGradient(0, seaY, 0, h);
      seaGrad.addColorStop(0, 'rgba(15, 118, 110, 0.28)');
      seaGrad.addColorStop(1, 'rgba(3, 18, 28, 0.88)');
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, seaY, w, h - seaY);

      for (let i = 0; i < 14; i++) {
        const y = seaY + 8 + i * ((h - seaY) / 14);
        const shift = Math.sin(t * 0.9 + i * 0.8) * 38;
        const span = w * (0.28 + (1 - i / 14) * 0.34);
        ctx.strokeStyle = `rgba(153, 246, 228, ${((0.2 - i * 0.011) * (1 + a.ambientBreath * 0.35)).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(moonX - span * 0.5 + shift, y);
        ctx.lineTo(moonX + span * 0.5 + shift, y);
        ctx.stroke();
      }

      // Drifting atmospheric fireflies / sea mist motes
      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += Math.sin(t * 0.8 + m.phase) * 8 * dt;
        if (m.x < -12) m.x = w + 12;
        ctx.fillStyle = `rgba(204, 251, 241, ${(0.28 + a.beatPulse * 0.3).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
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
            'linear-gradient(180deg, #031521 0%, #0a3c4a 45%, #115e59 66%, #03111a 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-8 sm:px-16 select-none">
        {line ? (
          <motion.div
            key={line.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.92 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1 }}
            className="max-w-3xl text-center"
          >
            <p className="font-serif-poetic font-light text-3xl sm:text-5xl text-teal-50/90 tracking-[0.04em]">
              {line.text}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-teal-100/70" />
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-teal-100/70">
            <span className="font-serif-poetic italic text-lg sm:text-xl tracking-[0.08em]">
              The Beautiful Loneliness of Exploration
            </span>
            <span className="font-mono-code text-[9px] tracking-[0.32em] uppercase text-emerald-200/60">
              Dreiton · C418
            </span>
          </div>
        )}
      </div>
    </>
  );
};
