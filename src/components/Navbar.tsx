import React from 'react';
import { GameMode, HeroId, KitId } from '../types';
import { HEROES_DATA } from '../data/heroesData';
import { audio } from '../utils/audio';
import { Trophy, Volume2, VolumeX, Shield, Footprints, Zap, Sparkles, UserCheck } from 'lucide-react';

interface NavbarProps {
  selectedHero: HeroId;
  selectedKit: KitId;
  currentMode: GameMode;
  goldenBalls: number;
  onSelectMode: (mode: GameMode) => void;
  onOpenHeroSelect: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedHero,
  currentMode,
  goldenBalls,
  onSelectMode,
  onOpenHeroSelect,
}) => {
  const [muted, setMuted] = React.useState(audio.getMuted());
  const hero = HEROES_DATA[selectedHero];

  const handleToggleMute = () => {
    const isMuted = audio.toggleMute();
    setMuted(isMuted);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 text-white px-4 py-3 shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: Active Hero Quick Badge & Selector */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <button
            onClick={onOpenHeroSelect}
            id="navbar-hero-select-btn"
            className="group flex items-center gap-3 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 rounded-2xl p-1.5 pr-4 transition-all duration-300 shadow-lg text-left"
          >
            <div className="relative">
              <img
                src={hero.avatarUrl}
                alt={hero.name}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-xl object-cover border-2 border-amber-400/80 group-hover:scale-105 transition-transform"
              />
              <span className="absolute -bottom-1 -right-1 text-xs">
                {hero.flagEmoji}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm text-amber-400">
                  {hero.nickname}
                </span>
                <span className="text-xs px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
                  №{hero.number}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium flex items-center gap-1">
                <span>Сменить героя</span>
                <UserCheck className="w-3 h-3 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
              </p>
            </div>
          </button>

          {/* Golden Balls Counter */}
          <div className="flex items-center gap-2 bg-gradient-to-r from-amber-950/60 to-yellow-950/60 border border-amber-500/40 rounded-2xl px-3 py-1.5 shadow-inner">
            <div className="w-7 h-7 rounded-full bg-amber-400 flex items-center justify-center text-amber-950 font-black shadow-md animate-pulse text-xs">
              ⚽
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-300 tracking-wider block">
                Золотые Мячи
              </span>
              <span className="text-sm font-black text-amber-300 font-mono">
                {goldenBalls}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Mode Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-2xl border border-slate-800 shadow-inner w-full md:w-auto justify-center overflow-x-auto">
          <button
            onClick={() => {
              audio.playKick(0.3);
              onSelectMode('penalty');
            }}
            id="nav-btn-penalty"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              currentMode === 'penalty'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md scale-[1.02]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Пенальти и Штрафные</span>
          </button>

          <button
            onClick={() => {
              audio.playKick(0.3);
              onSelectMode('dribble');
            }}
            id="nav-btn-dribble"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              currentMode === 'dribble'
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md scale-[1.02]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Footprints className="w-4 h-4" />
            <span>Дриблинг Ранер</span>
          </button>

          <button
            onClick={() => {
              audio.playKick(0.3);
              onSelectMode('upgrades');
            }}
            id="nav-btn-upgrades"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              currentMode === 'upgrades'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md scale-[1.02]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Прокачка и Бутсы</span>
          </button>

          <button
            onClick={() => {
              audio.playKick(0.3);
              onSelectMode('trophies');
            }}
            id="nav-btn-trophies"
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              currentMode === 'trophies'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md scale-[1.02]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Музей Наград</span>
          </button>
        </nav>

        {/* Right: Sound toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleMute}
            id="sound-toggle-btn"
            title={muted ? 'Включить звук' : 'Выключить звук'}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-all shadow-md"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>
    </header>
  );
};
