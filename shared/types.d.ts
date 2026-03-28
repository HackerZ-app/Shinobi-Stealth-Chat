export type CharacterClass = 'Shinobi' | 'Samurai' | 'Onmyoji' | 'Ronin';
export interface AnimeProfile {
    id: string;
    name: string;
    character_class: CharacterClass;
    public_key: string;
    xp_level: number;
    avatar_url?: string;
}
export interface Message {
    id: string;
    sender_id: string;
    recipient_id: string;
    encrypted_blob: string;
    timestamp: number;
    type: 'text' | 'image' | 'jutsu';
    is_self_destruct?: boolean;
}
export interface JutsuEffect {
    type: 'messenger_bird' | 'sealing_scroll' | 'substitution_jutsu';
    status: 'pending' | 'completed';
}
//# sourceMappingURL=types.d.ts.map