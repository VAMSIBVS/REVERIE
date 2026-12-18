import React from 'react';
import { motion } from 'framer-motion';
import type { AudioReactiveState, LyricLine } from '../../types/reverie';
import { LyricTranslation } from './LyricTranslation';

interface FloatingTypeProps {
  line: LyricLine;
  activeWordIndex: number;
  audio: AudioReactiveState;
  reducedMotion: boolean;
}

/**
 * TREATMENT 04 — FLOATING TYPE
 * Words drift gently through dark space with restrained depth-of-field blur,
 * quiet vertical parallax offsets, and subtle audio-reactive breathing.
 */
export const FloatingType: React.FC<FloatingTypeProps> = ({
  line,
  activeWordIndex,
  audio,
  reducedMotion,
}) => {
  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center px-6 sm:px-12 select-none"
      style={{ perspective: '1000px' }}
    >
      <div className="max-w-4xl flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-3 sm:gap-y-4">
        {line.words.map((w, i) => {
          const isCurrent = i === activeWordIndex;
          const isPast = activeWordIndex > i;
          // Deterministic restrained depth offset per word
          const yOffset = ((i % 3) - 1) * 10;
          const zOffset = isCurrent ? 36 : isPast ? 0 : -24;

          return (
            <motion.span
              key={`${line.id}-ft-${i}`}
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: yOffset + 18, filter: 'blur(6px)' }
              }
              animate={
                reducedMotion
                  ? { opacity: isCurrent || isPast ? 1 : 0.45 }
                  : {
                      opacity: isCurrent ? 1 : isPast ? 0.78 : 0.32,
                      y: yOffset + (isCurrent ? -4 - audio.ambientBreath * 6 : 0),
                      z: zOffset,
                      filter: isCurrent ? 'blur(0px)' : isPast ? 'blur(0.4px)' : 'blur(1.8px)',
                    }
              }
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block font-serif-poetic font-light text-3xl sm:text-5xl md:text-6xl tracking-[0.02em] text-white"
              style={{
                textShadow: isCurrent
                  ? '0 0 28px rgba(255,255,255,0.42)'
                  : '0 2px 18px rgba(0,0,0,0.65)',
              }}
            >
              {w.text}
            </motion.span>
          );
        })}
      </div>
      <LyricTranslation
        text={line.translation}
        reducedMotion={reducedMotion}
        className="mt-6 text-center px-4"
      />
    </div>
  );
};
