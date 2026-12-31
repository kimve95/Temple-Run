import React from 'react';
import { Trophy, X, Medal } from 'lucide-react';
import { LeaderboardEntry } from '../types';

interface LeaderboardModalProps {
  entries: LeaderboardEntry[];
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ entries, onClose }) => {
  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-6 select-none z-30">
      <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400">
              <Trophy className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">High Scores</h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Entries List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {entries.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-lg font-medium">No runs recorded yet!</p>
              <p className="text-xs mt-1">Complete an expedition to set your high score.</p>
            </div>
          ) : (
            entries.map((entry, index) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between p-4 rounded-2xl border ${
                  index === 0
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                    : index === 1
                    ? 'bg-slate-800/80 border-slate-600 text-slate-200'
                    : index === 2
                    ? 'bg-orange-950/30 border-orange-800/40 text-orange-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-950/50 flex items-center justify-center font-black font-mono text-sm">
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                  </div>
                  <div>
                    <div className="font-bold text-white">{entry.name}</div>
                    <div className="text-xs text-slate-400">{entry.distance}m · 🪙 {entry.coins}</div>
                  </div>
                </div>
                <div className="text-right font-mono font-black text-lg">
                  {Math.floor(entry.score).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
