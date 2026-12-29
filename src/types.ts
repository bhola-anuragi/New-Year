export type NeonTheme = 'cyan' | 'gold' | 'magenta';

export type FireworkIntensity = 'calm' | 'festive' | 'finale';

export type WishCategory = 'friendship' | 'family' | 'love' | 'success';

export interface Wish {
  id: string;
  from: string;
  to: string;
  message: string;
  category: WishCategory;
  createdAt: number;
  likes: number;
  likedByMe?: boolean;
  isUserCreated?: boolean;
}

export interface MusicTrack {
  id: 'midnight-horizon' | 'neon-countdown' | 'golden-spark';
  title: string;
  mood: string;
  bpm: number;
  description: string;
}

export const THEME_PALETTES: Record<
  NeonTheme,
  {
    label: string;
    primary: string;
    secondary: string;
    sparks: string[];
  }
> = {
  cyan: {
    label: 'Electric Cyan',
    primary: '#00e5ff',
    secondary: '#ffd166',
    sparks: ['#00e5ff', '#7df9ff', '#ffd166', '#ffffff', '#38bdf8'],
  },
  gold: {
    label: 'Royal Gold',
    primary: '#ffd166',
    secondary: '#ff9f43',
    sparks: ['#ffd166', '#ffbe3b', '#ff9f43', '#fff3c4', '#ffffff'],
  },
  magenta: {
    label: 'Neon Magenta',
    primary: '#ff4fa3',
    secondary: '#00e5ff',
    sparks: ['#ff4fa3', '#ff85c0', '#00e5ff', '#ffd166', '#ffffff'],
  },
};

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'midnight-horizon',
    title: 'Midnight Horizon',
    mood: 'Dreamy Ambient',
    bpm: 84,
    description: 'Warm layered synth pads with gentle electric piano arpeggios.',
  },
  {
    id: 'neon-countdown',
    title: 'Neon Countdown',
    mood: 'Upbeat Synthwave',
    bpm: 112,
    description: 'Glowing bass pulse with shimmering plucks and crisp midnight rhythm.',
  },
  {
    id: 'golden-spark',
    title: 'Golden Spark',
    mood: 'Calm Chimes',
    bpm: 72,
    description: 'Peaceful harmonic bell chimes over soft nocturnal chords.',
  },
];
