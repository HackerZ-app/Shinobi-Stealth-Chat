export type CharacterClass = 'Shinobi' | 'Samurai' | 'Onmyoji' | 'Ronin';

export type EncryptionScheme = 'rsa_oaep' | 'hybrid_aes_gcm_rsa_oaep';

export interface AnimeProfile {
  id: string;
  name: string;
  character_class: CharacterClass;
  public_key: string; // Base64 encoded public key
  xp_level: number;
  avatar_url?: string;
}

export interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  encrypted_blob: string; // Base64 encoded ciphertext
  encrypted_key?: string; // Base64 encrypted AES key for hybrid mode
  iv?: string; // Base64 IV for AES-GCM
  encryption_scheme?: EncryptionScheme;
  timestamp: number;
  type: 'text' | 'image' | 'jutsu';
  is_self_destruct?: boolean;
}

export interface JutsuEffect {
  type: 'messenger_bird' | 'sealing_scroll' | 'substitution_jutsu';
  status: 'pending' | 'completed';
}
