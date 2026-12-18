import React from 'react';
import { motion } from 'framer-motion';
import type { AudioReactiveState, LyricLine } from '../../types/reverie';
import { LyricTranslation } from './LyricTranslation';

interface PerspectiveFlowProps {
  lyrics: LyricLine[];
  activeLineIndex: number;
  activeWordIndex: number;
  audio: AudioReactiveState;
  reducedMotion: boolean;
  onSeekToLine: (startTime: number) => void;
}

/**
 * TREATMENT — PERSPECTIVE FLOW
 * Continuous vertical 3D perspective flow with zero fade-in/fade-out resets between lines:
 * - The current lyric remains clearly centered and prominent with word-by-word illumination.
 * - Previous lyrics glide smoothly upward into receding 3D perspective depth.
 * - Upcoming lyrics rise continuously from below to take center stage.
 */
export const PerspectiveFlow: React.FC<PerspectiveFlowProps> = ({
  lyrics,
  activeLineIndex,
  activeWordIndex,
  audio,
  reducedMotion,
  onSeekToLine,
}) => {
  const safeIdx = Math.max(0, Math.min(lyrics.length - 1, activeLineIndex));

  // Wider 7-row continuous window so lines glide in from the bottom horizon and out the top smoothly
  const windowOffsets = [-3, -2, -1, 0, 1, 2, 3];

  return (
    <div
      className="relative w-full h-full flex items-center justify-center select-none px-4 sm:px-10"
      style={{
        perspective: '980px',
        perspectiveOrigin: '50% 50%',
      }}
    >
      <div
        className="relative w-full max-w-4xl h-[380px] sm:h-[440px] flex items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {windowOffsets.map((offset) => {
          const idx = safeIdx + offset;
          const line = lyrics[idx];
          if (!line) return null;

          const isActive = offset === 0;
          const absOff = Math.abs(offset);

          const targetY =
            offset === -3
              ? -210
              : offset === -2
              ? -152
              : offset === -1
              ? -86
              : offset === 0
              ? 0
              : offset === 1
              ? 88
              : offset === 2
              ? 156
              : 215;

          const targetZ =
            offset === 0
              ? 44 + audio.ambientBreath * 12
              : absOff === 1
              ? -78
              : absOff === 2
              ? -185
              : -260;

          const targetRotateX = reducedMotion
            ? 0
            : offset === -3
            ? 74
            : offset === -2
            ? 64
            : offset === -1
            ? 44
            : offset === 0
            ? 0
            : offset === 1
            ? -42
            : offset === 2
            ? -62
            : -74;

          const targetOpacity =
            offset === 0
              ? 1
              : absOff === 1
              ? 0.36
              : absOff === 2
              ? 0.12
              : 0;

          const targetScale =
            offset === 0 ? 1 : absOff === 1 ? 0.84 : absOff === 2 ? 0.7 : 0.6;

          return (
            <motion.button
              key={line.id}
              type="button"
              onClick={() => onSeekToLine(line.startTime)}
              initial={false}
              animate={{
                opacity: targetOpacity,
                y: targetY,
                z: targetZ,
                rotateX: targetRotateX,
                scale: targetScale,
              }}
              transition={{
                duration: reducedMotion ? 0.2 : 0.78,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute inset-x-0 mx-auto text-center cursor-pointer focus:outline-none"
              style={{
                transformStyle: 'preserve-3d',
                pointerEvents: absOff <= 1 ? 'auto' : 'none',
              }}
            >
              {isActive ? (
                <div className="flex flex-col items-center">
                  <p className="flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-3.5 gap-y-1.5 font-sans font-semibold text-3xl sm:text-5xl md:text-[3.4rem] tracking-[-0.02em] leading-[1.15]">
                    {line.words.map((w, wIdx) => {
                      const isCurrentWord = wIdx === activeWordIndex;
                      const isSungWord = activeWordIndex > wIdx;

                      return (
                        <span
                          key={`${line.id}-pf-w${wIdx}`}
                          className={`inline-block transition-colors duration-300 ${
                            isCurrentWord || isSungWord ? 'text-white' : 'text-white/38'
                          }`}
                          style={{
                            textShadow: isCurrentWord
                              ? '0 0 24px rgba(255,255,255,0.55), 0 4px 18px rgba(0,0,0,0.6)'
                              : '0 2px 14px rgba(0,0,0,0.55)',
                          }}
                        >
                          {w.text}
                        </span>
                      );
                    })}
                  </p>
                  <LyricTranslation
                    text={line.translation}
                    reducedMotion={reducedMotion}
                    className="mt-2.5 text-center px-4"
                  />
                </div>
              ) : (
                <p className="font-serif-poetic font-light text-2xl sm:text-4xl text-white/90 tracking-[0.01em] line-clamp-1 px-4">
                  {line.text}
                </p>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
