import React, { useState, useEffect } from 'react';
import { HeroId, KitId, GameMode, GameProgress } from './types';
import { Navbar } from './components/Navbar';
import { HeroSelect } from './components/HeroSelect';
import { PenaltyGame } from './components/PenaltyGame';
import { DribbleRunner } from './components/DribbleRunner';
import { CareerUpgrades } from './components/CareerUpgrades';
import { TrophiesMuseum } from './components/TrophiesMuseum';

export default function App() {
  const [currentMode, setCurrentMode] = useState<GameMode>('penalty');
  const [isHeroModalOpen, setIsHeroModalOpen] = useState<boolean>(false);

  // Load persistent progress from localStorage
  const [progress, setProgress] = useState<GameProgress>(() => {
    const saved = localStorage.getItem('ronaldo_vs_messi_progress');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      selectedHero: 'ronaldo',
      selectedKit: 'national',
      goldenBalls: 100, // starter gift
      totalGoals: 0,
      highScorePenalty: 0,
      highScoreDribble: 0,
      unlockedEffects: [],
      upgrades: {
        powerBonus: 0,
        precisionBonus: 0,
        speedBonus: 0,
        curveBonus: 0,
      },
    };
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('ronaldo_vs_messi_progress', JSON.stringify(progress));
  }, [progress]);

  const handleHeroSelectConfirm = (heroId: HeroId, kitId: KitId) => {
    setProgress((prev) => ({
      ...prev,
      selectedHero: heroId,
      selectedKit: kitId,
    }));
    setIsHeroModalOpen(false);
    if (currentMode === 'select') {
      setCurrentMode('penalty');
    }
  };

  const handleGoalScored = (ballsEarned: number) => {
    setProgress((prev) => ({
      ...prev,
      goldenBalls: prev.goldenBalls + ballsEarned,
      totalGoals: prev.totalGoals + 1,
    }));
  };

  const handleCoinsCollected = (coinsCount: number) => {
    setProgress((prev) => ({
      ...prev,
      goldenBalls: prev.goldenBalls + coinsCount,
    }));
  };

  const handleUpgradeStat = (
    statKey: 'powerBonus' | 'precisionBonus' | 'speedBonus' | 'curveBonus',
    cost: number
  ) => {
    if (progress.goldenBalls >= cost) {
      setProgress((prev) => ({
        ...prev,
        goldenBalls: prev.goldenBalls - cost,
        upgrades: {
          ...prev.upgrades,
          [statKey]: prev.upgrades[statKey] + 1,
        },
      }));
    }
  };

  const handleUnlockEffect = (effectId: string, cost: number) => {
    if (progress.goldenBalls >= cost && !progress.unlockedEffects.includes(effectId)) {
      setProgress((prev) => ({
        ...prev,
        goldenBalls: prev.goldenBalls - cost,
        unlockedEffects: [...prev.unlockedEffects, effectId],
      }));
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans selection:bg-yellow-500 selection:text-black">
      {/* Top Navbar */}
      <Navbar
        selectedHero={progress.selectedHero}
        selectedKit={progress.selectedKit}
        currentMode={currentMode}
        goldenBalls={progress.goldenBalls}
        onSelectMode={(mode) => {
          if (mode === 'select') {
            setIsHeroModalOpen(true);
          } else {
            setCurrentMode(mode);
          }
        }}
        onOpenHeroSelect={() => setIsHeroModalOpen(true)}
      />

      {/* Main Game Mode Container */}
      <main className="flex-1 pb-12">
        {currentMode === 'penalty' && (
          <PenaltyGame
            selectedHero={progress.selectedHero}
            selectedKit={progress.selectedKit}
            powerBonus={progress.upgrades.powerBonus * 2}
            precisionBonus={progress.upgrades.precisionBonus * 2}
            curveBonus={progress.upgrades.curveBonus * 2}
            onGoalScored={handleGoalScored}
          />
        )}

        {currentMode === 'dribble' && (
          <DribbleRunner
            selectedHero={progress.selectedHero}
            selectedKit={progress.selectedKit}
            speedBonus={progress.upgrades.speedBonus * 2}
            staminaBonus={progress.upgrades.powerBonus}
            onCoinsCollected={handleCoinsCollected}
          />
        )}

        {currentMode === 'upgrades' && (
          <CareerUpgrades
            selectedHero={progress.selectedHero}
            progress={progress}
            onUpgradeStat={handleUpgradeStat}
            onUnlockEffect={handleUnlockEffect}
          />
        )}

        {currentMode === 'trophies' && (
          <TrophiesMuseum
            selectedHero={progress.selectedHero}
            progress={progress}
          />
        )}
      </main>

      {/* Hero Switcher Overlay Modal */}
      {isHeroModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl overflow-y-auto">
          <div className="p-4 max-w-6xl mx-auto">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setIsHeroModalOpen(false)}
                id="close-hero-modal-btn"
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-white/10 transition-colors"
              >
                Закрыть ✖
              </button>
            </div>
            <HeroSelect
              currentHero={progress.selectedHero}
              currentKit={progress.selectedKit}
              onConfirmSelection={handleHeroSelectConfirm}
            />
          </div>
        </div>
      )}
    </div>
  );
}
