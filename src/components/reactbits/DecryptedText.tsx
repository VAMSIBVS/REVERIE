import React, { useEffect, useState } from 'react';

interface DecryptedTextProps {
  text: string;
  speed?: number;
  characters?: string;
  accentColor?: string;
  className?: string;
}

const DEFAULT_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\\*#_—';

/**
 * React Bits — DecryptedText (customized for REVERIE Glitch / Experimental lyrics)
 * Progressively decodes scrambled glyphs into crisp legible typography.
 */
export const DecryptedText: React.FC<DecryptedTextProps> = ({
  text,
  speed = 28,
  characters = DEFAULT_CHARS,
  accentColor = '#ffffff',
  className = '',
}) => {
  const [revealedCount, setRevealedCount] = useState(0);
  const [scrambleTick, setScrambleTick] = useState(0);

  useEffect(() => {
    setRevealedCount(0);
    const interval = window.setInterval(() => {
      setScrambleTick((t) => t + 1);
      setRevealedCount((c) => {
        if (c >= text.length) {
          window.clearInterval(interval);
          return text.length;
        }
        return c + Math.max(1, Math.ceil(text.length / 24));
      });
    }, speed);

    return () => window.clearInterval(interval);
  }, [text, speed]);

  const chars = text.split('');

  return (
    <p className={`inline-block text-center ${className}`}>
      {chars.map((ch, idx) => {
        if (ch === ' ') return <span key={idx}> </span>;
        const isRevealed = idx < revealedCount;
        const glyph = isRevealed
          ? ch
          : characters[(idx * 7 + scrambleTick * 3) % characters.length];
        return (
          <span
            key={idx}
            className="inline-block transition-opacity duration-150"
            style={{
              opacity: isRevealed ? 1 : 0.45,
              color: isRevealed ? undefined : accentColor,
              textShadow: isRevealed
                ? '1px 0 0 rgba(255,60,120,0.28), -1px 0 0 rgba(60,220,255,0.28)'
                : undefined,
            }}
          >
            {glyph}
          </span>
        );
      })}
    </p>
  );
};

export default DecryptedText;
