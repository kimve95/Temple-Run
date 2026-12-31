import React, { useEffect } from 'react';
import { RotateCcw, Home, Trophy, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GameOverModalProps {
  score: number;
  distance: number;
  coins: number;
  isNewHighScore: boolean;
  onRestart: () => void;
  onQuit: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  distance,
  coins,
  isNewHighScore,
  onRestart,
  onQuit,
}) => {
  useEffect(() => {
    if (isNewHighScore) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  }, [isNewHighScore]);

  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-lg flex items-center justify-center p-6 select-none z-30">
      <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-8 shadow-2xl text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-3xl mb-4 shadow-lg">
          💀
        </div>

        <h2 className="text-3xl font-black text-white mb-1 tracking-tight">EXPEDITION OVER</h2>
        <p className="text-slate-400 text-sm mb-6">You stumbled into an ancient trap!</p>

        {isNewHighScore && (
          <div className="mb-6 bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-orange-500/20 border border-amber-500/50 rounded-2xl p-3 flex items-center justify-center gap-2 text-amber-300 font-bold text-sm shadow-lg animate-bounce">
            <Sparkles className="w-5 h-5 text-amber-400" /> New High Score Record!
          </div>
        )}

        {/* Score Summary Box */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 mb-6 space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400">Final Score</span>
            <span className="text-white font-black font-mono text-xl">{Math.floor(score).toLocaleString()}</span>
          </div>
          <div className="h-px bg-slate-800" />
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400">Distance Traveled</span>
            <span className="text-amber-400 font-bold font-mono">{Math.floor(distance)}m</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400">Coins Collected</span>
            <span className="text-yellow-400 font-bold font-mono flex items-center gap-1">🪙 +{coins}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={onRestart}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-slate-950 font-black text-lg uppercase tracking-wide flex items-center justify-center gap-2 shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <RotateCcw className="w-5 h-5" /> Run Again
          </button>
          <button
            onClick={onQuit}
            className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-5 h-5" /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
