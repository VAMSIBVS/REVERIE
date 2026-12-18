import React, { useEffect, useRef } from 'react';

interface RainGlassCanvasProps {
  /** 'luminous' focuses refraction around a central white radial light (Reference 2); 'monsoon' covers the viewport with wet window ambiance */
  mode?: 'luminous' | 'monsoon';
  /** Pauses animation loop when false */
  active?: boolean;
  /** Disables motion and draws a static realistic wet-glass frame */
  reducedMotion?: boolean;
  /** Audio-driven subtle light intensity 0..1 */
  lightIntensity?: number;
  className?: string;
}

interface GlassDrop {
  x: number;
  y: number;
  r: number;
  vy: number;
  driftX: number;
  stretch: number;
  stickTimer: number;
  trail: Array<{ x: number; y: number; r: number; alpha: number }>;
  isStaticBead: boolean;
}

/**
 * RainGlassCanvas — Realistic water droplets and wet streaks on dark glass.
 * Designed after Reference 2: restrained droplet count, dark refractive meniscus,
 * soft top-left specular highlight catching the radial light field, stick-slip vertical
 * gravity, thin wet trails, and occasional droplet merging. Zero generic glowing circles.
 */
export const RainGlassCanvas: React.FC<RainGlassCanvasProps> = ({
  mode = 'monsoon',
  active = true,
  reducedMotion = false,
  lightIntensity = 0.25,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intensityRef = useRef(lightIntensity);
  intensityRef.current = lightIntensity;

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
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const movingCount = mode === 'luminous' ? 34 : 26;
    const staticBeadCount = mode === 'luminous' ? 58 : 44;

    const createMovingDrop = (randomY = true): GlassDrop => {
      const r = mode === 'luminous' ? 2.2 + Math.random() * 4.2 : 2.0 + Math.random() * 3.8;
      // Full-screen rain across the entire viewport width
      const x = Math.random() * w;
      return {
        x,
        y: randomY ? Math.random() * h : -20 - Math.random() * 80,
        r,
        vy: 16 + r * 7.5 + Math.random() * 20,
        driftX: (Math.random() - 0.5) * 3.5,
        stretch: 1.2 + Math.random() * 0.35,
        stickTimer: Math.random() * 1.8,
        trail: [],
        isStaticBead: false,
      };
    };

    const drops: GlassDrop[] = [
      ...Array.from({ length: movingCount }, () => createMovingDrop(true)),
      ...Array.from({ length: staticBeadCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.0 + Math.random() * 2.1,
        vy: 0,
        driftX: 0,
        stretch: 1.08 + Math.random() * 0.16,
        stickTimer: 999,
        trail: [],
        isStaticBead: true,
      })),
    ];

    // Soft distant blurred window lights for Monsoon mode (very subtle, restrained)
    const bokehLights =
      mode === 'monsoon'
        ? [
            { x: 0.16, y: 0.24, r: 95, color: 'rgba(180, 206, 232, 0.055)' },
            { x: 0.82, y: 0.3, r: 120, color: 'rgba(195, 212, 230, 0.045)' },
            { x: 0.68, y: 0.72, r: 110, color: 'rgba(220, 214, 198, 0.04)' },
          ]
        : [];

    const drawDrop = (d: GlassDrop, cx: number, cy: number, maxLightDist: number, boost: number) => {
      // Distance to central light source determines how brightly the droplet's specular rim catches light
      const dx = d.x - cx;
      const dy = d.y - cy;
      const dist = Math.hypot(dx, dy);
      const lightFactor =
        mode === 'luminous'
          ? Math.max(0.32, 1 - dist / (maxLightDist * 1.45)) * (0.85 + boost * 0.4)
          : Math.max(0.28, 1 - dist / (maxLightDist * 1.55)) * (0.68 + boost * 0.25);

      // Draw thin wet streak behind moving droplet
      if (d.trail.length > 1) {
        for (let t = 0; t < d.trail.length; t++) {
          const pt = d.trail[t];
          ctx.beginPath();
          ctx.fillStyle = `rgba(215, 230, 245, ${pt.alpha * lightFactor * 0.22})`;
          ctx.ellipse(pt.x, pt.y, pt.r * 0.38, pt.r * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const rx = d.r;
      const ry = d.r * d.stretch;

      ctx.save();
      ctx.translate(d.x, d.y);

      // 1. Dark glass shadow beneath the droplet (creates 3D surface tension depth)
      ctx.beginPath();
      ctx.ellipse(0.6, 1.4, rx * 1.05, ry * 1.05, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 0, 0, ${0.42 * lightFactor + 0.16})`;
      ctx.fill();

      // 2. Refractive droplet body (subtle dark-to-silver internal refraction)
      const grad = ctx.createRadialGradient(-rx * 0.28, -ry * 0.3, rx * 0.1, 0, 0, ry * 1.1);
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.34 * lightFactor})`);
      grad.addColorStop(0.45, `rgba(170, 190, 212, ${0.11 * lightFactor})`);
      grad.addColorStop(0.82, `rgba(12, 16, 24, ${0.52 * lightFactor + 0.18})`);
      grad.addColorStop(1, `rgba(225, 238, 252, ${0.22 * lightFactor})`);

      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // 3. Crisp lower meniscus rim (internal reflection at bottom of water bead)
      ctx.beginPath();
      ctx.arc(0, ry * 0.18, rx * 0.76, 0.25 * Math.PI, 0.75 * Math.PI);
      ctx.strokeStyle = `rgba(235, 244, 255, ${0.38 * lightFactor})`;
      ctx.lineWidth = Math.max(0.6, rx * 0.16);
      ctx.stroke();

      // 4. Tiny sharp top-left specular catchlight
      ctx.beginPath();
      ctx.ellipse(-rx * 0.32, -ry * 0.34, Math.max(0.55, rx * 0.24), Math.max(0.45, ry * 0.18), -0.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.72 * lightFactor})`;
      ctx.fill();

      ctx.restore();
    };

    const renderFrame = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxLightDist = Math.min(w, h) * 0.58;
      const boost = intensityRef.current;

      // Subtle blurred street/window reflections for Monsoon
      for (const b of bokehLights) {
        const g = ctx.createRadialGradient(b.x * w, b.y * h, 4, b.x * w, b.y * h, b.r);
        g.addColorStop(0, b.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x * w, b.y * h, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update physics if active and not reducedMotion
      if (active && !reducedMotion && dt > 0) {
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i];
          if (d.isStaticBead) continue;

          if (d.stickTimer > 0) {
            d.stickTimer -= dt;
          } else {
            // Natural stick-slip gravity with tiny horizontal meander
            const speed = d.vy * (0.7 + boost * 0.35);
            d.y += speed * dt;
            d.x += (d.driftX + Math.sin(d.y * 0.025 + i) * 5.5) * dt;

            // Leave sparse wet trail beads
            if (Math.random() < 0.32) {
              d.trail.push({ x: d.x, y: d.y - d.r * 0.8, r: Math.max(0.9, d.r * 0.42), alpha: 0.8 });
              if (d.trail.length > 18) d.trail.shift();
            }

            // Occasional brief pause due to glass surface tension
            if (Math.random() < 0.008) {
              d.stickTimer = 0.35 + Math.random() * 1.1;
            }
          }

          // Fade trail gently
          for (let t = d.trail.length - 1; t >= 0; t--) {
            d.trail[t].alpha -= dt * 0.24;
            if (d.trail[t].alpha <= 0.02) d.trail.splice(t, 1);
          }

          // Merge with static beads or nearby smaller droplets when colliding
          for (let j = 0; j < drops.length; j++) {
            if (i === j) continue;
            const other = drops[j];
            const dist = Math.hypot(d.x - other.x, d.y - other.y);
            if (dist < d.r + other.r * 0.85) {
              if (other.isStaticBead) {
                d.r = Math.min(7.2, Math.hypot(d.r, other.r * 0.52));
                d.vy = Math.min(95, d.vy + 4.5);
                // Respawn static bead across full viewport
                other.x = Math.random() * w;
                other.y = Math.random() * h;
              }
            }
          }

          // Recycle droplet at top when it exits viewport
          if (d.y > h + 30) {
            Object.assign(d, createMovingDrop(false));
          }
        }
      }

      // Draw all droplets
      for (let i = 0; i < drops.length; i++) {
        drawDrop(drops[i], cx, cy, maxLightDist, boost);
      }
    };

    // Draw initial frame immediately
    renderFrame(0);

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
      renderFrame(dt);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, active, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 ${className}`}
      aria-hidden="true"
    />
  );
};
