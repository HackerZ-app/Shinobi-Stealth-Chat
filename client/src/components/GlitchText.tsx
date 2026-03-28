import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface GlitchTextProps {
  text: string;
  isUnsealing: boolean;
  onComplete?: () => void;
}

const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?/\\';

const GlitchText: React.FC<GlitchTextProps> = ({ text, isUnsealing, onComplete }) => {
  const [displayText, setDisplayText] = useState('');
  const [iterations, setIterations] = useState(0);

  useEffect(() => {
    if (!isUnsealing) {
      setDisplayText('****************');
      return;
    }

    let interval: number;
    const maxIterations = text.length;

    interval = window.setInterval(() => {
      setDisplayText((prev) => {
        return text
          .split('')
          .map((char, index) => {
            if (index < iterations) {
              return char;
            }
            return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
          })
          .join('');
      });

      setIterations((prev) => prev + 1 / 3);

      if (iterations >= maxIterations) {
        clearInterval(interval);
        setDisplayText(text);
        onComplete?.();
      }
    }, 30);

    return () => clearInterval(interval);
  }, [isUnsealing, text, iterations, onComplete]);

  return (
    <motion.span
      className="font-mono text-shinobi-cyan glow-text-cyan tracking-wider"
      animate={isUnsealing ? {
        color: ['#00f3ff', '#ffffff', '#00f3ff'],
        opacity: [1, 0.8, 1],
      } : {}}
      transition={{ duration: 0.2, repeat: Infinity }}
    >
      {displayText}
    </motion.span>
  );
};

export default GlitchText;
