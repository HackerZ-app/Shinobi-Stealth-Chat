import React from 'react';
import { motion } from 'framer-motion';
import type { JutsuType } from '../types/types';
import { Send, ScrollText, Flame, Wind } from 'lucide-react';

interface JutsuHandlerProps {
  type: JutsuType;
}

const JutsuHandler: React.FC<JutsuHandlerProps> = ({ type }) => {
  switch (type) {
    case 'fireball':
      return (
        <motion.div
          initial={{ scale: 0, opacity: 0, rotate: 0 }}
          animate={{ 
            scale: [0, 1.5, 2, 0], 
            opacity: [0, 1, 1, 0],
            rotate: [0, 90, 180, 360],
            filter: ['blur(0px)', 'blur(5px)', 'blur(10px)', 'blur(20px)']
          }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="flex flex-col items-center justify-center"
        >
          <div className="relative">
            <Flame size={120} className="text-orange-500 fill-orange-500 animate-pulse" />
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              className="absolute inset-0 bg-orange-600 rounded-full blur-2xl -z-10"
            />
          </div>
          <span className="text-shinobi-red font-black mt-4 text-2xl italic glow-text-red uppercase tracking-widest">
            Katon: Goukakyuu no Jutsu!
          </span>
        </motion.div>
      );

    case 'smoke':
    case 'substitution_jutsu':
      return (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ 
            scale: [1, 4], 
            opacity: [0.8, 0],
          }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative flex flex-col items-center"
        >
          <div className="w-64 h-64 bg-gray-400/50 rounded-full blur-3xl" />
          <motion.div 
             animate={{ y: [-20, -100], opacity: [1, 0] }}
             transition={{ duration: 1 }}
             className="absolute top-1/2"
          >
            <Wind size={40} className="text-white opacity-50" />
          </motion.div>
          <span className="text-white font-black mt-4 text-xl italic uppercase tracking-widest absolute top-1/2">
            Puff!
          </span>
        </motion.div>
      );

    case 'sealing_scroll':
      return (
        <motion.div 
          initial={{ scale: 0, opacity: 0, rotate: -10 }}
          animate={{ scale: [0, 1.2, 1], opacity: [0, 1, 0], rotate: 0 }}
          transition={{ duration: 1.5 }}
          className="flex flex-col items-center"
        >
          <ScrollText size={100} className="text-shinobi-yellow animate-pulse" />
          <span className="text-shinobi-yellow font-black mt-4 text-2xl glow-text-red uppercase italic">
            SEALING JUTSU: LEVEL 1
          </span>
        </motion.div>
      );

    case 'messenger_bird':
      return (
        <motion.div 
          initial={{ x: -300, y: 150, opacity: 0, scale: 0.5 }}
          animate={{ 
            x: [null, 0, 300], 
            y: [null, -50, -200], 
            opacity: [0, 1, 0],
            scale: [0.5, 1, 0.5]
          }}
          transition={{ duration: 2, ease: "easeInOut" }}
          className="flex flex-col items-center"
        >
          <Send size={80} className="text-shinobi-cyan -rotate-45" />
          <span className="text-shinobi-cyan font-black mt-4 text-xl italic glow-text-cyan uppercase">
            Bird Delivered
          </span>
        </motion.div>
      );

    default:
      return null;
  }
};

export default JutsuHandler;
