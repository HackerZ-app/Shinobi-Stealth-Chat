import React, { useState, useEffect } from 'react'; // Added useEffect here
import { motion, AnimatePresence } from 'framer-motion';
import { CryptoService } from './services/crypto';
import type { AnimeProfile, CharacterClass } from './types/types';
import { Shield, Zap, ScrollText, Ghost, ShieldAlert } from 'lucide-react';
import { SocketProvider } from './context/SocketContext';

// Components
import CharacterSelection from './components/CharacterSelection';
import ChatRoom from './components/ChatRoom';
import Dojo from './components/Dojo';

type View = 'chat' | 'dojo';

const AppContent: React.FC = () => {
  const [profile, setProfile] = useState<AnimeProfile | null>(null);
  const [keyPair, setKeyPair] = useState<CryptoKeyPair | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('chat');
  const [missionToast, setMissionToast] = useState<string | null>(null);

  useEffect(() => {
    const initIdentity = async () => {
      try {
        const savedKeyPair = await CryptoService.loadIdentity();
        if (savedKeyPair) {
          setKeyPair(savedKeyPair);
          // In a real app, you'd fetch the profile from a server using the public key
          // For this demo, we'll check if a profile was saved in localStorage
          const savedProfile = localStorage.getItem('shinobi_profile');
          if (savedProfile) {
            setProfile(JSON.parse(savedProfile));
          }
        }
      } catch (error) {
        console.error("Failed to load identity:", error);
      } finally {
        setLoading(false);
      }
    };
    initIdentity();
  }, []);

  const handleSelectCharacter = async (name: string, charClass: CharacterClass) => {
    setLoading(true);
    try {
      const pair = await CryptoService.generateKeyPair();
      const pubKeyBase64 = await CryptoService.exportPublicKey(pair.publicKey);
      
      const newProfile: AnimeProfile = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        character_class: charClass,
        public_key: pubKeyBase64,
        xp_level: 1,
        stealth_mode: false,
      };

      setKeyPair(pair);
      setProfile(newProfile);
      localStorage.setItem('shinobi_profile', JSON.stringify(newProfile));
    } catch (error) {
      console.error("Failed to initialize identity:", error);
    } finally {
      setLoading(false);
    }
  };

  const onMissionComplete = (xp: number, message: string) => {
    void xp;
    setMissionToast(message);
    setTimeout(() => setMissionToast(null), 3000);
  };

  return (
    <div className="min-h-screen bg-shinobi-black text-white relative overflow-hidden">
      <div className="scanline"></div>

      {/* Navigation */}
      {profile && (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-black/60 backdrop-blur-lg border-b border-shinobi-cyan/20">
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            <div className="text-xl font-black italic tracking-tighter glow-text-cyan uppercase">
              SHINOBI <span className="text-shinobi-red">STEALTH</span>
            </div>
            <div className="flex items-center gap-6">
              <button 
                onClick={() => setCurrentView('chat')}
                className={`flex items-center gap-2 text-xs font-cyber uppercase tracking-widest transition-all ${
                  currentView === 'chat' ? 'text-shinobi-cyan glow-text-cyan' : 'text-white/40 hover:text-white'
                }`}
              >
                <Ghost size={16} />
                <span>Missions</span>
              </button>
              <button 
                onClick={() => setCurrentView('dojo')}
                className={`flex items-center gap-2 text-xs font-cyber uppercase tracking-widest transition-all ${
                  currentView === 'dojo' ? 'text-shinobi-purple glow-text-purple' : 'text-white/40 hover:text-white'
                }`}
              >
                <ScrollText size={16} />
                <span>Dojo</span>
              </button>
            </div>
          </div>
        </nav>
      )}

      <main className={`container mx-auto px-4 py-8 relative z-20 ${profile ? 'pt-24' : ''}`}>
        {!profile && (
          <header className="mb-12 text-center">
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-black italic tracking-tighter glow-text-cyan mb-2 uppercase"
            >
              SHINOBI <span className="text-shinobi-red">STEALTH</span> CHAT
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-shinobi-cyan font-cyber tracking-widest text-sm"
            >
              END-TO-END ENCRYPTED // GAMIFIED IDENTITY
            </motion.p>
          </header>
        )}

        <AnimatePresence mode="wait">
          {!profile ? (
            <motion.div
              key="selection"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <CharacterSelection onSelect={handleSelectCharacter} loading={loading} />
            </motion.div>
          ) : (
            <motion.div
              key={currentView}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="max-w-4xl mx-auto"
            >
              {currentView === 'chat' ? (
                <ChatRoom profile={profile} keyPair={keyPair!} />
              ) : (
                <Dojo 
                  profile={profile} 
                  setProfile={setProfile} 
                  setKeyPair={setKeyPair} 
                  onMissionComplete={onMissionComplete}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mission Notification Toast */}
      <AnimatePresence>
        {missionToast && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-shinobi-cyan text-black px-6 py-3 font-black uppercase italic tracking-widest flex items-center gap-3 shadow-glow-cyan"
          >
            <ShieldAlert size={20} />
            {missionToast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-4 left-4 flex gap-4 text-xs font-cyber opacity-50">
        <div className="flex items-center gap-1">
          <Shield size={12} className="text-shinobi-cyan" />
          <span>E2EE ACTIVE</span>
        </div>
        <div className="flex items-center gap-1">
          <Zap size={12} className="text-shinobi-yellow" />
          <span>SERVER STATUS: STABLE</span>
        </div>
        {profile?.stealth_mode && (
          <div className="flex items-center gap-1">
            <Ghost size={12} className="text-shinobi-purple" />
            <span className="text-shinobi-purple font-bold">STEALTH CLOAK ACTIVE</span>
          </div>
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <SocketProvider>
      <AppContent />
    </SocketProvider>
  );
};

export default App;
