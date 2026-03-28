import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { type AnimeProfile, type Message, type JutsuEffect, type JutsuType, getShinobiRank } from '../types/types';
import { CryptoService } from '../services/crypto';
import { Send, Ghost, Flame, ShieldCheck } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import JutsuHandler from './JutsuHandler';
import { MessageBubble } from './MessageBubble';

interface ChatRoomProps {
  profile: AnimeProfile;
  keyPair: CryptoKeyPair;
}

const ChatRoom: React.FC<ChatRoomProps> = ({ profile, keyPair }) => {
  const { messages, onlineUsers, sendMessage, addLocalMessage, joinChat } = useSocket();
  const [input, setInput] = useState('');
  const [selectedRecipientId, setSelectedRecipientId] = useState('');
  const [jutsuActive, setJutsuActive] = useState<JutsuEffect | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const rank = getShinobiRank(profile.xp_level);

  useEffect(() => {
    joinChat(profile);
  }, [profile]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const availableRecipients = onlineUsers.filter((user) => user.id !== profile.id);

  useEffect(() => {
    if (!selectedRecipientId && availableRecipients.length > 0) {
      setSelectedRecipientId(availableRecipients[0].id);
    }
  }, [availableRecipients, selectedRecipientId]);

  const handleSendMessage = async (e?: React.FormEvent, priority: 'normal' | 'high' = 'normal') => {
    if (e) e.preventDefault();
    if (!input.trim()) return;
    if (!selectedRecipientId) return;

    const recipient = availableRecipients.find((user) => user.id === selectedRecipientId);
    if (!recipient) return;

    const jutsuType: JutsuType = priority === 'high' ? 'fireball' : 'sealing_scroll';
    setJutsuActive({ type: jutsuType, status: 'pending' });

    const recipientPublicKey = await CryptoService.importPublicKey(recipient.public_key);
    const encrypted = await CryptoService.encryptForRecipient(input, recipientPublicKey);
    const selfEncrypted = await CryptoService.encryptForRecipient(input, keyPair.publicKey);

    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      sender_id: profile.id,
      sender_name: profile.stealth_mode ? 'ANONYMOUS_SHINOBI' : profile.name,
      recipient_id: recipient.id,
      encrypted_blob: encrypted.encrypted_blob,
      encrypted_key: encrypted.encrypted_key,
      iv: encrypted.iv,
      encryption_scheme: encrypted.encryption_scheme,
      timestamp: Date.now(),
      type: 'text',
      priority: priority,
      jutsu_type: jutsuType,
      is_self_destruct: priority === 'high' // High priority auto-destructs in this logic
    };

    setTimeout(() => {
      setJutsuActive({ type: 'messenger_bird', status: 'pending' });

      // Local encrypted echo lets the sender decrypt their own message with their private key.
      addLocalMessage({
        ...newMessage,
        id: `${newMessage.id}-local`,
        encrypted_blob: selfEncrypted.encrypted_blob,
        encrypted_key: selfEncrypted.encrypted_key,
        iv: selfEncrypted.iv,
        encryption_scheme: selfEncrypted.encryption_scheme,
      });

      sendMessage(newMessage);
      setInput('');
      
      setTimeout(() => {
        setJutsuActive(null);
      }, 2000);
    }, 1500);
  };

  return (
    <div className={`flex flex-col h-[75vh] cyber-panel overflow-hidden border-shinobi-cyan/50 shadow-glow-cyan transition-all duration-500 ${profile.stealth_mode ? 'grayscale-[0.5] contrast-[1.2] shadow-glow-purple border-shinobi-purple/50' : ''}`}>
      {/* Header */}
      <div className="p-4 border-b border-shinobi-cyan/30 flex justify-between items-center bg-black/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <motion.div 
            animate={{ 
              boxShadow: profile.stealth_mode ? ['0 0 5px #bc13fe', '0 0 15px #bc13fe', '0 0 5px #bc13fe'] : ['0 0 5px #00f3ff', '0 0 15px #00f3ff', '0 0 5px #00f3ff'],
              borderColor: profile.stealth_mode ? '#bc13fe' : '#00f3ff'
            }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-12 h-12 rounded-full border-2 flex items-center justify-center bg-black/50"
          >
            {profile.stealth_mode ? <Ghost className="text-shinobi-purple" size={24} /> : <ShieldCheck className="text-shinobi-cyan" size={24} />}
          </motion.div>
          <div>
            <div className="font-black italic uppercase text-lg tracking-tighter">
              {profile.stealth_mode ? 'CLOAK_ACTIVE' : profile.name}
            </div>
            <div className="text-[10px] font-cyber tracking-widest uppercase flex items-center gap-2">
              <span className={`px-1 font-bold ${profile.stealth_mode ? 'bg-shinobi-purple text-white' : 'bg-shinobi-cyan text-black'}`}>
                {rank}
              </span>
              <span className="opacity-50">LVL {profile.xp_level}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className={`text-[10px] font-cyber animate-pulse tracking-widest ${profile.stealth_mode ? 'text-shinobi-purple' : 'text-shinobi-cyan'}`}>
            {profile.stealth_mode ? 'STEALTH_PROTOCOL_v4' : 'SECURE_LINK::ACTIVE'}
          </div>
          <div className="text-[8px] font-mono text-white/30 uppercase">
            RSA-2048 / SHA-256
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 bg-black/40 scrollbar-hide"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              encryptedBlob={msg.encrypted_blob}
              encryptedKey={msg.encrypted_key}
              iv={msg.iv}
              encryptionScheme={msg.encryption_scheme}
              privateKey={keyPair.privateKey}
              sender={msg.sender_name}
              isMe={msg.sender_id === profile.id}
              character={msg.sender_id === profile.id ? profile.character_class : 'Shinobi'}
            />
          ))}
        </AnimatePresence>
        
        {/* Jutsu Animation Overlays */}
        <AnimatePresence mode="wait">
          {jutsuActive && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 pointer-events-none flex items-center justify-center z-50 bg-black/20 backdrop-blur-[2px]"
            >
              <JutsuHandler type={jutsuActive.type} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-black/80 border-t border-shinobi-cyan/30">
        <div className="mb-3 flex items-center gap-3">
          <label className="text-[10px] font-cyber uppercase tracking-widest opacity-60">Target</label>
          <select
            value={selectedRecipientId}
            onChange={(e) => setSelectedRecipientId(e.target.value)}
            className="bg-black/60 border border-shinobi-cyan/30 px-3 py-2 text-xs font-cyber uppercase tracking-widest outline-none"
          >
            {availableRecipients.length === 0 && (
              <option value="">No shinobi online</option>
            )}
            {availableRecipients.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.character_class})
              </option>
            ))}
          </select>
        </div>

        <form onSubmit={handleSendMessage} className="relative flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={profile.stealth_mode ? "Sending cloaked transmission..." : "Type encrypted scroll..."}
            disabled={availableRecipients.length === 0}
            className={`flex-1 bg-white/5 border p-4 pr-24 text-sm outline-none transition-all font-anime rounded-none placeholder:opacity-30 ${profile.stealth_mode ? 'border-shinobi-purple/30 focus:border-shinobi-purple' : 'border-shinobi-cyan/20 focus:border-shinobi-cyan'}`}
          />
          <div className="absolute right-2 flex items-center gap-2">
             <button
              type="button"
              onClick={() => handleSendMessage(undefined, 'high')}
              className="p-2 text-shinobi-red hover:bg-shinobi-red/10 transition-colors"
              title="Katon: Fireball Jutsu (High Priority)"
            >
              <Flame size={20} />
            </button>
            <button
              type="submit"
              className={`p-2 transition-colors ${profile.stealth_mode ? 'text-shinobi-purple hover:bg-shinobi-purple/10' : 'text-shinobi-cyan hover:bg-shinobi-cyan/10'}`}
            >
              <Send size={20} />
            </button>
          </div>
        </form>
        <div className="mt-2 flex justify-between text-[8px] font-cyber opacity-30 uppercase tracking-[0.2em]">
          <span>{profile.stealth_mode ? 'transmission_cloaked' : 'ready_to_seal'}</span>
          <span>buffer::0kb</span>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
