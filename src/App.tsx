import React, { useState, useEffect } from 'react';
import { GameState, CharacterSkin, GameSettings, LeaderboardEntry, ActivePowerUp } from './types';
import { INITIAL_SKINS } from './utils/gameData';
import { soundEngine } from './utils/audio';
import { MainMenu } from './components/MainMenu';
import { HUD } from './components/HUD';
import { PauseMenu } from './components/PauseMenu';
import { GameOverModal } from './components/GameOverModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { SkinShopModal } from './components/SkinShopModal';
import { SettingsModal } from './components/SettingsModal';
import { GameCanvas } from './components/GameCanvas';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [prevGameState, setPrevGameState] = useState<GameState>('menu');
  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem('temple_run_coins');
    return saved ? parseInt(saved, 10) : 50; // Start with 50 coins so players can test skins!
  });
  const [skins, setSkins] = useState<CharacterSkin[]>(() => {
    const saved = localStorage.getItem('temple_run_skins');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_SKINS;
  });
  const [currentSkinId, setCurrentSkinId] = useState<string>('explorer');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    const saved = localStorage.getItem('temple_run_leaderboard');
    return saved ? JSON.parse(saved) : [];
  });
  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    musicEnabled: true,
    musicTrack: 0,
    volume: 0.5,
    controlType: 'keyboard',
  });

  // Current run stats
  const [score, setScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [runCoins, setRunCoins] = useState(0);
  const [speed, setSpeed] = useState(1.0);
  const [activePowerUps, setActivePowerUps] = useState<ActivePowerUp[]>([]);
  const [isNewHighScore, setIsNewHighScore] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('temple_run_coins', coins.toString());
  }, [coins]);

  useEffect(() => {
    localStorage.setItem('temple_run_skins', JSON.stringify(skins));
  }, [skins]);

  useEffect(() => {
    localStorage.setItem('temple_run_leaderboard', JSON.stringify(leaderboard));
  }, [leaderboard]);

  // Audio settings sync
  useEffect(() => {
    soundEngine.setSoundEnabled(settings.soundEnabled);
    soundEngine.setMusicEnabled(settings.musicEnabled);
    soundEngine.setVolume(settings.volume);
  }, [settings]);

  const currentSkin = skins.find((s) => s.id === currentSkinId) || skins[0];

  const handleStartGame = () => {
    setScore(0);
    setDistance(0);
    setRunCoins(0);
    setSpeed(1.0);
    setActivePowerUps([]);
    setIsNewHighScore(false);
    setGameState('playing');
  };

  const handleScoreUpdate = (
    newScore: number,
    newDistance: number,
    newCoins: number,
    newSpeed: number,
    powerUps: ActivePowerUp[]
  ) => {
    setScore(newScore);
    setDistance(newDistance);
    setRunCoins(newCoins - (runCoins - newCoins)); // track delta or absolute
    setSpeed(newSpeed);
    setActivePowerUps(powerUps);
  };

  const handleGameOver = (finalScore: number, finalDistance: number, finalCoins: number) => {
    const totalCoinsEarned = finalCoins;
    setCoins((prev) => prev + totalCoinsEarned);

    // Check high score
    const topScore = leaderboard.length > 0 ? leaderboard[0].score : 0;
    const isNew = finalScore > topScore;
    setIsNewHighScore(isNew);

    const newEntry: LeaderboardEntry = {
      id: Math.random().toString(36).substring(2, 9),
      name: currentSkin.name,
      score: finalScore,
      distance: Math.floor(finalDistance),
      coins: totalCoinsEarned,
      date: new Date().toLocaleDateString(),
      skinId: currentSkin.id,
    };

    const updated = [newEntry, ...leaderboard].sort((a, b) => b.score - a.score).slice(0, 10);
    setLeaderboard(updated);

    setGameState('gameover');
  };

  const handleUnlockSkin = (skinId: string, cost: number) => {
    if (coins < cost) return;
    setCoins((prev) => prev - cost);
    setSkins((prev) =>
      prev.map((skin) => (skin.id === skinId ? { ...skin, unlocked: true } : skin))
    );
    setCurrentSkinId(skinId);
  };

  return (
    <div className="relative w-full h-screen bg-slate-950 overflow-hidden font-sans select-none">
      {/* 3D Game Canvas */}
      <GameCanvas
        isPlaying={gameState === 'playing'}
        isPaused={gameState === 'paused'}
        currentSkin={currentSkin}
        onGameOver={handleGameOver}
        onScoreUpdate={(s, d, c, sp, p) => {
          setScore(s);
          setDistance(d);
          setRunCoins(c);
          setSpeed(sp);
          setActivePowerUps(p);
        }}
      />

      {/* HUD during gameplay */}
      {gameState === 'playing' && (
        <HUD
          score={score}
          distance={distance}
          coins={runCoins}
          speed={speed}
          activePowerUps={activePowerUps}
          soundEnabled={settings.soundEnabled}
          musicEnabled={settings.musicEnabled}
          onToggleSound={() => setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }))}
          onToggleMusic={() => setSettings((s) => ({ ...s, musicEnabled: !s.musicEnabled }))}
          onPause={() => setGameState('paused')}
        />
      )}

      {/* Main Menu Modal */}
      {gameState === 'menu' && (
        <MainMenu
          onStartGame={handleStartGame}
          onOpenLeaderboard={() => setGameState('leaderboard')}
          onOpenShop={() => setGameState('shop')}
          onOpenSettings={() => {
            setPrevGameState('menu');
            setGameState('settings');
          }}
          currentSkin={currentSkin}
          coins={coins}
          settings={settings}
          onUpdateSettings={(newSet) => setSettings((s) => ({ ...s, ...newSet }))}
        />
      )}

      {/* Pause Menu */}
      {gameState === 'paused' && (
        <PauseMenu
          onResume={() => setGameState('playing')}
          onRestart={handleStartGame}
          onQuit={() => setGameState('menu')}
          onOpenSettings={() => {
            setPrevGameState('paused');
            setGameState('settings');
          }}
        />
      )}

      {/* Game Over Modal */}
      {gameState === 'gameover' && (
        <GameOverModal
          score={score}
          distance={distance}
          coins={runCoins}
          isNewHighScore={isNewHighScore}
          onRestart={handleStartGame}
          onQuit={() => setGameState('menu')}
        />
      )}

      {/* Leaderboard Modal */}
      {gameState === 'leaderboard' && (
        <LeaderboardModal entries={leaderboard} onClose={() => setGameState('menu')} />
      )}

      {/* Skin Shop Modal */}
      {gameState === 'shop' && (
        <SkinShopModal
          skins={skins}
          currentSkinId={currentSkinId}
          coins={coins}
          onSelectSkin={(id) => setCurrentSkinId(id)}
          onUnlockSkin={handleUnlockSkin}
          onClose={() => setGameState('menu')}
        />
      )}

      {/* Settings Modal */}
      {gameState === 'settings' && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={(newSet) => setSettings((s) => ({ ...s, ...newSet }))}
          onClose={() => setGameState(prevGameState)}
        />
      )}
    </div>
  );
}
