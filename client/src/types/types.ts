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

export const getShinobiRank = (xp: number): ShinobiRank => {
  if (xp >= 1000) return 'Kage';
  if (xp >= 500) return 'Jonin';
  if (xp >= 200) return 'Chunin';
  return 'Genin';
};

export const getRankColor = (rank: ShinobiRank): string => {
  switch (rank) {
    case 'Genin': return 'text-shinobi-cyan';
    case 'Chunin': return 'text-shinobi-yellow';
    case 'Jonin': return 'text-shinobi-red';
    case 'Kage': return 'text-shinobi-purple';
    default: return 'text-white';
  }
}; 
