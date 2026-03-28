import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimeProfile, getShinobiRank, getRankColor } from '../types/types';
import { CryptoService } from '../services/crypto';
import { Shield, Zap, RefreshCw, EyeOff, Eye, Trophy, Target } from 'lucide-react';

interface DojoProps {
  profile: AnimeProfile;
  setProfile: (profile: AnimeProfile) => void;
  setKeyPair: (keyPair: CryptoKeyPair) => void;
  onMissionComplete: (xp: number, message: string) => void;
}

const Dojo: React.FC<DojoProps> = ({ profile, setProfile, setKeyPair, onMissionComplete }) => {
  const rank = getShinobiRank(profile.xp_level);
  const rankColor = getRankColor(rank);

  const rotateKeys = async () => {
    const pair = await CryptoService.generateKeyPair();
    const pubKeyBase64 = await CryptoService.exportPublicKey(pair.publicKey);
    setKeyPair(pair);
    setProfile({ ...profile, public_key: pubKeyBase64, xp_level: profile.xp_level + 50 });
    onMissionComplete(50, 'Neural Key Rotation Complete! Security Integrity +50 XP');
  };

  const toggleStealth = () => {
    const isStealth = !profile.stealth_mode;
    setProfile({ ...profile, stealth_mode: isStealth, xp_level: profile.xp_level + 20 });
    onMissionComplete(20, `Stealth Mode ${isStealth ? 'Enabled' : 'Disabled'}! Cloaking XP +20`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Profile Overview */}
      <div className="cyber-panel p-6 border-shinobi-cyan/30">
        <h3 className="text-xl font-black italic mb-6 glow-text-cyan uppercase">Shinobi Stats</h3>
        
        <div className="flex items-center gap-6 mb-8">
          <div className="w-24 h-24 rounded-none border-2 border-shinobi-cyan flex items-center justify-center bg-shinobi-cyan/5 shadow-glow-cyan relative">
            <Trophy size={48} className={rankColor} />
            <div className="absolute -bottom-2 -right-2 bg-shinobi-cyan text-black text-[10px] font-bold px-2 py-0.5">
              LVL {profile.xp_level}
            </div>
          </div>
          <div>
            <div className="text-2xl font-black italic uppercase tracking-tighter">{profile.name}</div>
            <div className={`text-sm font-cyber uppercase tracking-[0.2em] ${rankColor} font-bold`}>
              Rank: {rank}
            </div>
            <div className="text-[10px] text-white/40 font-mono mt-1">
              CLASS: {profile.character_class}
            </div>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-2 mb-8">
          <div className="flex justify-between text-[10px] font-cyber uppercase tracking-widest text-shinobi-cyan">
            <span>Progress to Next Rank</span>
            <span>{profile.xp_level % 200} / 200 XP</span>
          </div>
          <div className="h-1 w-full bg-white/10 overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(profile.xp_level % 200) / 2}%` }}
              className="h-full bg-shinobi-cyan shadow-glow-cyan"
            />
          </div>
        </div>
      </div>

      {/* Security Missions */}
      <div className="cyber-panel p-6 border-shinobi-red/30">
        <h3 className="text-xl font-black italic mb-6 glow-text-red uppercase">Security Missions</h3>
        
        <div className="space-y-4">
          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(0, 243, 255, 0.1)' }}
            whileTap={{ scale: 0.98 }}
            onClick={rotateKeys}
            className="w-full p-4 border border-shinobi-cyan/30 flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <RefreshCw size={20} className="text-shinobi-cyan group-hover:rotate-180 transition-transform duration-500" />
              <div className="text-left">
                <div className="font-bold text-sm uppercase italic">Rotate Neural Keys</div>
                <div className="text-[10px] text-white/40 uppercase">Regenerate E2EE Keypair</div>
              </div>
            </div>
            <span className="text-shinobi-cyan font-cyber text-xs">+50 XP</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(188, 19, 254, 0.1)' }}
            whileTap={{ scale: 0.98 }}
            onClick={toggleStealth}
            className="w-full p-4 border border-shinobi-purple/30 flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              {profile.stealth_mode ? (
                <EyeOff size={20} className="text-shinobi-purple" />
              ) : (
                <Eye size={20} className="text-shinobi-purple" />
              )}
              <div className="text-left">
                <div className="font-bold text-sm uppercase italic">Stealth Protocol</div>
                <div className="text-[10px] text-white/40 uppercase">
                  {profile.stealth_mode ? 'Deactivate Cloaking' : 'Activate Stealth Mode'}
                </div>
              </div>
            </div>
            <span className="text-shinobi-purple font-cyber text-xs">+20 XP</span>
          </motion.button>
        </div>

        <div className="mt-8 p-4 bg-white/5 border-l-2 border-shinobi-red italic text-xs text-white/60">
          "A true shinobi is never seen until it is too late. Maintain your encryption integrity."
        </div>
      </div>
    </div>
  );
};

export default Dojo;
