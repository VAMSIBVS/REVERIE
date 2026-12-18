import React, { useId } from 'react';
import { motion } from 'framer-motion';
import type { AudioReactiveState, LyricLine } from '../../types/reverie';
import { RainGlassCanvas } from '../Atmosphere/RainGlassCanvas';
import { LyricTranslation } from './LyricTranslation';

interface LuminousRainProps {
  line: LyricLine | null;
  activeWordIndex: number;
  lineProgress: number;
  audio: AudioReactiveState;
  isPlaying: boolean;
  reducedMotion: boolean;
}

function cleanDisplayWord(raw: string): string {
  const stripped = raw.replace(/^["'“(]+|[,.;:!?)"'”]+$/g, '');
  return stripped || raw;
}

/**
 * TREATMENT — LUMINOUS RAIN (Reference 2)
 * Pure single-word illuminated popping in sync with exact syllable-timed vocal onsets,
 * surrounded by a centered white radial light field and continuous full-screen raindrops on dark glass.
 */
export const LuminousRain: React.FC<LuminousRainProps> = ({
  line,
  activeWordIndex,
  audio,
  isPlaying,
  reducedMotion,
}) => {
  const filterId = useId().replace(/:/g, '');
  const words = line?.words ?? [];

  const idx = line ? Math.max(0, Math.min(activeWordIndex, Math.max(0, words.length - 1))) : -1;
  const activeWord = line && idx >= 0 ? cleanDisplayWord(words[idx]?.text ?? line.text) : '';

  const radialScale = 1 + audio.ambientBreath * 0.16;
  const radialOpacity = line ? 0.24 + audio.intensity * 0.14 : 0.08;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center select-none">
      {/* SVG Organic Liquid Micro-Distortion Filter */}
      {!reducedMotion && (
        <svg className="absolute w-0 h-0" aria-hidden="true">
          <defs>
            <filter id={`luminous-liquid-${filterId}`} x="-15%" y="-20%" width="130%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.012 0.04"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="1.5"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Full-Viewport Unclipped White Radial Spotlight */}
      <div
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <div
          className="rounded-full transition-all duration-500 ease-out"
          style={{
            width: 'min(82vw, 680px)',
            height: 'min(82vw, 680px)',
            transform: `scale(${radialScale})`,
            background: `radial-gradient(circle, rgba(255,255,255,${radialOpacity}) 0%, rgba(215,228,245,${
              radialOpacity * 0.36
            }) 30%, rgba(120,136,162,${radialOpacity * 0.08}) 54%, transparent 72%)`,
          }}
        />
      </div>

      {/* Single Word Popping — Exact Sync to Vocal Syllable Onset */}
      <div className="relative z-10 w-full min-h-[7rem] flex items-center justify-center px-6">
        {line && activeWord && (
          <motion.span
            key={`${line.id}-w${idx}`}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, filter: 'blur(5px)' }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`font-sans font-medium uppercase text-white text-center text-4xl sm:text-6xl md:text-7xl leading-none tracking-[0.16em] ${
              !reducedMotion ? 'animate-luminous-flicker' : ''
            }`}
            style={{
              filter: reducedMotion ? undefined : `url(#luminous-liquid-${filterId})`,
              textShadow:
                '0 0 18px rgba(255,255,255,0.85), 0 0 42px rgba(235,244,255,0.45), 0 0 90px rgba(200,218,245,0.22)',
            }}
          >
            {activeWord}
          </motion.span>
        )}
      </div>

      {/* Subtle Full Line Underneath — Highlights Exact Same Single Active Word */}
      <div className="relative z-10 mt-6 min-h-[1.5rem] max-w-2xl px-6 text-center font-mono-code text-[11px] sm:text-xs tracking-[0.2em] uppercase">
        {line &&
          words.map((w, i) => (
            <span
              key={`${line.id}-ctx-${i}`}
              className={`inline-block mx-1 transition-opacity duration-200 ${
                i === idx ? 'text-white/90' : i < idx ? 'text-white/38' : 'text-white/22'
              }`}
            >
              {w.text}
            </span>
          ))}
      </div>

      {/* Subtle English Meaning Subtitle */}
      <LyricTranslation
        text={line?.translation}
        reducedMotion={reducedMotion}
        className="relative z-10 mt-2.5 text-center px-6"
      />

      {/* Continuous Full-Screen Raindrops on Dark Glass */}
      <RainGlassCanvas
        mode="luminous"
        active={isPlaying}
        reducedMotion={reducedMotion}
        lightIntensity={line ? 0.38 + audio.intensity * 0.5 : 0.25}
        className="z-20"
      />
    </div>
  );
};
