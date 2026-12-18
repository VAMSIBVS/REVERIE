import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { AudioReactiveState, LyricLine } from '../../types/reverie';
import { LyricTranslation } from './LyricTranslation';

interface MemoryHorizonProps {
  line: LyricLine | null;
  previousLine?: LyricLine | null;
  lineIndex: number;
  activeWordIndex: number;
  lineProgress: number;
  audio: AudioReactiveState;
  isPlaying: boolean;
  reducedMotion: boolean;
}

interface BokehLight {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: 'amber' | 'rose' | 'twilight';
  alpha: number;
  phase: number;
}

/**
 * BESPOKE TREATMENT — MEMORY HORIZON (Exclusive to Djo - End Of Beginning)
 * Evolves emotionally as the song progresses: shifting golden-hour sunlight into rose-amber dusk
 * and twilight indigo, drifting atmospheric clouds, distant receding skyline horizon silhouette,
 * golden streetlight bokeh, and tender editorial typography.
 */
export const MemoryHorizon: React.FC<MemoryHorizonProps> = ({
  line,
  previousLine,
  lineIndex,
  activeWordIndex,
  lineProgress,
  audio,
  isPlaying,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef(audio);
  const playRef = useRef(isPlaying);
  const progRef = useRef(0);
  audioRef.current = audio;
  playRef.current = isPlaying;
  if (lineIndex >= 0) {
    progRef.current = Math.min(1, Math.max(0, lineIndex / 28));
  }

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

    const count = reducedMotion ? 16 : 36;
    const hues: Array<'amber' | 'rose' | 'twilight'> = ['amber', 'amber', 'rose', 'twilight'];
    const orbs: BokehLight[] = Array.from({ length: count }, (_, idx) => {
      const isLarge = idx < count * 0.36;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: -(isLarge ? 6 + Math.random() * 10 : 12 + Math.random() * 18),
        vy: (Math.random() - 0.5) * 5,
        radius: isLarge ? 38 + Math.random() * 72 : 4 + Math.random() * 12,
        hue: hues[idx % hues.length],
        alpha: isLarge ? 0.06 + Math.random() * 0.08 : 0.14 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const clouds = Array.from({ length: 7 }, (_, i) => ({
      x: (i / 7) * w,
      y: h * (0.14 + (i % 4) * 0.11),
      rx: 170 + (i % 3) * 80,
      ry: 44 + (i % 2) * 22,
      vx: -(5 + (i % 3) * 4),
    }));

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
      const songProg = progRef.current; // 0 (golden hour) -> 1 (bittersweet twilight)
      const speed = reducedMotion ? 0.12 : playRef.current ? 1 + a.ambientBreath * 0.45 : 0.3;

      ctx.clearRect(0, 0, w, h);

      const horizonY = h * 0.72;
      const sunX = w * (0.52 - songProg * 0.08);
      const sunY = horizonY - (1 - songProg) * (h * 0.14);

      // Evolving setting sun glow (warm gold -> rose dusk -> deep twilight)
      const sunR = Math.min(w, h) * (0.34 + a.ambientBreath * 0.05);
      const sg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, sunR);
      sg.addColorStop(0, `rgba(255, 228, 184, ${(0.34 - songProg * 0.14).toFixed(3)})`);
      sg.addColorStop(0.42, `rgba(229, 146, 114, ${(0.22 - songProg * 0.06).toFixed(3)})`);
      sg.addColorStop(0.75, `rgba(148, 86, 138, ${(0.12 + songProg * 0.08).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fill();

      // Drifting atmospheric dusk clouds
      for (const c of clouds) {
        c.x += c.vx * dt * speed;
        if (c.x + c.rx < 0) c.x = w + c.rx;
        const cg = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, c.rx);
        cg.addColorStop(0, `rgba(244, 198, 172, ${(0.08 - songProg * 0.03).toFixed(3)})`);
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant receding Chicago horizon skyline silhouette
      ctx.fillStyle = 'rgba(10, 8, 16, 0.65)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, horizonY);
      const bCount = 24;
      const bw = w / bCount;
      for (let i = 0; i < bCount; i++) {
        const bh = 12 + ((i * 37) % 58) * (0.4 + Math.sin((i / bCount) * Math.PI) * 0.8);
        ctx.lineTo(i * bw, horizonY - bh);
        ctx.lineTo((i + 1) * bw, horizonY - bh);
      }
      ctx.lineTo(w, horizonY);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Passing streetlight bokeh orbs
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        o.x += o.vx * dt * speed;
        o.y += (o.vy + Math.sin(tSec * 0.55 + o.phase) * 5) * dt * speed;

        if (o.x < -o.radius * 1.6) {
          o.x = w + o.radius * 1.4;
          o.y = Math.random() * h;
        }
        if (o.y < -o.radius * 1.6) o.y = h + o.radius * 1.2;
        if (o.y > h + o.radius * 1.6) o.y = -o.radius * 1.2;

        const breath = 0.78 + 0.22 * Math.sin(tSec * 1.2 + o.phase);
        const alpha = o.alpha * breath * (1 + a.ambientBreath * 0.35);

        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.radius);
        if (o.hue === 'amber') {
          grad.addColorStop(0, `rgba(255, 218, 166, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(229, 154, 102, ${(alpha * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(229, 154, 102, 0)');
        } else if (o.hue === 'rose') {
          grad.addColorStop(0, `rgba(244, 174, 186, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(190, 106, 128, ${(alpha * 0.42).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(190, 106, 128, 0)');
        } else {
          grad.addColorStop(0, `rgba(176, 198, 240, ${(alpha * 0.85).toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(110, 134, 190, ${(alpha * 0.32).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(110, 134, 190, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  const songProg = lineIndex >= 0 ? Math.min(1, Math.max(0, lineIndex / 28)) : progRef.current;
  const skyGrad =
    songProg < 0.45
      ? 'linear-gradient(180deg, #13111c 0%, #2c1d28 42%, #4a2a26 70%, #0d090b 100%)'
      : 'linear-gradient(180deg, #0b0d1b 0%, #1d1832 45%, #341d2e 72%, #08070d 100%)';

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-[2000ms]"
        style={{ background: skyGrad }}
        aria-hidden="true"
      />
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0 w-screen h-screen"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {/* Fading Memory Echo of the Line You Just Left Behind */}
        <div className="min-h-[2rem] mb-4 flex items-center justify-center">
          {previousLine && (
            <motion.p
              key={`echo-${previousLine.id}`}
              initial={reducedMotion ? { opacity: 0.25 } : { opacity: 0.42, y: 10, filter: 'blur(0.5px)' }}
              animate={{ opacity: 0.24, y: 0, filter: 'blur(1.2px)' }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-editorial italic text-base sm:text-xl text-[#f3dfd2] text-center max-w-2xl line-clamp-1"
            >
              {previousLine.text}
            </motion.p>
          )}
        </div>

        {/* Delicate Rose-Gold Horizon Divider */}
        <div
          className="w-24 sm:w-32 h-[1px] mb-6"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(244, 198, 168, 0.55) 50%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        {/* Main Nostalgic Editorial Typography */}
        {line && (
          <motion.div
            key={line.id}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, filter: 'blur(7px)' }
            }
            animate={{
              opacity: 1,
              y: 0,
              scale: 1 + audio.ambientBreath * 0.014,
              filter: 'blur(0px)',
            }}
            transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-editorial italic text-4xl sm:text-5xl md:text-6xl lg:text-[4.15rem] leading-[1.16] tracking-[0.01em] flex flex-wrap items-center justify-center gap-x-[0.24em] gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <motion.span
                    key={`${line.id}-mh-${i}`}
                    animate={
                      reducedMotion
                        ? undefined
                        : {
                            y: isCurrent ? -2 : 0,
                          }
                    }
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block transition-colors duration-400"
                    style={{
                      color: isCurrent
                        ? '#fff7ec'
                        : isPast
                        ? 'rgba(246, 230, 218, 0.85)'
                        : 'rgba(222, 200, 208, 0.34)',
                      textShadow: isCurrent
                        ? '0 0 24px rgba(244, 184, 146, 0.72), 0 0 52px rgba(212, 128, 148, 0.36), 0 4px 18px rgba(0, 0, 0, 0.72)'
                        : isPast
                        ? '0 2px 16px rgba(0, 0, 0, 0.65), 0 0 12px rgba(235, 168, 124, 0.16)'
                        : '0 2px 12px rgba(0, 0, 0, 0.6)',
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
              className="mt-4 text-center mx-auto text-[#f3d9cc]/70"
            />
          </motion.div>
        )}

        {/* Warm Rose-Gold Progress Thread & Chapter Note */}
        <div className="mt-8 flex flex-col items-center gap-2.5">
          <div className="w-32 sm:w-44 h-[1px] bg-white/12 overflow-hidden rounded-full">
            <div
              className="h-full transition-[width] duration-150"
              style={{
                width: `${line ? Math.round(lineProgress * 100) : 0}%`,
                background:
                  'linear-gradient(90deg, rgba(212,128,148,0.8) 0%, rgba(244,188,146,0.95) 60%, #fff4e4 100%)',
                boxShadow: '0 0 10px rgba(244, 184, 146, 0.65)',
              }}
            />
          </div>
          <span className="font-mono-code text-[9px] tracking-[0.3em] uppercase text-[#e9c8bc]/45">
            A Chapter You Always Carry
          </span>
        </div>
      </div>
    </>
  );
};
