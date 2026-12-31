import React from 'react';
import { Settings as SettingsIcon, X, Volume2, VolumeX, Music, Keyboard, Smartphone } from 'lucide-react';
import { GameSettings } from '../types';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-6 select-none z-30">
      <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <SettingsIcon className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Options */}
        <div className="space-y-6">
          {/* Sound Effects Toggle */}
          <div className="flex items-center justify-between bg-slate-950/40 border border-slate-800 p-4 rounded-2xl">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-amber-400" />
              <div>
                <div className="text-white font-bold text-sm">Sound Effects</div>
                <div className="text-xs text-slate-400">Jumps, coins, and crash sounds</div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`w-14 h-8 rounded-full transition-colors p-1 flex items-center ${
                settings.soundEnabled ? 'bg-amber-500 justify-end' : 'bg-slate-800 justify-start'
              }`}
            >
              <div className="w-6 h-6 rounded-full bg-white shadow-md" />
            </button>
          </div>

          {/* Music Toggle */}
          <div className="flex items-center justify-between bg-slate-950/40 border border-slate-800 p-4 rounded-2xl">
            <div className="flex items-center gap-3">
              <Music className="w-5 h-5 text-cyan-400" />
              <div>
                <div className="text-white font-bold text-sm">Background Music</div>
                <div className="text-xs text-slate-400">Immersive procedural soundtrack</div>
              </div>
            </div>
            <button
              onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
              className={`w-14 h-8 rounded-full transition-colors p-1 flex items-center ${
                settings.musicEnabled ? 'bg-cyan-500 justify-end' : 'bg-slate-800 justify-start'
              }`}
            >
              <div className="w-6 h-6 rounded-full bg-white shadow-md" />
            </button>
          </div>

          {/* Volume Slider */}
          <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-2xl space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-white font-bold">Audio Volume</span>
              <span className="text-slate-400 font-mono">{Math.round(settings.volume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.volume}
              onChange={(e) => onUpdateSettings({ volume: parseFloat(e.target.value) })}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          {/* Control Scheme */}
          <div className="bg-slate-950/40 border border-slate-800 p-4 rounded-2xl space-y-3">
            <div className="text-white font-bold text-sm">Control Mode</div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => onUpdateSettings({ controlType: 'keyboard' })}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-semibold text-xs transition-all ${
                  settings.controlType === 'keyboard'
                    ? 'bg-amber-500/10 border-amber-500 text-amber-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <Keyboard className="w-4 h-4" /> Keyboard / Swipe
              </button>
              <button
                onClick={() => onUpdateSettings({ controlType: 'swipe' })}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-semibold text-xs transition-all ${
                  settings.controlType === 'swipe'
                    ? 'bg-amber-500/10 border-amber-500 text-amber-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <Smartphone className="w-4 h-4" /> Touch Swipe
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
