import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { AudioReactiveState, LyricLine } from '../../types/reverie';
import { LyricTranslation } from './LyricTranslation';

interface UnbrokenAshProps {
  line: LyricLine;
  lineIndex: number;
  activeWordIndex: number;
  lineProgress: number;
  audio: AudioReactiveState;
  isPlaying: boolean;
  reducedMotion: boolean;
}

interface EmberSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  isAsh: boolean;
  flickerPhase: number;
}

/**
 * BESPOKE TREATMENT — UNBROKEN ASH ("The cost of never giving up.")
 * Crafted exclusively for The Last Stand:
 * - Burning battlefield: live rising molten embers & drifting ash on dark slate-obsidian void
 * - The arrows: diagonal forged-steel arrow shafts slicing cleanly across the stage on line change
 * - Damaged armor: hairline molten-copper kintsugi fracture seams flanking the text
 * - Kneeling / bowed head: heavy, weighted downward settle (exhaustion, never surrender)
 *   where each word ignites from cold battle-ash into molten ivory-amber and cools to scarred steel.
 */
export const UnbrokenAsh: React.FC<UnbrokenAshProps> = ({
  line,
  lineIndex,
  activeWordIndex,
  lineProgress,
  audio,
  isPlaying,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef(audio);
  const playingRef = useRef(isPlaying);
  audioRef.current = audio;
  playingRef.current = isPlaying;

  // Live battlefield ember & ash particle canvas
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

    const sparkCount = reducedMotion ? 22 : 78;
    const spawn = (randomY: boolean): EmberSpark => {
      const isAsh = Math.random() < 0.34;
      const maxLife = 3.5 + Math.random() * 5.5;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : h + 12 + Math.random() * 60,
        vx: (Math.random() - 0.35) * (isAsh ? 16 : 24),
        vy: -(isAsh ? 14 + Math.random() * 22 : 28 + Math.random() * 56),
        size: isAsh ? 1.4 + Math.random() * 2.2 : 1.0 + Math.random() * 2.4,
        life: randomY ? Math.random() * maxLife : 0,
        maxLife,
        isAsh,
        flickerPhase: Math.random() * Math.PI * 2,
      };
    };

    const sparks: EmberSpark[] = Array.from({ length: sparkCount }, () => spawn(true));

    let rafId = 0;
    let last = performance.now();

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const tSec = now * 0.001;
      const a = audioRef.current;
      const speedMult = reducedMotion ? 0.15 : playingRef.current ? 1 + a.intensity * 0.75 + a.beatPulse * 0.65 : 0.35;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.life += dt * (playingRef.current ? 1 : 0.4);
        s.x += (s.vx + Math.sin(tSec * 1.4 + s.flickerPhase) * 14) * dt * speedMult;
        s.y += s.vy * dt * speedMult;

        if (s.life >= s.maxLife || s.y < -30 || s.x < -40 || s.x > w + 40) {
          sparks[i] = spawn(false);
          continue;
        }

        const lifeRatio = s.life / s.maxLife;
        const fade = Math.sin(lifeRatio * Math.PI);
        const flicker = 0.68 + 0.32 * Math.sin(tSec * 7.5 + s.flickerPhase);

        if (s.isAsh) {
          ctx.fillStyle = `rgba(175, 170, 165, ${(fade * 0.28).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(s.x, s.y, s.size * 1.35, s.size * 0.65, s.flickerPhase + tSec * 0.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const alpha = Math.min(0.95, fade * flicker * (0.72 + a.beatPulse * 0.3));
          // Outer molten ember halo
          const r = s.size * (2.6 + a.beatPulse * 1.1);
          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
          grad.addColorStop(0, `rgba(255, 226, 168, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.4, `rgba(234, 88, 12, ${(alpha * 0.65).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(153, 27, 27, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  // Deterministic diagonal arrow angles mirroring the arrows piercing the warrior's armor
  const arrowAngleA = lineIndex % 2 === 0 ? -36 : -44;
  const arrowAngleB = lineIndex % 2 === 0 ? 38 : 31;
  const emberGlowOpacity = 0.22 + audio.ambientBreath * 0.16 + audio.beatPulse * 0.22;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none overflow-hidden">
      {/* Live Rising Battlefield Embers & Ash */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />

      {/* Smoldering Horizon Fire Glow (Burning Battlefield) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-500"
        style={{
          opacity: emberGlowOpacity,
          background:
            'radial-gradient(ellipse 75% 42% at 50% 96%, rgba(234, 88, 12, 0.42) 0%, rgba(153, 27, 27, 0.18) 42%, transparent 74%)',
        }}
        aria-hidden="true"
      />

      {/* Subtle Diagonal Forged-Steel Arrow Shafts (The Arrows — Battles Endured) */}
      {!reducedMotion && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <motion.div
            key={`${line.id}-arrow-a`}
            initial={{ opacity: 0, x: -120, y: -90 }}
            animate={{ opacity: [0, 0.42, 0.14], x: 0, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-[10%] sm:left-[18%] top-[18%] w-48 sm:w-72 h-[1.5px] origin-left"
            style={{
              transform: `rotate(${arrowAngleA}deg)`,
              background:
                'linear-gradient(90deg, transparent 0%, rgba(245, 158, 11, 0.75) 55%, rgba(255, 244, 224, 0.9) 92%, transparent 100%)',
              boxShadow: '0 0 12px rgba(234, 88, 12, 0.45)',
            }}
          />
          <motion.div
            key={`${line.id}-arrow-b`}
            initial={{ opacity: 0, x: 120, y: -80 }}
            animate={{ opacity: [0, 0.36, 0.11], x: 0, y: 0 }}
            transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-[10%] sm:right-[18%] top-[22%] w-44 sm:w-64 h-[1.5px] origin-right"
            style={{
              transform: `rotate(${arrowAngleB}deg)`,
              background:
                'linear-gradient(270deg, transparent 0%, rgba(234, 88, 12, 0.7) 55%, rgba(255, 236, 208, 0.85) 92%, transparent 100%)',
              boxShadow: '0 0 12px rgba(185, 28, 28, 0.4)',
            }}
          />
        </div>
      )}

      {/* Damaged Armor Molten Kintsugi Seam Above */}
      <motion.svg
        key={`${line.id}-seam-top`}
        viewBox="0 0 360 16"
        className="relative z-10 w-44 sm:w-64 h-4 mb-5 opacity-70"
        initial={reducedMotion ? false : { opacity: 0, scaleX: 0.7 }}
        animate={{ opacity: 0.72 + audio.beatPulse * 0.25, scaleX: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="unbroken-kintsugi" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(234,88,12,0)" />
            <stop offset="32%" stopColor="rgba(245,158,11,0.55)" />
            <stop offset="50%" stopColor="rgba(255,241,214,0.95)" />
            <stop offset="68%" stopColor="rgba(234,88,12,0.55)" />
            <stop offset="100%" stopColor="rgba(153,27,27,0)" />
          </linearGradient>
        </defs>
        <path
          d="M 8 9 L 92 9 L 118 4 L 144 11 L 180 7 L 216 12 L 242 5 L 270 9 L 352 9"
          fill="none"
          stroke="url(#unbroken-kintsugi)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </motion.svg>

      {/* Main Weighted Typography — Exhaustion, Never Surrender */}
      <motion.div
        key={line.id}
        initial={
          reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -12, scale: 0.985, filter: 'blur(7px)' }
        }
        animate={{
          opacity: 1,
          y: 0,
          scale: 1 + audio.ambientBreath * 0.015,
          filter: 'blur(0px)',
        }}
        transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-4xl text-center"
      >
        <p className="font-editorial text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] leading-[1.14] tracking-[0.02em] flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-2">
          {line.words.map((w, i) => {
            const isCurrent = i === activeWordIndex;
            const isPast = activeWordIndex > i;
            return (
              <motion.span
                key={`${line.id}-ua-${i}`}
                animate={
                  reducedMotion
                    ? undefined
                    : {
                        y: isCurrent ? -2 : 0,
                        scale: isCurrent ? 1.04 : 1,
                      }
                }
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="relative inline-block transition-colors duration-300"
                style={{
                  color: isCurrent
                    ? '#fff7eb'
                    : isPast
                    ? 'rgba(240, 224, 204, 0.86)'
                    : 'rgba(182, 172, 162, 0.34)',
                  textShadow: isCurrent
                    ? '0 0 22px rgba(245, 158, 11, 0.78), 0 0 48px rgba(234, 88, 12, 0.42), 0 4px 20px rgba(0, 0, 0, 0.85)'
                    : isPast
                    ? '0 2px 18px rgba(0, 0, 0, 0.8), 0 0 14px rgba(234, 88, 12, 0.14)'
                    : '0 2px 14px rgba(0, 0, 0, 0.75)',
                }}
              >
                {w.text}
              </motion.span>
            );
          })}
        </p>

        <LyricTranslation
          text={line.translation}
          reducedMotion={reducedMotion}
          className="mt-4 text-center mx-auto text-[#f0d8bc]/70"
        />
      </motion.div>

      {/* Forged Ember Progress Blade + Solemn Motto */}
      <div className="relative z-10 mt-8 flex flex-col items-center gap-2.5">
        <div className="w-36 sm:w-48 h-[1.5px] bg-white/10 overflow-hidden rounded-full">
          <div
            className="h-full transition-[width] duration-150"
            style={{
              width: `${Math.round(lineProgress * 100)}%`,
              background:
                'linear-gradient(90deg, rgba(185,28,28,0.85) 0%, rgba(245,158,11,0.95) 65%, #fff3d6 100%)',
              boxShadow: '0 0 10px rgba(245, 158, 11, 0.7)',
            }}
          />
        </div>
        <span className="font-mono-code text-[9px] tracking-[0.32em] uppercase text-[#e7bfa0]/45">
          The Cost of Never Giving Up
        </span>
      </div>
    </div>
  );
};
