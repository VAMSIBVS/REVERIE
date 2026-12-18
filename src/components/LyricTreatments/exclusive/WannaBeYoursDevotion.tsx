import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 21. I WANNA BE YOURS — A Love That Never Leaves (Arctic Monkeys)
 * Full-screen intimate late-night romantic interior: warm amber & muted burgundy streetlight bokeh
 * glowing through condensation haze, layered raindrops sliding down dark glass,
 * and vintage typewriter-paced glowing lettering preserved intact.
 */
export const WannaBeYoursDevotion: React.FC<ExclusiveTreatmentProps> = ({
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

    const bokehLights = [
      { nx: 0.78, ny: 0.24, r: 210, rgb: '245, 158, 11', a: 0.26 },
      { nx: 0.22, ny: 0.34, r: 170, rgb: '153, 27, 27', a: 0.22 },
      { nx: 0.65, ny: 0.74, r: 150, rgb: '217, 119, 6', a: 0.16 },
      { nx: 0.34, ny: 0.78, r: 190, rgb: '127, 29, 29', a: 0.18 },
    ];

    const drops = Array.from({ length: reducedMotion ? 12 : 44 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.4 + (i % 4) * 0.9,
      vy: 14 + Math.random() * 48,
      trail: 20 + Math.random() * 42,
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
      const spd = reducedMotion ? 0.1 : playRef.current ? 1 : 0.25;
      t += dt * spd;

      ctx.clearRect(0, 0, w, h);

      // Warm amber & burgundy streetlight bokeh through rainy glass
      for (const b of bokehLights) {
        const bx = b.nx * w + Math.sin(t * 0.25 + b.r) * 16;
        const by = b.ny * h + Math.cos(t * 0.2 + b.r) * 10;
        const g = ctx.createRadialGradient(bx, by, 6, bx, by, b.r);
        g.addColorStop(0, `rgba(${b.rgb}, ${(b.a + a.ambientBreath * 0.1).toFixed(3)})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sliding windowpane raindrops catching amber glow
      for (const d of drops) {
        d.y += d.vy * dt * spd;
        if (d.y - d.trail > h) {
          d.y = -12;
          d.x = Math.random() * w;
        }
        const g = ctx.createLinearGradient(d.x, d.y - d.trail, d.x, d.y);
        g.addColorStop(0, 'rgba(253, 230, 138, 0)');
        g.addColorStop(1, 'rgba(253, 230, 138, 0.38)');
        ctx.strokeStyle = g;
        ctx.lineWidth = d.r;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - d.trail);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 247, 237, 0.6)';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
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
            'radial-gradient(ellipse 80% 68% at 50% 48%, rgba(76, 17, 32, 0.38) 0%, rgba(18, 12, 14, 0.96) 62%, #070506 100%)',
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(6px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(6px)' }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center"
          >
            <p className="font-mono-code text-2xl sm:text-4xl md:text-[2.85rem] leading-[1.35] tracking-[0.04em] flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
              {line.words.map((w, i) => {
                const revealed = activeWordIndex < 0 ? true : i <= activeWordIndex;
                const isCurrent = i === activeWordIndex;
                return (
                  <motion.span
                    key={`${line.id}-wby-${i}`}
                    initial={reducedMotion ? false : { opacity: 0.14 }}
                    animate={{ opacity: revealed ? 1 : 0.22 }}
                    transition={{ duration: 0.25 }}
                    className="inline-block"
                    style={{
                      color: isCurrent ? '#fef3c7' : revealed ? '#f5ebe0' : 'rgba(214, 194, 180, 0.3)',
                      textShadow: isCurrent
                        ? '0 0 22px rgba(245, 158, 11, 0.78), 0 0 46px rgba(153, 27, 27, 0.5)'
                        : '0 2px 14px rgba(0, 0, 0, 0.85)',
                    }}
                  >
                    {w.text}
                    {isCurrent && (
                      <span className="inline-block w-[2px] h-[0.85em] bg-amber-300/90 ml-1 align-middle animate-pulse" />
                    )}
                  </motion.span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-5 text-center mx-auto text-amber-100/70" />
          </motion.div>
        )}
      </div>
    </>
  );
};
