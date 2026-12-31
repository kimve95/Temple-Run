import React from 'react';
import { Play, RotateCcw, Home, Settings as SettingsIcon } from 'lucide-react';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
  onOpenSettings: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onRestart,
  onQuit,
  onOpenSettings,
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6 select-none z-30">
      <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-8 shadow-2xl text-center">
        <h2 className="text-3xl font-black text-white mb-2 tracking-tight">GAME PAUSED</h2>
        <p className="text-slate-400 text-sm mb-8">Take a breather, the ancient temple awaits.</p>

        <div className="space-y-3">
          <button
            onClick={onResume}
            className="w-full py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-lg uppercase tracking-wide flex items-center justify-center gap-2 shadow-lg transition-colors"
          >
            <Play className="w-5 h-5 fill-slate-950" /> Resume Expedition
          </button>
          <button
            onClick={onRestart}
            className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-5 h-5" /> Restart Run
          </button>
          <button
            onClick={onOpenSettings}
            className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <SettingsIcon className="w-5 h-5 text-cyan-400" /> Settings
          </button>
          <button
            onClick={onQuit}
            className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-rose-950/50 border border-slate-800 text-rose-400 font-bold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-5 h-5" /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
