import React from 'react';
import { Play, Trophy, ShoppingBag, Settings as SettingsIcon, Music, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { CharacterSkin, GameSettings } from '../types';
import { soundEngine } from '../utils/audio';

interface MainMenuProps {
  onStartGame: () => void;
  onOpenLeaderboard: () => void;
  onOpenShop: () => void;
  onOpenSettings: () => void;
  currentSkin: CharacterSkin;
  coins: number;
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartGame,
  onOpenLeaderboard,
  onOpenShop,
  onOpenSettings,
  currentSkin,
  coins,
  settings,
  onUpdateSettings,
}) => {
  const [musicPlaying, setMusicPlaying] = React.useState(false);

  const handleToggleMusic = () => {
    const active = soundEngine.toggleMusic(settings.musicTrack);
    setMusicPlaying(active);
    onUpdateSettings({ musicEnabled: active });
  };

  const handleNextTrack = () => {
    const track = soundEngine.nextTrack();
    onUpdateSettings({ musicTrack: track });
    if (!musicPlaying) {
      soundEngine.playMusic(track);
      setMusicPlaying(true);
    }
  };

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-amber-950/40 to-slate-950 flex flex-col items-center justify-center p-6 select-none z-30 overflow-y-auto">
      {/* Background decorative temple elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.15)_0,transparent_70%)] pointer-events-none" />

      <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center my-auto">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-6 shadow-lg shadow-amber-500/10">
          <Sparkles className="w-3.5 h-3.5 animate-spin" /> Ancient Jungle Expedition
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight mb-3 drop-shadow-2xl">
          TEMPLE RUN <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-500">3D</span>
        </h1>
        <p className="text-slate-400 text-base md:text-lg mb-8 max-w-md">
          Sprint through ancient jungle pathways, dodge deadly traps, leap over chasms, and collect golden relics!
        </p>

        {/* Player & Coins Status Preview Card */}
        <div className="w-full bg-slate-900/80 backdrop-blur-xl border border-amber-500/20 rounded-2xl p-4 mb-8 flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner border border-white/20"
              style={{ backgroundColor: currentSkin.colorMain }}
            >
              🏃
            </div>
            <div className="text-left">
              <div className="text-xs text-slate-400">Current Explorer</div>
              <div className="text-white font-bold">{currentSkin.name}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-950/60 border border-yellow-500/30 px-4 py-2 rounded-xl">
            <span className="text-xl">🪙</span>
            <span className="text-yellow-400 font-black font-mono text-lg">{coins}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full space-y-4 mb-8">
          <button
            onClick={() => {
              if (musicPlaying) soundEngine.stopMusic();
              onStartGame();
            }}
            className="w-full py-5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-slate-950 font-black text-xl tracking-wide uppercase shadow-xl shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
          >
            <Play className="w-6 h-6 fill-slate-950 group-hover:animate-bounce" /> Start Expedition
          </button>

          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={onOpenShop}
              className="py-3.5 px-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" /> Skins
            </button>
            <button
              onClick={onOpenLeaderboard}
              className="py-3.5 px-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg"
            >
              <Trophy className="w-4 h-4 text-yellow-400" /> Leaderboard
            </button>
            <button
              onClick={onOpenSettings}
              className="py-3.5 px-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg"
            >
              <SettingsIcon className="w-4 h-4 text-cyan-400" /> Settings
            </button>
          </div>
        </div>

        {/* Music Player Bar */}
        <div className="w-full bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-xl p-3 flex items-center justify-between text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Music className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>Demo Track {settings.musicTrack + 1} / 3</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleMusic}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-white font-medium transition-colors"
            >
              {musicPlaying ? 'Pause Music' : 'Play Music'}
            </button>
            <button
              onClick={handleNextTrack}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-white font-medium transition-colors"
            >
              Skip Track ⏭️
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
