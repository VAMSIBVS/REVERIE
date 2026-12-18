import React from 'react';
import { motion } from 'framer-motion';

interface LyricTranslationProps {
  text?: string;
  reducedMotion?: boolean;
  className?: string;
  darkInk?: boolean;
}

/**
 * Subtle English meaning subtitle displayed directly beneath non-English lyrics
 * (e.g. Hindi or Japanese lines) so every listener understands the poetic meaning.
 */
export const LyricTranslation: React.FC<LyricTranslationProps> = ({
  text,
  reducedMotion = false,
  className = '',
  darkInk = false,
}) => {
  if (!text) return null;

  return (
    <motion.p
      key={text}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`font-serif-poetic italic text-xs sm:text-sm md:text-[0.95rem] leading-relaxed tracking-[0.02em] max-w-2xl ${
        darkInk ? 'text-[#3b332c]/75' : 'text-white/65'
      } ${className}`}
      style={
        darkInk
          ? undefined
          : { textShadow: '0 2px 14px rgba(0, 0, 0, 0.72)' }
      }
    >
      {text}
    </motion.p>
  );
};
