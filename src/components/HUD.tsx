import React from 'react';
import { Pause, Volume2, VolumeX, Zap, Shield, Star, Compass } from 'lucide-react';
import { ActivePowerUp } from '../types';

interface HUDProps {
  score: number;
  distance: number;
  coins: number;
  speed: number;
  activePowerUps: ActivePowerUp[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  score,
  distance,
  coins,
  speed,
  activePowerUps,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  onPause,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-6 select-none z-20">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4">
        {/* Left Stats */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-900/80 backdrop-blur-md border border-amber-500/30 px-4 py-2 rounded-xl text-white shadow-lg pointer-events-auto">
            <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider">Score</div>
            <div className="text-2xl font-black font-mono tracking-tight">{Math.floor(score).toLocaleString()}</div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md border border-amber-500/30 px-4 py-2 rounded-xl text-white shadow-lg pointer-events-auto hidden sm:block">
            <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> Distance
            </div>
            <div className="text-xl font-bold font-mono">{Math.floor(distance)}m</div>
          </div>
        </div>

        {/* Center: Active Power-ups */}
        <div className="flex items-center gap-2">
          {activePowerUps.map((p, idx) => {
            const pct = (p.timeLeft / p.duration) * 100;
            return (
              <div
                key={idx}
                className="bg-slate-900/90 border border-amber-400/50 px-3 py-1.5 rounded-xl flex items-center gap-2 text-white shadow-lg animate-pulse"
              >
                <span className="text-lg">
                  {p.type === 'magnet' ? '🧲' : p.type === 'shield' ? '🛡️' : p.type === 'multiplier' ? '⭐' : '⚡'}
                </span>
                <div className="w-12 bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-amber-400 h-full transition-all duration-100"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Stats & Controls */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-900/80 backdrop-blur-md border border-yellow-500/30 px-4 py-2 rounded-xl text-white shadow-lg flex items-center gap-2 pointer-events-auto">
            <span className="text-xl">🪙</span>
            <div className="font-black font-mono text-yellow-400 text-lg">{coins}</div>
          </div>

          <button
            onClick={onToggleSound}
            className="w-11 h-11 bg-slate-900/80 backdrop-blur-md border border-slate-700 rounded-xl flex items-center justify-center text-white hover:bg-slate-800 transition-colors pointer-events-auto shadow-lg"
            title="Toggle Sound"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5 text-amber-400" /> : <VolumeX className="w-5 h-5 text-slate-500" />}
          </button>

          <button
            onClick={onPause}
            className="w-11 h-11 bg-amber-600 hover:bg-amber-500 text-white rounded-xl flex items-center justify-center transition-colors pointer-events-auto shadow-lg"
            title="Pause Game"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Bottom Floating Info / Speed */}
      <div className="flex items-end justify-between">
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 px-4 py-2 rounded-xl text-slate-300 text-xs font-mono">
          Speed: <span className="text-amber-400 font-bold">{speed.toFixed(1)}x</span>
        </div>

        {/* Mobile Swipe Instructions / Keyboard Hints */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 px-4 py-2 rounded-xl text-slate-300 text-xs hidden md:block">
          Controls: <span className="text-amber-400 font-semibold">A/D or ←/→</span> Move · <span className="text-amber-400 font-semibold">W or ↑ / Space</span> Jump · <span className="text-amber-400 font-semibold">S or ↓</span> Slide
        </div>
      </div>
    </div>
  );
};
