import React from 'react';

interface TextTypeProps {
  text: string;
  /** 0..1 progress driven directly by real audio synchronization */
  progress: number;
  accentColor?: string;
  showCursor?: boolean;
  className?: string;
}

/**
 * React Bits — TextType (customized for REVERIE real-time audio-synced typing)
 * Reveals characters progressively locked to the actual lyric line progress.
 */
export const TextType: React.FC<TextTypeProps> = ({
  text,
  progress,
  accentColor = '#ffffff',
  showCursor = true,
  className = '',
}) => {
  // Reach full text by 84% of line duration so reader gets a crisp pause before next line
  const revealRatio = Math.min(1, Math.max(0.04, progress / 0.84));
  const charCount = Math.ceil(text.length * revealRatio);
  const visible = text.slice(0, charCount);
  const ghost = text.slice(charCount);

  return (
    <p className={`inline-block text-center ${className}`}>
      <span>{visible}</span>
      {showCursor && (
        <span
          className="inline-block w-[2px] h-[0.95em] align-middle ml-1 animate-pulse"
          style={{ backgroundColor: accentColor, boxShadow: `0 0 12px ${accentColor}` }}
          aria-hidden="true"
        />
      )}
      {ghost && <span className="opacity-0 select-none">{ghost}</span>}
    </p>
  );
};

export default TextType;
