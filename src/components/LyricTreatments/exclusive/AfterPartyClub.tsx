import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { LyricTranslation } from '../LyricTranslation';
import type { ExclusiveTreatmentProps } from './types';

/**
 * 03. AFTER PARTY — The Night Never Ends
 * 2.5D immersive underground nightclub: 3 depth layers of volumetric spotlight cones,
 * drifting club haze, ceiling rig lens flares, and glossy dancefloor reflections.
 * Preserves existing neon signage typography & transitions.
 */
export const AfterPartyClub: React.FC<ExclusiveTreatmentProps> = ({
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

    // 3 depth layers of volumetric club lights (far, mid, near)
    const rigs = [
      { ox: 0.14, oy: -0.02, depth: 0.55, speed: 0.72, phase: 0.2, rgb: '239, 68, 68', width: 0.16 },
      { ox: 0.34, oy: -0.02, depth: 0.8, speed: 0.95, phase: 1.5, rgb: '59, 130, 246', width: 0.14 },
      { ox: 0.5, oy: -0.04, depth: 0.45, speed: 0.58, phase: 2.8, rgb: '168, 85, 247', width: 0.22 },
      { ox: 0.66, oy: -0.02, depth: 0.85, speed: 1.05, phase: 4.1, rgb: '236, 72, 153', width: 0.14 },
      { ox: 0.86, oy: -0.02, depth: 0.6, speed: 0.78, phase: 5.3, rgb: '37, 99, 235', width: 0.16 },
    ];

    const haze = Array.from({ length: 8 }, (_, i) => ({
      x: (i / 8) * w,
      y: h * (0.35 + (i % 4) * 0.14),
      rx: 180 + (i % 3) * 90,
      ry: 70 + (i % 2) * 35,
      vx: (i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 6),
      rgb: i % 3 === 0 ? '220, 38, 38' : i % 3 === 1 ? '59, 130, 246' : '147, 51, 234',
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
      if (!reducedMotion && playRef.current) t += dt * (1.1 + a.intensity * 0.85);
      else if (!reducedMotion) t += dt * 0.22;

      ctx.clearRect(0, 0, w, h);

      const floorY = h * 0.78;

      // 1. Atmospheric club haze clouds
      for (const hz of haze) {
        hz.x += hz.vx * dt;
        if (hz.x > w + hz.rx) hz.x = -hz.rx;
        if (hz.x < -hz.rx) hz.x = w + hz.rx;
        const hg = ctx.createRadialGradient(hz.x, hz.y, 8, hz.x, hz.y, hz.rx);
        hg.addColorStop(0, `rgba(${hz.rgb}, ${(0.08 + a.ambientBreath * 0.05).toFixed(3)})`);
        hg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.ellipse(hz.x, hz.y, hz.rx, hz.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. 2.5D Volumetric spotlight cones with gradient falloff + floor pools
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const r of rigs) {
        const ox = w * r.ox;
        const oy = h * r.oy;
        const sweep = Math.sin(t * r.speed + r.phase) * (0.48 + r.depth * 0.22);
        const reach = (floorY - oy) / Math.max(0.35, Math.cos(sweep));
        const tx = ox + Math.sin(sweep) * reach;
        const ty = floorY + (r.depth - 0.5) * 40;
        const halfSpread = w * r.width * (0.65 + r.depth * 0.45) * (1 + a.beatPulse * 0.14);

        const beamGrad = ctx.createLinearGradient(ox, oy, tx, ty);
        const peak = (0.14 + r.depth * 0.14 + a.beatPulse * 0.16) * (0.75 + a.bass * 0.35);
        beamGrad.addColorStop(0, `rgba(${r.rgb}, ${(peak * 1.4).toFixed(3)})`);
        beamGrad.addColorStop(0.55, `rgba(${r.rgb}, ${(peak * 0.55).toFixed(3)})`);
        beamGrad.addColorStop(1, `rgba(${r.rgb}, 0)`);

        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(ox - 6, oy);
        ctx.lineTo(ox + 6, oy);
        ctx.lineTo(tx + halfSpread, ty);
        ctx.lineTo(tx - halfSpread, ty);
        ctx.closePath();
        ctx.fill();

        // Rig fixture lens flare
        const flare = ctx.createRadialGradient(ox, oy + 12, 1, ox, oy + 12, 34 + a.beatPulse * 18);
        flare.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
        flare.addColorStop(0.4, `rgba(${r.rgb}, 0.42)`);
        flare.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(ox, oy + 12, 34 + a.beatPulse * 18, 0, Math.PI * 2);
        ctx.fill();

        // Glossy floor pool reflection
        const poolG = ctx.createRadialGradient(tx, ty, 4, tx, ty, halfSpread * 0.85);
        poolG.addColorStop(0, `rgba(${r.rgb}, ${(0.22 + a.beatPulse * 0.16).toFixed(3)})`);
        poolG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = poolG;
        ctx.beginPath();
        ctx.ellipse(tx, ty, halfSpread * 0.85, 24 * r.depth, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Perspective glossy dancefloor horizon line
      const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
      floorGrad.addColorStop(0, 'rgba(15, 10, 28, 0.45)');
      floorGrad.addColorStop(1, 'rgba(3, 2, 8, 0.88)');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, floorY, w, h - floorY);

      if (!reducedMotion && a.beatPulse > 0.72) {
        ctx.fillStyle = `rgba(255, 255, 255, ${((a.beatPulse - 0.72) * 0.16).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  const isRedAccent = lineIndex % 2 === 0;
  const neonColor = isRedAccent ? '#ff2a5f' : '#3b82f6';

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: 'radial-gradient(ellipse 85% 65% at 50% 28%, #1d082b 0%, #07030e 66%, #020105 100%)' }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 w-screen h-screen" aria-hidden="true" />

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
        {line && (
          <motion.div
            key={line.id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleX: 1.4, skewX: -10 }}
            animate={{ opacity: 1, scaleX: 1, skewX: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleX: 0.75, skewX: 8 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-5xl text-center"
          >
            <p className="font-condensed uppercase text-5xl sm:text-7xl md:text-8xl leading-[0.94] tracking-[0.06em] flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              {line.words.map((w, i) => {
                const isCurrent = i === activeWordIndex;
                const isPast = activeWordIndex > i;
                return (
                  <motion.span
                    key={`${line.id}-ap-${i}`}
                    animate={
                      reducedMotion
                        ? undefined
                        : {
                            x: isCurrent && audio.beatPulse > 0.6 ? (i % 2 === 0 ? -3 : 3) : 0,
                            scale: isCurrent ? 1.07 : 1,
                          }
                    }
                    transition={{ duration: 0.14 }}
                    className="inline-block"
                    style={{
                      color: isCurrent ? '#ffffff' : isPast ? '#f8fafc' : 'rgba(255,255,255,0.28)',
                      textShadow: isCurrent
                        ? `0 0 12px #fff, 0 0 28px ${neonColor}, 0 0 64px ${neonColor}`
                        : isPast
                        ? `0 0 12px ${neonColor}66`
                        : 'none',
                    }}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </p>
            <LyricTranslation text={line.translation} reducedMotion={reducedMotion} className="mt-4 text-center mx-auto text-blue-100/75" />
          </motion.div>
        )}
      </div>
    </>
  );
};
