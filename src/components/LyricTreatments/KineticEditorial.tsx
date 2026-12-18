import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { AudioReactiveState, LyricLine } from '../../types/reverie';
import { LyricTranslation } from './LyricTranslation';

interface KineticEditorialProps {
  line: LyricLine;
  lineIndex: number;
  activeWordIndex: number;
  audio: AudioReactiveState;
  reducedMotion: boolean;
}

/**
 * TREATMENT 02 — KINETIC EDITORIAL (Inspired by Reference 1)
 * Oversized viewport-spanning typography, cropped display edges, dynamic asymmetric
 * placement, rotational momentum, and layered editorial contrast choreographed with GSAP.
 */
export const KineticEditorial: React.FC<KineticEditorialProps> = ({
  line,
  lineIndex,
  activeWordIndex,
  audio,
  reducedMotion,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const variant = lineIndex % 4;

  // Pick a hero word to blow up oversized in the background/foreground
  const heroWord =
    line.words.find((w) => w.emphasis)?.text ??
    line.words[Math.min(Math.max(0, activeWordIndex), Math.max(0, line.words.length - 1))]?.text ??
    line.text.split(' ')[0];

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    const ctx = gsap.context(() => {
      const wordEls = containerRef.current?.querySelectorAll('.ke-word');
      const bgEl = containerRef.current?.querySelector('.ke-giant-bg');

      if (bgEl) {
        gsap.fromTo(
          bgEl,
          { xPercent: variant % 2 === 0 ? -8 : 8, opacity: 0, scale: 1.08 },
          { xPercent: 0, opacity: 0.14, scale: 1, duration: 0.9, ease: 'power3.out' }
        );
      }

      if (wordEls && wordEls.length > 0) {
        gsap.fromTo(
          wordEls,
          {
            y: variant === 1 ? -46 : 56,
            x: variant === 2 ? -28 : 0,
            rotate: variant === 3 ? -4 : 0,
            opacity: 0,
            filter: 'blur(8px)',
          },
          {
            y: 0,
            x: 0,
            rotate: 0,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.58,
            stagger: 0.045,
            ease: 'power3.out',
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [line.id, variant, reducedMotion]);

  const alignmentClass =
    variant === 0
      ? 'items-start text-left pl-4 sm:pl-12'
      : variant === 1
      ? 'items-end text-right pr-4 sm:pr-12'
      : variant === 2
      ? 'items-center text-center'
      : 'items-start text-left pl-6 sm:pl-16';

  const tiltStyle =
    !reducedMotion && variant === 3
      ? { transform: `rotate(-2.2deg) scale(${1 + audio.intensity * 0.03})` }
      : { transform: `scale(${1 + audio.intensity * 0.025})` };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex flex-col justify-center overflow-hidden select-none px-4 sm:px-10"
    >
      {/* Oversized Viewport-Cropped Display Typography Layer */}
      <div
        className="ke-giant-bg pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        aria-hidden="true"
      >
        <span
          className="font-condensed uppercase text-white whitespace-nowrap leading-[0.82] tracking-[-0.02em]"
          style={{
            fontSize: 'clamp(9rem, 28vw, 24rem)',
            opacity: 0.12,
            transform: `translateX(${variant % 2 === 0 ? '-4%' : '4%'}) rotate(${
              variant === 1 ? -3 : variant === 2 ? 2 : 0
            }deg)`,
          }}
        >
          {heroWord}
        </span>
      </div>

      {/* Foreground Kinetic Editorial Composition */}
      <div
        className={`relative z-10 w-full max-w-5xl mx-auto flex flex-col ${alignmentClass} transition-transform duration-500`}
        style={tiltStyle}
      >
        <div className="flex flex-wrap gap-x-3 sm:gap-x-5 gap-y-1.5 sm:gap-y-2 max-w-4xl">
          {line.words.map((w, i) => {
            const isCurrent = i === activeWordIndex;
            const isPast = activeWordIndex > i;
            const isHero = w.emphasis || (line.words.length <= 4 && i === line.words.length - 1);

            return (
              <span
                key={`${line.id}-ke-${i}`}
                className={`ke-word inline-block leading-[0.95] transition-colors duration-200 ${
                  isHero
                    ? 'font-condensed uppercase text-5xl sm:text-7xl md:text-8xl tracking-[0.02em]'
                    : 'font-kinetic font-bold uppercase text-3xl sm:text-5xl md:text-6xl tracking-[-0.03em]'
                } ${
                  isCurrent
                    ? 'bg-white text-black px-2.5 py-0.5 -mx-1'
                    : isPast
                    ? 'text-white'
                    : 'text-white/55'
                }`}
              >
                {w.text}
              </span>
            );
          })}
        </div>

        {/* Subtle English Meaning Subtitle */}
        <LyricTranslation
          text={line.translation}
          reducedMotion={reducedMotion}
          className="mt-4"
        />

        {/* Minimal editorial rule */}
        <div className="mt-6 flex items-center gap-3 opacity-45">
          <span className="h-[1px] w-12 bg-white" />
          <span className="font-mono-code text-[10px] tracking-[0.26em] uppercase text-white">
            {String(lineIndex + 1).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
};
