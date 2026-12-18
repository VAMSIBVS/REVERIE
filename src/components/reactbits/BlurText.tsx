import React from 'react';
import { motion } from 'framer-motion';

interface BlurTextProps {
  text: string;
  activeWordIndex?: number;
  delay?: number;
  animateBy?: 'words' | 'letters';
  direction?: 'top' | 'bottom';
  accentColor?: string;
  className?: string;
}

/**
 * React Bits — BlurText (customized for REVERIE synchronized lyrics)
 * Words or letters emerge from a cinematic Gaussian blur into razor-sharp focus.
 */
export const BlurText: React.FC<BlurTextProps> = ({
  text,
  activeWordIndex = -1,
  delay = 65,
  animateBy = 'words',
  direction = 'top',
  accentColor = '#ffffff',
  className = '',
}) => {
  const elements = animateBy === 'words' ? text.split(' ') : text.split('');
  const yOffset = direction === 'top' ? -18 : 18;

  return (
    <p className={`flex flex-wrap justify-center gap-x-[0.28em] gap-y-1.5 ${className}`}>
      {elements.map((segment, index) => {
        const isCurrent = animateBy === 'words' && index === activeWordIndex;
        return (
          <motion.span
            key={`${text}-${index}`}
            initial={{ filter: 'blur(14px)', opacity: 0, y: yOffset }}
            animate={{
              filter: 'blur(0px)',
              opacity: isCurrent ? 1 : 0.9,
              y: 0,
              scale: isCurrent ? 1.05 : 1,
            }}
            transition={{
              duration: 0.65,
              delay: (index * delay) / 1000,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              textShadow: isCurrent ? `0 0 26px ${accentColor}99` : undefined,
            }}
            className="inline-block will-change-[transform,filter,opacity]"
          >
            {segment === ' ' ? '\u00A0' : segment}
          </motion.span>
        );
      })}
    </p>
  );
};

export default BlurText;
