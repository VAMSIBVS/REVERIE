import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface SplitTextProps {
  text: string;
  mode?: 'chars' | 'words';
  stagger?: number;
  duration?: number;
  fromY?: number;
  className?: string;
}

/**
 * React Bits — SplitText (customized for REVERIE with GSAP masked reveal)
 */
export const SplitText: React.FC<SplitTextProps> = ({
  text,
  mode = 'words',
  stagger = 0.045,
  duration = 0.85,
  fromY = 38,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const items = el.querySelectorAll('.rb-split-unit');
      gsap.fromTo(
        items,
        { y: fromY, opacity: 0, rotateX: -28 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration,
          stagger,
          ease: 'power4.out',
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, [text, mode, stagger, duration, fromY]);

  const words = text.split(' ');

  return (
    <div
      ref={containerRef}
      className={`flex flex-wrap justify-center gap-x-[0.28em] gap-y-1.5 ${className}`}
      style={{ perspective: '900px' }}
    >
      {words.map((word, wIdx) => (
        <span key={`${wIdx}-${word}`} className="inline-block overflow-hidden py-0.5">
          {mode === 'chars' ? (
            word.split('').map((ch, cIdx) => (
              <span key={cIdx} className="rb-split-unit inline-block will-change-transform">
                {ch}
              </span>
            ))
          ) : (
            <span className="rb-split-unit inline-block will-change-transform">{word}</span>
          )}
        </span>
      ))}
    </div>
  );
};

export default SplitText;
