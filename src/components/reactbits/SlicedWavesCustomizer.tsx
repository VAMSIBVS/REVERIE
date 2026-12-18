import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import {
  DEFAULT_SLICED_WAVES_SETTINGS,
  SLICED_WAVES_PRESETS,
  type SlicedWavesPresetName,
  type SlicedWavesSettings,
} from './SlicedWaves';

interface SlicedWavesCustomizerProps {
  settings: SlicedWavesSettings;
  onChange: (next: SlicedWavesSettings) => void;
  onClose: () => void;
}

const PRESET_OPTIONS: SlicedWavesPresetName[] = ['Prism', 'Sunset', 'Cyber', 'Aurora', 'Monochrome'];

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}

const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <div className="flex flex-col gap-1.5 rounded-lg bg-[#141418] border border-white/[0.08] px-3 py-2">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-white/80 font-medium">{label}</span>
        <span className="font-mono-code text-white tabular-nums">{display}</span>
      </div>
      <div className="relative h-4 flex items-center">
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full bg-white/45 rounded-full" style={{ width: `${pct}%` }} />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
      </div>
    </div>
  );
};

interface ColorControlProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
}

const ColorControl: React.FC<ColorControlProps> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between rounded-lg bg-[#141418] border border-white/[0.08] px-3 py-2 text-[11px]">
    <span className="text-white/80 font-medium">{label}</span>
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff'}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="w-5 h-5 rounded border border-white/20 bg-transparent cursor-pointer"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-[74px] px-2 py-0.5 rounded bg-black/50 border border-white/10 font-mono-code text-[11px] text-white/90 focus:outline-none focus:border-white/35"
      />
    </div>
  </div>
);

interface ToggleControlProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

