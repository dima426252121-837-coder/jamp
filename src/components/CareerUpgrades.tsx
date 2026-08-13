import React from 'react';
import { HeroId, GameProgress } from '../types';
import { HEROES_DATA } from '../data/heroesData';
import { audio } from '../utils/audio';
import { Sparkles, Zap, Shield, Trophy, Flame, Check, ArrowUpRight } from 'lucide-react';

interface CareerUpgradesProps {
  selectedHero: HeroId;
  progress: GameProgress;
  onUpgradeStat: (stat: 'powerBonus' | 'precisionBonus' | 'speedBonus' | 'curveBonus', cost: number) => void;
  onUnlockEffect: (effectId: string, cost: number) => void;
}

export const CareerUpgrades: React.FC<CareerUpgradesProps> = ({
  selectedHero,
  progress,
  onUpgradeStat,
  onUnlockEffect,
}) => {
  const hero = HEROES_DATA[selectedHero];

  const statItems = [
    {
      key: 'powerBonus' as const,
      name: 'Сила Удара (Power)',
      currentBonus: progress.upgrades.powerBonus,
      cost: 50 + progress.upgrades.powerBonus * 25,
      description: 'Увеличивает скорость полета мяча и пробиваемость вратаря',
      color: 'from-rose-500 to-red-600',
    },
    {
      key: 'precisionBonus' as const,
      name: 'Точность Прицеливания (Precision)',
      currentBonus: progress.upgrades.precisionBonus,
      cost: 50 + progress.upgrades.precisionBonus * 25,
      description: 'Расширяет зеленый сектор идеального попадания в девятку',
      color: 'from-emerald-500 to-teal-600',
    },
    {
      key: 'speedBonus' as const,
      name: 'Скорость и Дриблинг (Speed)',
      currentBonus: progress.upgrades.speedBonus,
      cost: 50 + progress.upgrades.speedBonus * 25,
      description: 'Повышает манёвренность в режиме «Бесконечный Дриблинг»',
      color: 'from-amber-500 to-yellow-500',
    },
    {
      key: 'curveBonus' as const,
      name: 'Магия Подкрутки (Curve)',
      currentBonus: progress.upgrades.curveBonus,
      cost: 50 + progress.upgrades.curveBonus * 25,
      description: 'Позволяет закручивать мяч по еще более крутой дуге',
      color: 'from-sky-500 to-blue-600',
    },
  ];

  const bootsEffects = [
    {
      id: 'golden_cleats',
      name: 'Золотые Бутсы Чемпиона',
      cost: 200,
      description: 'Оставляют сияющий золотой след при каждом ударе!',
      icon: '✨',
    },
    {
      id: 'fire_aura',
      name: 'Огненный Ореол Удара',
      cost: 350,
      description: 'Мяч поджигается во время полета, пугая вратаря!',
      icon: '🔥',
    },
    {
      id: 'lightning_strike',
      name: 'Молниеносный Сверхзвук',
      cost: 500,
      description: 'Разряды электричества при активации суперудара!',
      icon: '⚡',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-8 text-white font-sans">
      {/* Header */}
      <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl overflow-hidden border border-yellow-400 shrink-0">
            <img src={hero.avatarUrl} alt={hero.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2 tracking-wider skew-x-[-12deg] italic uppercase">
              <span>Прокачка Навыков</span>
              <span className="text-yellow-400">{hero.nickname}</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Повышай характеристики за Золотые Мячи и создавай непобедимого суперфутболиста!
            </p>
          </div>
        </div>

        {/* Balance Display */}
        <div className="bg-black/60 border border-yellow-500/30 rounded-xl px-5 py-3 flex items-center gap-3">
          <span className="text-2xl">⚽</span>
          <div>
            <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest block">Доступно Мячей</span>
            <span className="text-xl font-black text-yellow-400 font-mono">{progress.goldenBalls}</span>
          </div>
        </div>
      </div>

      {/* Primary Skill Upgrade Grid */}
      <div className="space-y-4">
        <h2 className="text-base font-black text-yellow-400 uppercase tracking-widest flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-yellow-400" /> Улучшение Тренировок
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {statItems.map((item) => {
            const canAfford = progress.goldenBalls >= item.cost;
            return (
              <div
                key={item.key}
                className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl flex flex-col justify-between hover:border-white/20 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-white uppercase tracking-wider">{item.name}</span>
                    <span className="text-xs font-mono text-yellow-400 bg-yellow-400/10 px-2.5 py-0.5 rounded-md border border-yellow-400/30 font-black">
                      Уровень +{item.currentBonus}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                    <span className="text-[11px] text-zinc-400 uppercase tracking-wider">Цена:</span>
                    <span className="text-yellow-400 font-mono font-black">{item.cost} ⚽</span>
                  </span>

                  <button
                    onClick={() => {
                      if (canAfford) {
                        audio.playCoin();
                        onUpgradeStat(item.key, item.cost);
                      }
                    }}
                    disabled={!canAfford}
                    id={`upgrade-btn-${item.key}`}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-1.5 ${
                      canAfford
                        ? `bg-yellow-500 hover:bg-yellow-400 text-black shadow-md active:scale-95`
                        : 'bg-white/5 text-zinc-600 border border-white/5 cursor-not-allowed'
                    }`}
                  >
                    <span>Прокачать</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Special Boots & Effects Store */}
      <div className="space-y-4">
        <h2 className="text-base font-black text-yellow-400 uppercase tracking-widest flex items-center gap-2">
          <Flame className="w-5 h-5 text-rose-400" /> Магазин Легендарных Бутс & Аур
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {bootsEffects.map((effect) => {
            const isUnlocked = progress.unlockedEffects.includes(effect.id);
            const canAfford = progress.goldenBalls >= effect.cost;

            return (
              <div
                key={effect.id}
                className={`p-5 rounded-2xl border flex flex-col justify-between transition-all backdrop-blur-md ${
                  isUnlocked
                    ? 'bg-black/40 border-yellow-500/50 shadow-lg'
                    : 'bg-black/40 border-white/10'
                }`}
              >
                <div>
                  <div className="text-3xl mb-2">{effect.icon}</div>
                  <h3 className="font-bold text-sm text-white uppercase tracking-wider mb-1">{effect.name}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                    {effect.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10">
                  {isUnlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/30 w-full justify-center tracking-widest uppercase">
                      <Check className="w-3.5 h-3.5" /> КУПЛЕНО
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        if (canAfford) {
                          audio.playGoalCelebration();
                          onUnlockEffect(effect.id, effect.cost);
                        }
                      }}
                      disabled={!canAfford}
                      id={`unlock-effect-btn-${effect.id}`}
                      className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                        canAfford
                          ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-md active:scale-95'
                          : 'bg-white/5 text-zinc-600 border border-white/5 cursor-not-allowed'
                      }`}
                    >
                      Разблокировать ({effect.cost} ⚽)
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
