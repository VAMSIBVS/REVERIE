import React, { useEffect, useRef } from 'react';
import { SEASON_PROFILES, TIME_PROFILES } from '../../engines/AtmosphereEngine';
import type { Season, TimeOfDay } from '../../types/reverie';
import { CosmicDriftCanvas } from './CosmicDriftCanvas';
import { RainGlassCanvas } from './RainGlassCanvas';

interface AtmosphereLayerProps {
  timeOfDay: TimeOfDay;
  season: Season;
  cosmicDrift?: boolean;
  reducedMotion: boolean;
  /** Subtle audio energy 0..1 when music is playing */
  audioIntensity?: number;
  /** When true (e.g. during Luminous Rain or Minimal Silence), dims environmental lights so pure darkness reigns */
  subdued?: boolean;
  /** Pauses canvas animations when inactive */
  active?: boolean;
}

interface SeasonalElement {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  phase: number;
  opacity: number;
}

/**
 * AtmosphereLayer — The single centralized environmental renderer driven by AtmosphereEngine.
 * Produces real, unmistakable visual changes for every Time of Day and Season
 * while keeping DOM count tiny and GPU load minimal.
 */
export const AtmosphereLayer: React.FC<AtmosphereLayerProps> = ({
  timeOfDay,
  season,
  cosmicDrift = false,
  reducedMotion,
  audioIntensity = 0.15,
  subdued = false,
  active = true,
}) => {
  const timeProfile = TIME_PROFILES[timeOfDay];
  const seasonProfile = SEASON_PROFILES[season];
  const weatherCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Lightweight canvas for Winter (sparse crystalline snow) & Autumn (occasional natural leaves)
  useEffect(() => {
    if (season !== 'winter' && season !== 'autumn') return;
    const canvas = weatherCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const count = season === 'winter' ? 26 : 9;
    const items: SeasonalElement[] = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: season === 'winter' ? (Math.random() - 0.5) * 14 : 12 + Math.random() * 18,
      vy: season === 'winter' ? 14 + Math.random() * 20 : 18 + Math.random() * 22,
      size: season === 'winter' ? 1.4 + Math.random() * 2.2 : 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 1.1,
      phase: Math.random() * Math.PI * 2,
      opacity: season === 'winter' ? 0.22 + Math.random() * 0.35 : 0.28 + Math.random() * 0.32,
    }));

    const drawFrame = (dt: number, nowSec: number) => {
      ctx.clearRect(0, 0, w, h);
      const visibilityScale = subdued ? 0.3 : 1;

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (active && !reducedMotion && dt > 0) {
          it.y += it.vy * dt;
          it.x += (it.vx + Math.sin(nowSec * 0.7 + it.phase) * (season === 'autumn' ? 18 : 9)) * dt;
          it.rot += it.vRot * dt;

          if (it.y > h + 24) {
            it.y = -24;
            it.x = Math.random() * w;
          }
          if (it.x > w + 24) it.x = -24;
          if (it.x < -24) it.x = w + 24;
        }

        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.rot);
        ctx.globalAlpha = it.opacity * visibilityScale;

        if (season === 'winter') {
          // Soft frost crystal flake
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, it.size * 1.6);
          g.addColorStop(0, 'rgba(232, 245, 255, 0.95)');
          g.addColorStop(1, 'rgba(180, 214, 245, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, it.size * 1.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Natural tapered autumn leaf silhouette
          ctx.fillStyle = i % 2 === 0 ? '#c86d3b' : '#9e542e';
          ctx.beginPath();
          ctx.moveTo(0, -it.size);
          ctx.quadraticCurveTo(it.size * 0.75, -it.size * 0.2, 0, it.size);
          ctx.quadraticCurveTo(-it.size * 0.75, -it.size * 0.2, 0, -it.size);
          ctx.fill();
        }

        ctx.restore();
      }
    };

    drawFrame(0, 0);

    if (!active || reducedMotion) {
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      drawFrame(dt, now * 0.001);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [season, active, reducedMotion, subdued]);

  const masterOpacity = subdued ? 0.22 : 1;
  const audioLift = 1 + audioIntensity * 0.16;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-1000"
      style={{ backgroundColor: subdued ? '#020203' : timeProfile.baseBg }}
      data-atmosphere-time={timeOfDay}
      data-atmosphere-season={cosmicDrift ? 'cosmic-drift' : season}
      aria-hidden="true"
    >
      {/* COSMIC DRIFT LIVING NEBULA ENVIRONMENT */}
      {cosmicDrift && !subdued && (
        <CosmicDriftCanvas
          audioIntensity={audioIntensity}
          active={active}
          reducedMotion={reducedMotion}
          dimForLyrics={false}
          className="z-0 opacity-90"
        />
      )}

      {/* Primary & Secondary Time-of-Day Directional Light Fields */}
      <div
        className={`absolute -inset-[6%] transition-all duration-1000 ${
          !reducedMotion && active ? 'animate-slow-drift' : ''
        }`}
        style={{
          backgroundImage: `${timeProfile.primaryLight}, ${timeProfile.secondaryLight}`,
          opacity: masterOpacity * Math.min(1.15, audioLift),
        }}
      />

      {/* Horizon & Sky Tonal Wash */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: timeProfile.horizonWash,
          opacity: masterOpacity,
        }}
      />

      {/* Seasonal Tonal Overlay */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: seasonProfile.overlayGradient,
          opacity: masterOpacity,
        }}
      />

      {/* Summer Sunlight Diagonal Shafts */}
      {season === 'summer' && (
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: subdued ? 0.12 : 0.42,
            background:
              'linear-gradient(125deg, rgba(255, 224, 158, 0.16) 0%, transparent 32%, rgba(255, 212, 134, 0.08) 54%, transparent 78%)',
          }}
        />
      )}

      {/* Winter Subtle Edge Frost */}
      {season === 'winter' && (
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: subdued ? 0.15 : seasonProfile.edgeFrostOpacity,
            boxShadow: 'inset 0 0 110px rgba(186, 218, 248, 0.22)',
          }}
        />
      )}

      {/* Monsoon Realistic Water-on-Glass Rain */}
      {season === 'monsoon' && (
        <RainGlassCanvas
          mode="monsoon"
          active={active}
          reducedMotion={reducedMotion}
          lightIntensity={0.22 + audioIntensity * 0.35}
          className={subdued ? 'opacity-40' : 'opacity-90'}
        />
      )}

      {/* Winter Snow & Autumn Leaves Lightweight Canvas */}
      {(season === 'winter' || season === 'autumn') && (
        <canvas ref={weatherCanvasRef} className="fixed inset-0 pointer-events-none" />
      )}

      {/* Editorial Depth Vignette */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: timeProfile.vignetteOpacity,
          background: 'radial-gradient(ellipse 72% 68% at 50% 48%, transparent 25%, rgba(0,0,0,0.82) 100%)',
        }}
      />
    </div>
  );
};
