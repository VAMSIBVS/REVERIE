import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CloudRain, Orbit, SlidersHorizontal } from 'lucide-react';
import type { Season, TimeOfDay } from '../../types/reverie';

interface AtmospherePopoverProps {
  timeOfDay: TimeOfDay;
  season: Season;
  timeOverride: TimeOfDay | 'auto';
  seasonOverride: Season | 'auto';
  cosmicDrift: boolean;
  reducedMotion: boolean;
  soundEffectsEnabled: boolean;
  onSetAtmosphere: (time: TimeOfDay | 'auto', season: Season | 'auto', cosmicDrift?: boolean) => void;
  onToggleReducedMotion: () => void;
  onToggleSoundEffects: () => void;
}

const TIMES: Array<{ id: TimeOfDay; label: string }> = [
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
  { id: 'midnight', label: 'Midnight' },
];

const SEASONS: Array<{ id: Season; label: string }> = [
  { id: 'winter', label: 'Winter' },
  { id: 'monsoon', label: 'Monsoon' },
  { id: 'summer', label: 'Summer' },
  { id: 'autumn', label: 'Autumn' },
];

/**
 * Compact, elegant Atmosphere popover anchored to a single header control.
 * Defaults to Automatic (local time & season) with direct overrides for Time, Season, and Reduced Motion.
 */
export const AtmospherePopover: React.FC<AtmospherePopoverProps> = ({
  timeOfDay,
  season,
  timeOverride,
  seasonOverride,
  cosmicDrift,
  reducedMotion,
  soundEffectsEnabled,
  onSetAtmosphere,
  onToggleReducedMotion,
  onToggleSoundEffects,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const isAuto = timeOverride === 'auto' && seasonOverride === 'auto' && !cosmicDrift;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium transition-colors cursor-pointer backdrop-blur-xl ${
          open
            ? 'bg-white text-black border-white'
            : 'border-white/15 bg-[#0a0c12]/70 text-white/85 hover:border-white/40 hover:text-white'
        }`}
      >
        {cosmicDrift ? (
          <Orbit className="w-3.5 h-3.5" />
        ) : season === 'monsoon' ? (
          <CloudRain className="w-3.5 h-3.5" />
        ) : (
          <SlidersHorizontal className="w-3 h-3" />
        )}
        <span>Atmosphere</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Atmosphere settings"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 mt-2.5 z-50 w-[290px] rounded-xl border border-white/15 bg-[#0b0c10]/95 backdrop-blur-2xl p-4 shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
          >
            {/* Automatic Toggle */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <p className="text-xs font-medium text-white">Automatic</p>
                <p className="text-[10px] font-mono-code tracking-[0.12em] uppercase text-white/45 mt-0.5">
                  {timeOfDay} · {season}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSetAtmosphere('auto', 'auto', false)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono-code tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                  isAuto
                    ? 'bg-white text-black border-white font-medium'
                    : 'border-white/20 text-white/70 hover:text-white hover:border-white/45'
                }`}
              >
                <span>{isAuto ? 'Active' : 'Reset'}</span>
              </button>
            </div>

            {/* Special Cosmic Drift Environment */}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => onSetAtmosphere(timeOverride, seasonOverride, !cosmicDrift)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  cosmicDrift
                    ? 'bg-white text-black border-white font-medium'
                    : 'border-white/15 bg-white/[0.04] text-white/85 hover:border-white/40 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-[11px] font-mono-code tracking-[0.12em] uppercase">
                  <Orbit className="w-3.5 h-3.5" />
                  <span>Cosmic Drift</span>
                </span>
                <span
                  className={`text-[9px] font-mono-code tracking-[0.14em] uppercase ${
                    cosmicDrift ? 'text-black/70' : 'text-white/45'
                  }`}
                >
                  {cosmicDrift ? 'ON' : 'NEBULA'}
                </span>
              </button>
            </div>

            {/* Time of Day */}
            <div className="mt-3.5">
              <p className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/45 mb-2">
                Time of Day
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {TIMES.map((t) => {
                  const selected = timeOverride === t.id;
                  const effective = timeOverride === 'auto' && timeOfDay === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSetAtmosphere(t.id, seasonOverride)}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono-code tracking-[0.1em] uppercase border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white text-black border-white font-medium'
                          : effective
                          ? 'border-white/35 bg-white/[0.08] text-white'
                          : 'border-white/12 text-white/65 hover:text-white hover:border-white/35'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Season */}
            <div className="mt-3.5">
              <p className="font-mono-code text-[10px] tracking-[0.2em] uppercase text-white/45 mb-2">
                Season
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {SEASONS.map((s) => {
                  const selected = seasonOverride === s.id;
                  const effective = seasonOverride === 'auto' && season === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSetAtmosphere(timeOverride, s.id)}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono-code tracking-[0.1em] uppercase border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white text-black border-white font-medium'
                          : effective
                          ? 'border-white/35 bg-white/[0.08] text-white'
                          : 'border-white/12 text-white/65 hover:text-white hover:border-white/35'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Click Sounds */}
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="font-mono-code text-[10px] tracking-[0.16em] uppercase text-white/65">
                Click Sounds
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={soundEffectsEnabled}
                onClick={onToggleSoundEffects}
                className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${
                  soundEffectsEnabled ? 'bg-white' : 'bg-white/20'
                }`}
              >
                <span
                  className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                    soundEffectsEnabled
                      ? 'translate-x-[18px] bg-black'
                      : 'translate-x-[3px] bg-white'
                  }`}
                />
              </button>
            </div>

            {/* Reduced Motion */}
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="font-mono-code text-[10px] tracking-[0.16em] uppercase text-white/65">
                Reduced Motion
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                onClick={onToggleReducedMotion}
                className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${
                  reducedMotion ? 'bg-white' : 'bg-white/20'
                }`}
              >
                <span
                  className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                    reducedMotion
                      ? 'translate-x-[18px] bg-black'
                      : 'translate-x-[3px] bg-white'
                  }`}
                />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
