import React from 'react';
import { motion } from 'framer-motion';
import type { LyricLine, Song } from '../../types/reverie';
import { LyricTranslation } from './LyricTranslation';

interface HandwrittenMemoriesProps {
  line: LyricLine;
  song: Song;
  lineIndex: number;
  activeWordIndex: number;
  reducedMotion: boolean;
}

/**
 * TREATMENT — HANDWRITTEN MEMORIES
 * Seamlessly blended luminous ivory ink calligraphy floating organically in the scene.
 * Uses soft feathered radial ink glow and whisper-thin dissolving hairlines instead of
 * an opaque pasted paper rectangle so it feels naturally woven into the atmosphere.
 */
export const HandwrittenMemories: React.FC<HandwrittenMemoriesProps> = ({
  line,
  song,
  lineIndex,
  activeWordIndex,
  reducedMotion,
}) => {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center px-6 sm:px-14 select-none">
      {/* Ultra-soft feathered warm atmospheric ink halo (blends seamlessly into any dark scene) */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(86vw,740px)] h-56 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 50%, rgba(242, 224, 198, 0.10) 0%, rgba(215, 192, 162, 0.04) 45%, transparent 74%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-3xl flex flex-col items-center text-center">
        {/* Whisper-faint feathered horizontal notebook rule above */}
        <div
          className="w-40 sm:w-56 h-[1px] mb-6"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(246, 236, 220, 0.28) 50%, transparent 100%)',
          }}
          aria-hidden="true"
        />

        {/* Luminous Warm-Ivory Handwritten Calligraphy */}
        <p
          className="font-handwritten text-4xl sm:text-6xl md:text-[4rem] leading-[1.18] text-[#f7f0e4] flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5"
          style={{
            textShadow:
              '0 2px 26px rgba(247, 232, 206, 0.34), 0 4px 36px rgba(0, 0, 0, 0.72)',
          }}
        >
          {line.words.map((w, i) => {
            const revealed = activeWordIndex < 0 ? true : i <= activeWordIndex;
            const isCurrent = i === activeWordIndex;
            return (
              <motion.span
                key={`${line.id}-hw-${i}`}
                initial={reducedMotion ? false : { opacity: 0.22, y: 4 }}
                animate={{
                  opacity: revealed ? 1 : 0.3,
                  y: revealed ? 0 : 2,
                }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className={
                  isCurrent
                    ? 'text-white decoration-[#f7f0e4]/35 underline underline-offset-8 decoration-1'
                    : ''
                }
              >
                {w.text}
              </motion.span>
            );
          })}
        </p>

        {/* Subtle English Meaning Subtitle */}
        <LyricTranslation
          text={line.translation}
          reducedMotion={reducedMotion}
          className="mt-4 text-center text-[#f0e5d2]/70"
        />

        {/* Subtle dissolved archival note underneath */}
        <div className="mt-7 flex items-center gap-3 text-[11px] font-editorial italic tracking-[0.06em] text-[#e8dcc8]/50">
          <span className="w-8 h-[1px] bg-[#e8dcc8]/25" />
          <span>
            {song.artist} · {String(lineIndex + 1).padStart(2, '0')}
          </span>
          <span className="w-8 h-[1px] bg-[#e8dcc8]/25" />
        </div>
      </div>
    </div>
  );
};
