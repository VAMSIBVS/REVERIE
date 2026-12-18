import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MousePointer2, RotateCcw, X } from 'lucide-react';

interface CursorConfig {
  enabled: boolean;
  width: number;
  length: number;
  smoothness: number;
  glow: number;
  color: string;
}

const STORAGE_KEY = 'reverie_smooth_cursor_v1';

const DEFAULT_CONFIG: CursorConfig = {
  enabled: true,
  width: 4,
  length: 20,
  smoothness: 0.28,
  glow: 0.65,
  color: '#ffffff',
};

const COLOR_PRESETS = [
  { label: 'Pure White', value: '#ffffff' },
  { label: 'Ice Cyan', value: '#93c5fd' },
  { label: 'Silver Violet', value: '#c4b5fd' },
  { label: 'Warm Gold', value: '#fcd34d' },
  { label: 'Rose Silk', value: '#fda4af' },
];

function loadConfig(): CursorConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

interface SmoothCursorProps {
  reducedMotion?: boolean;
}

/**
 * SmoothCursor — Springy, silky tapered cursor trail across REVERIE
 * with a compact bottom-right customization tab for width, trail length,
 * spring smoothness, glow, color, and toggle.
 */
export const SmoothCursor: React.FC<SmoothCursorProps> = ({ reducedMotion = false }) => {
  const [config, setConfig] = useState<CursorConfig>(loadConfig);
  const [editorOpen, setEditorOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef<CursorConfig>(config);
  configRef.current = config;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config]);

  useEffect(() => {
    if (reducedMotion || !config.enabled) return;
    // Skip on coarse touch-only devices
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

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

    let pointerX = -200;
    let pointerY = -200;
    let active = false;
    let lastMoveAt = 0;

    // Trail nodes with spring interpolation
    const points: Array<{ x: number; y: number }> = [];

    const ensurePointCount = (count: number, x: number, y: number) => {
      while (points.length < count) {
        const tail = points[points.length - 1] ?? { x, y };
        points.push({ x: tail.x, y: tail.y });
      }
      if (points.length > count) {
        points.length = count;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      lastMoveAt = performance.now();
      if (!active) {
        active = true;
        points.length = 0;
        ensurePointCount(configRef.current.length, pointerX, pointerY);
      }
    };

    const onPointerLeave = () => {
      active = false;
      ctx.clearRect(0, 0, w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || !active) return;

      const cfg = configRef.current;
      ensurePointCount(cfg.length, pointerX, pointerY);

      // Spring-damped lead point + cascading trail follow
      const leadEase = Math.min(0.65, Math.max(0.12, cfg.smoothness * 1.45));
      const followEase = Math.min(0.6, Math.max(0.14, cfg.smoothness + 0.14));

      points[0].x += (pointerX - points[0].x) * leadEase;
      points[0].y += (pointerY - points[0].y) * leadEase;

      for (let i = 1; i < points.length; i++) {
        points[i].x += (points[i - 1].x - points[i].x) * followEase;
        points[i].y += (points[i - 1].y - points[i].y) * followEase;
      }

      ctx.clearRect(0, 0, w, h);

      // Gently fade trail out when cursor sits idle for > 900ms
      const idleMs = now - lastMoveAt;
      const idleFade = idleMs > 900 ? Math.max(0, 1 - (idleMs - 900) / 500) : 1;
      if (idleFade <= 0.01) return;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (cfg.glow > 0.02) {
        ctx.shadowColor = cfg.color;
        ctx.shadowBlur = 10 + cfg.glow * 18;
      }

      // Draw smoothly tapered ribbon segments from tail to head
      for (let i = points.length - 1; i >= 1; i--) {
        const p0 = points[i];
        const p1 = points[i - 1];
        const ratio = 1 - i / points.length; // 0 at tail -> 1 at head
        const segWidth = Math.max(0.5, cfg.width * ratio * ratio);
        const segAlpha = ratio * 0.85 * idleFade;

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = cfg.color;
        ctx.globalAlpha = segAlpha;
        ctx.lineWidth = segWidth;
        ctx.stroke();
      }

      // Crisp luminous head dot
      ctx.beginPath();
      ctx.arc(points[0].x, points[0].y, Math.max(2, cfg.width * 0.58), 0, Math.PI * 2);
      ctx.fillStyle = cfg.color;
      ctx.globalAlpha = 0.92 * idleFade;
      ctx.fill();

      ctx.restore();
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [config.enabled, reducedMotion]);

  return (
    <>
      {!reducedMotion && config.enabled && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-[90]"
          aria-hidden="true"
        />
      )}

      {/* Compact Bottom-Right Cursor Customization Tab */}
      <div className="fixed bottom-4 right-4 z-[95] flex flex-col items-end">
        <AnimatePresence>
          {editorOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mb-2.5 w-[264px] rounded-xl border border-white/15 bg-[#0b0c10]/95 backdrop-blur-2xl p-4 shadow-[0_24px_70px_rgba(0,0,0,0.88)]"
            >
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-white/10">
                <span className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/65">
                  Smooth Cursor
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfig(DEFAULT_CONFIG)}
                    title="Reset cursor defaults"
                    className="text-white/45 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="text-white/45 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Enable / Disable */}
              <div className="flex items-center justify-between mb-3.5">
                <span className="font-mono-code text-[10px] tracking-[0.14em] uppercase text-white/70">
                  Trail Active
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.enabled}
                  onClick={() => setConfig((c) => ({ ...c, enabled: !c.enabled }))}
                  className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${
                    config.enabled ? 'bg-white' : 'bg-white/20'
                  }`}
                >
                  <span
                    className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                      config.enabled ? 'translate-x-[18px] bg-black' : 'translate-x-[3px] bg-white'
                    }`}
                  />
                </button>
              </div>

              {/* Trail Width */}
              <div className="mb-3">
                <div className="flex justify-between text-[10px] font-mono-code uppercase text-white/55 mb-1">
                  <span>Line Width</span>
                  <span>{config.width}px</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={14}
                  step={0.5}
                  value={config.width}
                  onChange={(e) => setConfig((c) => ({ ...c, width: Number(e.target.value) }))}
                  className="reverie-slider w-full"
                />
              </div>

              {/* Trail Length */}
              <div className="mb-3">
                <div className="flex justify-between text-[10px] font-mono-code uppercase text-white/55 mb-1">
                  <span>Trail Length</span>
                  <span>{config.length}</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={40}
                  step={1}
                  value={config.length}
                  onChange={(e) => setConfig((c) => ({ ...c, length: Number(e.target.value) }))}
                  className="reverie-slider w-full"
                />
              </div>

              {/* Spring Smoothness */}
              <div className="mb-3">
                <div className="flex justify-between text-[10px] font-mono-code uppercase text-white/55 mb-1">
                  <span>Spring Speed</span>
                  <span>{Math.round(config.smoothness * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.12}
                  max={0.48}
                  step={0.02}
                  value={config.smoothness}
                  onChange={(e) => setConfig((c) => ({ ...c, smoothness: Number(e.target.value) }))}
                  className="reverie-slider w-full"
                />
              </div>

              {/* Glow */}
              <div className="mb-3.5">
                <div className="flex justify-between text-[10px] font-mono-code uppercase text-white/55 mb-1">
                  <span>Glow</span>
                  <span>{Math.round(config.glow * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={config.glow}
                  onChange={(e) => setConfig((c) => ({ ...c, glow: Number(e.target.value) }))}
                  className="reverie-slider w-full"
                />
              </div>

              {/* Color Swatches */}
              <div>
                <p className="text-[10px] font-mono-code uppercase text-white/55 mb-2">
                  Trail Color
                </p>
                <div className="flex items-center gap-2">
                  {COLOR_PRESETS.map((sw) => (
                    <button
                      key={sw.value}
                      type="button"
                      title={sw.label}
                      onClick={() => setConfig((c) => ({ ...c, color: sw.value }))}
                      className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                        config.color === sw.value
                          ? 'scale-110 border-white ring-2 ring-white/40'
                          : 'border-white/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: sw.value }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setEditorOpen((v) => !v)}
          title="Customize Smooth Cursor"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[10px] font-mono-code tracking-[0.14em] uppercase backdrop-blur-xl transition-colors cursor-pointer ${
            editorOpen
              ? 'bg-white text-black border-white font-medium'
              : 'border-white/18 bg-black/60 text-white/75 hover:text-white hover:border-white/45'
          }`}
        >
          <MousePointer2 className="w-3 h-3" />
          <span>Cursor</span>
        </button>
      </div>
    </>
  );
};
