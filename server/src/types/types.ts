export type CharacterClass = 'Shinobi' | 'Samurai' | 'Onmyoji' | 'Ronin';

export type ShinobiRank = 'Genin' | 'Chunin' | 'Jonin' | 'Kage';

export interface AnimeProfile {
  id: string;
  name: string;
  character_class: CharacterClass;
  public_key: string; // Base64 encoded public key
  xp_level: number;
  avatar_url?: string;
  stealth_mode?: boolean;
}

export type JutsuType = 'messenger_bird' | 'sealing_scroll' | 'substitution_jutsu' | 'fireball' | 'smoke';

export interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  recipient_id: string;
  encrypted_blob: string; // Base64 encoded ciphertext
  timestamp: number;
  type: 'text' | 'image' | 'jutsu';
  jutsu_type?: JutsuType;
  priority: 'normal' | 'high';
  is_self_destruct?: boolean;
}

export interface JutsuEffect {
  type: JutsuType;
  status: 'pending' | 'completed';
}
