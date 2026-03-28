import { motion } from 'framer-motion'; 
import { useState } from 'react'; 
import { CryptoService } from '../services/crypto';
import GlitchText from './GlitchText';

interface MessageProps { 
  encryptedBlob: string;
  encryptedKey?: string;
  iv?: string;
  encryptionScheme?: 'rsa_oaep' | 'hybrid_aes_gcm_rsa_oaep';
  privateKey: CryptoKey;
  sender: string; 
  isMe: boolean; 
  character: string; // e.g., 'Naruto' 
} 
 
export const MessageBubble = ({ encryptedBlob, encryptedKey, iv, encryptionScheme, privateKey, sender, isMe, character }: MessageProps) => { 
  const [isUnsealed, setIsUnsealed] = useState(false); 
  const [decryptedText, setDecryptedText] = useState('');
  const [isDecrypted, setIsDecrypted] = useState(false);
 
  // Animation variants for the "Unsealing" effect 
  const sealVariants = { 
    sealed: { filter: "blur(8px)", opacity: 0.6, scale: 0.95 }, 
    unsealed: { filter: "blur(0px)", opacity: 1, scale: 1 } 
  }; 

  const handleUnseal = async () => {
    if (isDecrypted || isUnsealed) return;
    setIsUnsealed(true);
    try {
      const text = await CryptoService.decryptMessage(
        {
          encrypted_blob: encryptedBlob,
          encrypted_key: encryptedKey,
          iv,
          encryption_scheme: encryptionScheme ?? 'rsa_oaep',
        },
        privateKey
      );
      setDecryptedText(text);
    } catch (e) {
      setDecryptedText('ERROR: SEAL BROKEN');
      setIsDecrypted(true);
    }
  };
 
  return ( 
    <motion.div 
      initial={{ x: isMe ? 50 : -50, opacity: 0 }} 
      animate={{ x: 0, opacity: 1 }} 
      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-4`} 
    > 
      <span className="text-[10px] font-black text-orange-500 uppercase mb-1 tracking-widest italic glow-text-red"> 
        {character} ({sender.slice(0, 6)}...) 
      </span> 
 
      <motion.div 
        layout 
        onClick={handleUnseal} 
        variants={sealVariants} 
        animate={isUnsealed ? "unsealed" : "sealed"} 
        className={`relative cursor-pointer p-4 rounded-none max-w-xs border-2 
          ${isMe ? 'bg-zinc-950/80 border-orange-500 shadow-glow-red' : 'bg-zinc-950/80 border-purple-500 shadow-glow-purple'} 
          backdrop-blur-md`} 
      > 
        {!isUnsealed && ( 
          <div className="absolute inset-0 flex items-center justify-center z-10"> 
            <span className="bg-orange-500 text-black px-2 py-1 text-[10px] font-black rounded rotate-[-5deg] shadow-lg"> 
              SEALED SCROLL 
            </span> 
          </div> 
        )} 
        
        <div className="text-white font-mono break-words text-sm"> 
          {isUnsealed ? (
            <GlitchText 
              text={decryptedText || "****************"} 
              isUnsealing={!isDecrypted} 
              onComplete={() => setIsDecrypted(true)}
            />
          ) : (
            "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
          )} 
        </div> 
      </motion.div> 
    </motion.div> 
  ); 
};