const ToggleControl: React.FC<ToggleControlProps> = ({ label, checked, onToggle }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onToggle}
    className="flex items-center justify-between rounded-lg bg-[#141418] border border-white/[0.08] px-3 py-2.5 text-[11px] hover:border-white/20 transition-colors cursor-pointer"
  >
    <span className="text-white/85 font-medium">{label}</span>
    <span
      className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
        checked ? 'bg-white justify-end' : 'bg-white/20 justify-start'
      }`}
    >
      <span
        className={`w-4 h-4 rounded-full transition-colors ${
          checked ? 'bg-black' : 'bg-white'
        }`}
      />
    </span>
  </button>
);

export const SlicedWavesCustomizer: React.FC<SlicedWavesCustomizerProps> = ({
  settings,
  onChange,
  onClose,
}) => {
  const update = <K extends keyof SlicedWavesSettings>(key: K, val: SlicedWavesSettings[K]) => {
    onChange({ ...settings, [key]: val });
  };

  const applyPreset = (preset: SlicedWavesPresetName) => {
    onChange({
      ...settings,
      ...SLICED_WAVES_PRESETS[preset],
      preset,
    });
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-20 right-4 sm:right-8 bottom-24 z-40 w-[min(94vw,420px)] flex flex-col rounded-2xl border border-white/15 bg-[#0b0b0f]/95 backdrop-blur-2xl shadow-[0_28px_90px_rgba(0,0,0,0.92)] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
        <div>
          <h2 className="text-xs font-semibold tracking-[0.04em] text-white">Customize</h2>
          <p className="font-mono-code text-[9px] uppercase tracking-[0.16em] text-white/40">
            Sliced Waves Background
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_SLICED_WAVES_SETTINGS })}
            title="Reset to Prism defaults"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-white/15 text-[10px] font-mono-code uppercase tracking-[0.12em] text-white/70 hover:text-white hover:border-white/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sliced Waves customizer"
            className="p-1.5 rounded-md text-white/50 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Controls matching exact screenshot layout */}
      <div className="flex-1 overflow-y-auto p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
        {/* Preset */}
        <label className="flex items-center justify-between rounded-lg bg-[#141418] border border-white/[0.08] px-3 py-2 text-[11px] sm:col-span-2">
          <span className="text-white/80 font-medium">Preset</span>
          <select
            value={settings.preset}
            onChange={(e) => applyPreset(e.target.value as SlicedWavesPresetName)}
            className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
          >
            {PRESET_OPTIONS.map((p) => (
              <option key={p} value={p} className="bg-[#141418] text-white">
                {p}
              </option>
            ))}
          </select>
        </label>

        {/* Colors 1, 2, 3 */}
        <div className="sm:col-span-2 grid grid-cols-1 gap-2">
          <ColorControl label="Color 1" value={settings.color1} onChange={(v) => update('color1', v)} />
          <ColorControl label="Color 2" value={settings.color2} onChange={(v) => update('color2', v)} />
          <ColorControl label="Color 3" value={settings.color3} onChange={(v) => update('color3', v)} />
        </div>

        <SliderControl
          label="Ribbons"
          value={settings.ribbons}
          min={1}
          max={6}
          step={1}
          display={String(settings.ribbons)}
          onChange={(v) => update('ribbons', v)}
        />
        <SliderControl
          label="Spacing"
          value={settings.spacing}
          min={4}
          max={120}
          step={1}
          display={`${settings.spacing}px`}
          onChange={(v) => update('spacing', v)}
        />
        <SliderControl
          label="Bar Width"
          value={settings.barWidth}
          min={0.05}
          max={1}
          step={0.05}
          display={String(Number(settings.barWidth.toFixed(2)))}
          onChange={(v) => update('barWidth', v)}
        />
        <SliderControl
          label="Ribbon Height"
          value={settings.ribbonHeight}
          min={0.05}
          max={0.8}
          step={0.01}
          display={String(Number(settings.ribbonHeight.toFixed(2)))}
          onChange={(v) => update('ribbonHeight', v)}
        />
        <SliderControl
          label="Spread"
          value={settings.spread}
          min={0}
          max={0.4}
          step={0.01}
          display={String(Number(settings.spread.toFixed(2)))}
          onChange={(v) => update('spread', v)}
        />
        <SliderControl
          label="Amplitude"
          value={settings.amplitude}
          min={0}
          max={0.4}
          step={0.01}
          display={String(Number(settings.amplitude.toFixed(2)))}
          onChange={(v) => update('amplitude', v)}
        />
        <SliderControl
          label="Frequency"
          value={settings.frequency}
          min={0.1}
          max={4}
          step={0.05}
          display={String(Number(settings.frequency.toFixed(2)))}
          onChange={(v) => update('frequency', v)}
        />
        <SliderControl
          label="Speed"
          value={settings.speed}
          min={-3}
          max={3}
          step={0.05}
          display={String(Number(settings.speed.toFixed(2)))}
          onChange={(v) => update('speed', v)}
        />
        <SliderControl
          label="Perspective"
          value={settings.perspective}
          min={0}
          max={1}
          step={0.01}
          display={String(Number(settings.perspective.toFixed(2)))}
          onChange={(v) => update('perspective', v)}
        />
        <SliderControl
          label="Curve"
          value={settings.curve}
          min={0}
          max={1}
          step={0.01}
          display={String(Number(settings.curve.toFixed(2)))}
          onChange={(v) => update('curve', v)}
        />
        <SliderControl
          label="Blur"
          value={settings.blur}
          min={0}
          max={2}
          step={0.05}
          display={String(Number(settings.blur.toFixed(2)))}
          onChange={(v) => update('blur', v)}
        />
        <SliderControl
          label="Glow"
          value={settings.glow}
          min={0}
          max={3}
          step={0.05}
          display={String(Number(settings.glow.toFixed(2)))}
          onChange={(v) => update('glow', v)}
        />
        <SliderControl
          label="Brightness"
          value={settings.brightness}
          min={0.2}
          max={3}
          step={0.05}
          display={String(Number(settings.brightness.toFixed(2)))}
          onChange={(v) => update('brightness', v)}
        />
        <SliderControl
          label="Position"
          value={settings.position}
          min={0}
          max={1}
          step={0.01}
          display={String(Number(settings.position.toFixed(2)))}
          onChange={(v) => update('position', v)}
        />
        <SliderControl
          label="Rotation"
          value={settings.rotation}
          min={-180}
          max={180}
          step={1}
          display={`${settings.rotation}°`}
          onChange={(v) => update('rotation', v)}
        />
        <SliderControl
          label="Slices"
          value={settings.slices}
          min={0}
          max={40}
          step={1}
          display={String(settings.slices)}
          onChange={(v) => update('slices', v)}
        />
        <SliderControl
          label="Grain"
          value={settings.grain}
          min={0}
          max={0.4}
          step={0.01}
          display={String(Number(settings.grain.toFixed(2)))}
          onChange={(v) => update('grain', v)}
        />
        <SliderControl
          label="Fade"
          value={settings.fade}
          min={0}
          max={1}
          step={0.02}
          display={String(Number(settings.fade.toFixed(2)))}
          onChange={(v) => update('fade', v)}
        />
        <SliderControl
          label="Opacity"
          value={settings.opacity}
          min={0}
          max={1}
          step={0.02}
          display={String(Number(settings.opacity.toFixed(2)))}
          onChange={(v) => update('opacity', v)}
        />

        {/* Toggles */}
        <ToggleControl
          label="Mouse Interaction"
          checked={settings.mouseInteraction}
          onToggle={() => update('mouseInteraction', !settings.mouseInteraction)}
        />
        <ToggleControl
          label="Intro"
          checked={settings.intro}
          onToggle={() => update('intro', !settings.intro)}
        />
        <div className="sm:col-span-2">
          <ToggleControl
            label="Light Mode"
            checked={settings.lightMode}
            onToggle={() => update('lightMode', !settings.lightMode)}
          />
        </div>
      </div>
    </motion.aside>
  );
};
