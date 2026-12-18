import React from 'react';
import { motion } from 'framer-motion';
import type { AudioReactiveState, LyricLine } from '../../types/reverie';
import { LyricTranslation } from './LyricTranslation';

interface MinimalSilenceProps {
  line: LyricLine;
  audio: AudioReactiveState;
  reducedMotion: boolean;
}

/**
 * TREATMENT 07 — MINIMAL SILENCE
 * Almost-black void, crisp restrained white typography, and whisper-quiet breathing.
 * Proof that sometimes a single quiet line in darkness is enough.
 */
export const MinimalSilence: React.FC<MinimalSilenceProps> = ({
  line,
  audio,
  reducedMotion,
}) => {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-8 sm:px-16 select-none">
      <motion.p
        key={line.id}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
        animate={{
          opacity: 0.94,
          y: 0,
          scale: reducedMotion ? 1 : 1 + audio.ambientBreath * 0.015,
        }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-3xl text-center font-serif-poetic font-light text-3xl sm:text-4xl md:text-5xl text-white/95 tracking-[0.03em] leading-snug"
      >
        {line.text}
      </motion.p>
      <LyricTranslation
        text={line.translation}
        reducedMotion={reducedMotion}
        className="mt-5 text-center"
      />
    </div>
  );
};
