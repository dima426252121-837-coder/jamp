import React from 'react';
import { HeroId, GameProgress } from '../types';
import { HEROES_DATA } from '../data/heroesData';
import { Trophy, Award, Flame, Quote, Star, Crown, Shield } from 'lucide-react';

interface TrophiesMuseumProps {
  selectedHero: HeroId;
  progress: GameProgress;
}

export const TrophiesMuseum: React.FC<TrophiesMuseumProps> = ({
  selectedHero,
  progress,
}) => {
  const hero = HEROES_DATA[selectedHero];

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-8 text-white font-sans">
      {/* Header Banner */}
      <div className="bg-black/40 border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-2xl text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-[11px] font-black uppercase tracking-widest mb-3">
          <Crown className="w-3.5 h-3.5 text-yellow-400" /> Зал Славы & Музей Трофеев
        </div>
        <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-wider text-white skew-x-[-12deg] italic">
          Легенда Футболa: <span className="text-yellow-400">{hero.name}</span>
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto mt-2">
          Исследуй путь величайшего футболиста планеты, его исторические награды и личные рекорды в этой игре!
        </p>
      </div>

      {/* Main Career Trophies Display */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-black/40 border border-white/10 rounded-2xl p-5 text-center shadow-xl relative overflow-hidden group backdrop-blur-md">
          <div className="w-12 h-12 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center mx-auto mb-3 text-2xl">
            🏆
          </div>
          <span className="text-3xl font-black text-yellow-400 font-mono block">
            {hero.trophies.ballonDor}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-1 block">
            Золотых Мячей (Ballon d'Or)
          </span>
        </div>

        <div className="bg-black/40 border border-white/10 rounded-2xl p-5 text-center shadow-xl relative overflow-hidden group backdrop-blur-md">
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center mx-auto mb-3 text-2xl">
            ⭐
          </div>
          <span className="text-3xl font-black text-sky-400 font-mono block">
            {hero.trophies.championsLeague}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-1 block">
            Кубков Лиги Чемпионов
          </span>
        </div>

        <div className="bg-black/40 border border-white/10 rounded-2xl p-5 text-center shadow-xl relative overflow-hidden group backdrop-blur-md">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto mb-3 text-2xl">
            ⚽
          </div>
          <span className="text-3xl font-black text-rose-400 font-mono block">
            {hero.trophies.careerGoals}+
          </span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-1 block">
            Голов за карьеру
          </span>
        </div>

        <div className="bg-black/40 border border-white/10 rounded-2xl p-5 text-center shadow-xl relative overflow-hidden group backdrop-blur-md">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-3 text-2xl">
            🥇
          </div>
          <span className="text-xs font-black text-emerald-400 block py-3">
            {hero.trophies.international}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-1 block">
            Награды Сборной
          </span>
        </div>
      </div>

      {/* In-Game Personal Player Milestones */}
      <div className="bg-black/40 border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-2xl space-y-4">
        <h2 className="text-base font-black text-yellow-400 uppercase tracking-widest flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-400" /> Твои Рекорды в Игре
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div className="bg-black/60 p-4 rounded-xl border border-white/10">
            <span className="text-2xl font-black text-yellow-400 font-mono block">
              {progress.totalGoals}
            </span>
            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider mt-1 block">
              Всего забито голов
            </span>
          </div>

          <div className="bg-black/60 p-4 rounded-xl border border-white/10">
            <span className="text-2xl font-black text-sky-400 font-mono block">
              {progress.highScoreDribble} м
            </span>
            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider mt-1 block">
              Рекорд Дриблинг Ранера
            </span>
          </div>

          <div className="bg-black/60 p-4 rounded-xl border border-white/10">
            <span className="text-2xl font-black text-emerald-400 font-mono block">
              {progress.unlockedEffects.length} / 3
            </span>
            <span className="text-[11px] text-zinc-400 font-bold uppercase tracking-wider mt-1 block">
              Куплено Огненных Бутс
            </span>
          </div>
        </div>
      </div>

      {/* Inspirational Quotes Carousel */}
      <div className="bg-black/40 border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-2xl text-center space-y-4">
        <Quote className="w-8 h-8 text-yellow-400 mx-auto opacity-60" />
        <h3 className="text-xs font-black uppercase text-yellow-400 tracking-widest">
          Цитаты Легенды {hero.nickname}
        </h3>
        <div className="space-y-3">
          {hero.quotes.map((quote, idx) => (
            <p key={idx} className="text-sm sm:text-base italic text-zinc-200 max-w-2xl mx-auto font-medium">
              "{quote}"
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};
