import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { CharacterClass } from '../types/types';
import { User, Shield, Zap, Ghost } from 'lucide-react';

interface CharacterSelectionProps {
  onSelect: (name: string, charClass: CharacterClass) => void;
  loading: boolean;
}

const CLASSES: { type: CharacterClass; icon: any; color: string; description: string }[] = [
  { 
    type: 'Shinobi', 
    icon: Ghost, 
    color: 'text-shinobi-cyan', 
    description: 'Masters of stealth and quick encryption.' 
  },
  { 
    type: 'Samurai', 
    icon: Shield, 
    color: 'text-shinobi-red', 
    description: 'Heavy protection and honorable messaging.' 
  },
  { 
    type: 'Onmyoji', 
    icon: Zap, 
    color: 'text-shinobi-purple', 
    description: 'Mystical arts for complex sealing scrolls.' 
  },
  { 
    type: 'Ronin', 
    icon: User, 
    color: 'text-shinobi-yellow', 
    description: 'Independent paths, unpredictable encryption.' 
  },
];

const CharacterSelection: React.FC<CharacterSelectionProps> = ({ onSelect, loading }) => {
  const [name, setName] = useState('');
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('Shinobi');

  return (
    <div className="max-w-2xl mx-auto cyber-panel p-8">
      <h2 className="text-2xl font-black mb-6 glow-text-cyan uppercase italic">Initialize Your Persona</h2>
      
      <div className="mb-8">
        <label className="block text-xs font-cyber text-shinobi-cyan mb-2 uppercase tracking-widest">Codename</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your shinobi name..."
          className="w-full bg-black/50 border-b-2 border-shinobi-cyan/30 focus:border-shinobi-cyan p-3 text-lg outline-none transition-all font-cyber"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {CLASSES.map((c) => (
          <motion.div
            key={c.type}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedClass(c.type)}
            className={`cursor-pointer p-4 border-2 transition-all ${
              selectedClass === c.type 
                ? `border-shinobi-cyan bg-shinobi-cyan/10 shadow-glow-cyan` 
                : 'border-white/10 bg-white/5 hover:border-white/30'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              <c.icon className={c.color} size={20} />
              <span className="font-black uppercase italic">{c.type}</span>
            </div>
            <p className="text-xs text-white/60">{c.description}</p>
          </motion.div>
        ))}
      </div>

      <button
        disabled={!name || loading}
        onClick={() => onSelect(name, selectedClass)}
        className={`w-full py-4 font-black uppercase italic tracking-widest transition-all ${
          !name || loading 
            ? 'bg-white/10 text-white/30 cursor-not-allowed' 
            : 'bg-shinobi-cyan text-black hover:bg-white shadow-glow-cyan'
        }`}
      >
        {loading ? 'Generating Neural Keypair...' : 'Commence Mission'}
      </button>
    </div>
  );
};

export default CharacterSelection;
