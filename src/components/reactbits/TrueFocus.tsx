import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface TrueFocusProps {
  sentence: string;
  activeWordIndex: number;
  blurAmount?: number;
  borderColor?: string;
  glowColor?: string;
  className?: string;
}

/**
 * React Bits — TrueFocus (customized for REVERIE Word Emphasis / Spotlight)
 * Animated corner brackets glide onto the active word while surrounding words softly blur.
 */
export const TrueFocus: React.FC<TrueFocusProps> = ({
  sentence,
  activeWordIndex,
  blurAmount = 3.5,
  borderColor = '#ffffff',
  glowColor = 'rgba(255,255,255,0.45)',
  className = '',
}) => {
  const words = sentence.split(' ').filter(Boolean);
  const safeIndex = Math.max(0, Math.min(words.length - 1, activeWordIndex < 0 ? 0 : activeWordIndex));

  const containerRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [rect, setRect] = useState({ x: 0, y: 0, width: 0, height: 0 });

  useEffect(() => {
    const parent = containerRef.current;
    const activeEl = wordRefs.current[safeIndex];
    if (!parent || !activeEl) return;

    const pRect = parent.getBoundingClientRect();
    const aRect = activeEl.getBoundingClientRect();
    setRect({
      x: aRect.left - pRect.left,
      y: aRect.top - pRect.top,
      width: aRect.width,
      height: aRect.height,
    });
  }, [safeIndex, sentence]);

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-wrap items-center justify-center gap-x-[0.35em] gap-y-2 ${className}`}
    >
      {words.map((word, idx) => {
        const isActive = idx === safeIndex;
        return (
          <span
            key={`${sentence}-${idx}`}
            ref={(el) => {
              wordRefs.current[idx] = el;
            }}
            className="relative px-1.5 py-0.5 transition-all duration-300"
            style={{
              filter: isActive ? 'blur(0px)' : `blur(${blurAmount}px)`,
              opacity: isActive ? 1 : 0.42,
              transform: isActive ? 'scale(1.12)' : 'scale(0.96)',
            }}
          >
            {word}
          </span>
        );
      })}

      {/* Animated TrueFocus corner-bracket spotlight */}
      {rect.width > 0 && (
        <motion.div
          className="pointer-events-none absolute top-0 left-0"
          animate={{
            x: rect.x - 6,
            y: rect.y - 4,
            width: rect.width + 12,
            height: rect.height + 8,
          }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <span
            className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 rounded-tl-[2px]"
            style={{ borderColor, boxShadow: `0 0 10px ${glowColor}` }}
          />
          <span
            className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 rounded-tr-[2px]"
            style={{ borderColor, boxShadow: `0 0 10px ${glowColor}` }}
          />
          <span
            className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 rounded-bl-[2px]"
            style={{ borderColor, boxShadow: `0 0 10px ${glowColor}` }}
          />
          <span
            className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 rounded-br-[2px]"
            style={{ borderColor, boxShadow: `0 0 10px ${glowColor}` }}
          />
        </motion.div>
      )}
    </div>
  );
};

export default TrueFocus;
