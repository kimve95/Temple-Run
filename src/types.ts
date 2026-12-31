export type GameState = 'menu' | 'playing' | 'paused' | 'gameover' | 'leaderboard' | 'shop' | 'settings';

export interface CharacterSkin {
  id: string;
  name: string;
  description: string;
  cost: number;
  unlocked: boolean;
  colorMain: string;
  colorSecondary: string;
  colorAccent: string;
  speedMultiplier?: number;
  coinMultiplier?: number;
}

export interface PowerUp {
  id: string;
  name: string;
  type: 'magnet' | 'shield' | 'multiplier' | 'speed';
  duration: number; // in seconds
  icon: string;
  color: string;
}

export interface ActivePowerUp {
  type: 'magnet' | 'shield' | 'multiplier' | 'speed';
  timeLeft: number;
  duration: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  distance: number;
  coins: number;
  date: string;
  skinId: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicTrack: number; // 0, 1, 2
  volume: number;
  controlType: 'keyboard' | 'swipe';
}
