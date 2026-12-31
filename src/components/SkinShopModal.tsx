import React from 'react';
import { ShoppingBag, X, Check, Lock, Sparkles } from 'lucide-react';
import { CharacterSkin } from '../types';

interface SkinShopModalProps {
  skins: CharacterSkin[];
  currentSkinId: string;
  coins: number;
  onSelectSkin: (skinId: string) => void;
  onUnlockSkin: (skinId: string, cost: number) => void;
  onClose: () => void;
}

export const SkinShopModal: React.FC<SkinShopModalProps> = ({
  skins,
  currentSkinId,
  coins,
  onSelectSkin,
  onUnlockSkin,
  onClose,
}) => {
  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-6 select-none z-30">
      <div className="max-w-xl w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">Character Wardrobe</h2>
              <p className="text-xs text-slate-400">Select or unlock legendary explorers</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-slate-950/80 border border-yellow-500/30 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
              <span>🪙</span>
              <span className="text-yellow-400 font-black font-mono">{coins}</span>
            </div>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Skins Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4 pr-1">
          {skins.map((skin) => {
            const isSelected = skin.id === currentSkinId;
            const canAfford = coins >= skin.cost;

            return (
              <div
                key={skin.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-500/50 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner border border-white/20"
                      style={{ backgroundColor: skin.colorMain }}
                    >
                      🏃
                    </div>
                    {isSelected && (
                      <span className="px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Equipped
                      </span>
                    )}
                    {!skin.unlocked && (
                      <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-bold text-xs flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" /> {skin.cost} 🪙
                      </span>
                    )}
                  </div>

                  <h3 className="text-white font-bold text-base mb-1">{skin.name}</h3>
                  <p className="text-slate-400 text-xs mb-4">{skin.description}</p>
                </div>

                <div>
                  {skin.unlocked ? (
                    <button
                      onClick={() => onSelectSkin(skin.id)}
                      disabled={isSelected}
                      className={`w-full py-2.5 rounded-xl font-bold text-sm transition-colors ${
                        isSelected
                          ? 'bg-slate-800 text-slate-50 cursor-default'
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
                      }`}
                    >
                      {isSelected ? 'Equipped' : 'Equip Skin'}
                    </button>
                  ) : (
                    <button
                      onClick={() => onUnlockSkin(skin.id, skin.cost)}
                      disabled={!canAfford}
                      className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-1.5 ${
                        canAfford
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" /> Unlock for {skin.cost} 🪙
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
