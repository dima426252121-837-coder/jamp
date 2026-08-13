import React, { useState } from 'react';
import { HeroId, KitId } from '../types';
import { HEROES_DATA } from '../data/heroesData';
import { audio } from '../utils/audio';
import { Zap, Sparkles, Check, Trophy, Flag, Shield, Flame, Play, Volume2 } from 'lucide-react';
import stadiumBg from '../assets/images/stadium_hero_bg_1786605337150.jpg';

interface HeroSelectProps {
  currentHero: HeroId;
  currentKit: KitId;
  onConfirmSelection: (heroId: HeroId, kitId: KitId) => void;
  onClose?: () => void;
}

export const HeroSelect: React.FC<HeroSelectProps> = ({
  currentHero,
  currentKit,
  onConfirmSelection,
  onClose,
}) => {
  const [selectedHero, setSelectedHero] = useState<HeroId>(currentHero);
  const [selectedKit, setSelectedKit] = useState<KitId>(currentKit);
  const [activeTab, setActiveTab] = useState<'stats' | 'kits' | 'bio'>('stats');

  const hero = HEROES_DATA[selectedHero];

  const handleHeroClick = (id: HeroId) => {
    setSelectedHero(id);
    // Default to national team kit when changing hero
    setSelectedKit('national');
    if (id === 'ronaldo') {
      audio.playSuiSound();
    } else {
      audio.playMagicChime();
    }
  };

  const handleKitClick = (kitId: KitId) => {
    setSelectedKit(kitId);
    audio.playKick(0.5);
  };

  const handleStartGame = () => {
    audio.playWhistle();
    onConfirmSelection(selectedHero, selectedKit);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white relative flex flex-col justify-between overflow-x-hidden selection:bg-amber-500 selection:text-slate-950">
      {/* Background Stadium Banner */}
      <div className="absolute inset-0 z-0 opacity-20 bg-cover bg-center pointer-events-none filter blur-[2px]" style={{ backgroundImage: `url(${stadiumBg})` }}>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/40" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 py-8 flex-1 flex flex-col justify-between">
        {/* Header Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3 shadow-lg">
            <Trophy className="w-4 h-4 text-amber-400" /> Выберите Главного Героя Игры
          </div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-amber-300 drop-shadow-sm">
            Роналду <span className="text-amber-400">VS</span> Месси
          </h1>
          <p className="text-slate-300 text-sm md:text-base max-w-2xl mx-auto mt-2 font-medium">
            Кто станет чемпионом твоей игры? Выбери легенду, настрой комплект формы и отправляйся покорять футбольный олимп!
          </p>
        </div>

        {/* Side by side Hero Selector Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-auto">
          {(['ronaldo', 'messi'] as HeroId[]).map((heroId) => {
            const h = HEROES_DATA[heroId];
            const isSelected = selectedHero === heroId;
            const isRonaldo = heroId === 'ronaldo';

            return (
              <div
                key={heroId}
                onClick={() => handleHeroClick(heroId)}
                id={`hero-card-${heroId}`}
                className={`group relative rounded-3xl p-6 transition-all duration-500 cursor-pointer border-2 overflow-hidden backdrop-blur-md ${
                  isSelected
                    ? isRonaldo
                      ? 'bg-gradient-to-b from-rose-950/80 via-slate-900/90 to-slate-950 border-rose-500 shadow-[0_0_40px_rgba(225,29,72,0.35)] scale-[1.01]'
                      : 'bg-gradient-to-b from-sky-950/80 via-slate-900/90 to-slate-950 border-sky-400 shadow-[0_0_40px_rgba(56,189,248,0.35)] scale-[1.01]'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                }`}
              >
                {/* Active selection badge */}
                {isSelected && (
                  <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-amber-400 text-slate-950 font-black text-xs px-3 py-1 rounded-full shadow-lg animate-bounce">
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>ВЫБРАН</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                  {/* Hero Portrait & Avatar */}
                  <div className="relative shrink-0">
                    <div
                      className={`w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-2 p-1 transition-all ${
                        isSelected
                          ? isRonaldo
                            ? 'border-rose-500 shadow-xl'
                            : 'border-sky-400 shadow-xl'
                          : 'border-slate-700'
                      }`}
                    >
                      <img
                        src={h.avatarUrl}
                        alt={h.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    {/* Country Flag */}
                    <div className="absolute -bottom-2 -right-2 bg-slate-900 border border-slate-700 rounded-xl px-2 py-1 text-base shadow-md">
                      {h.flagEmoji}
                    </div>
                  </div>

                  {/* Hero Main Info */}
                  <div className="flex-1 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                      <span
                        className={`font-mono text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                          isRonaldo
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                            : 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                        }`}
                      >
                        №{h.number} • {h.country}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center justify-center sm:justify-start gap-2">
                      {h.name}
                    </h2>
                    <p className="text-xs font-bold text-amber-400 mt-0.5">
                      "{h.nickname}" — {h.trophies.ballonDor}x Золотой Мяч
                    </p>

                    {/* Signature Skill Box */}
                    <div
                      className={`mt-4 p-3 rounded-2xl border text-xs text-left ${
                        isRonaldo
                          ? 'bg-rose-950/40 border-rose-800/50 text-rose-200'
                          : 'bg-sky-950/40 border-sky-800/50 text-sky-200'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-black uppercase text-amber-300 mb-1">
                        {isRonaldo ? <Zap className="w-4 h-4 text-amber-400" /> : <Sparkles className="w-4 h-4 text-sky-300" />}
                        <span>{h.signatureMove.nameRu}</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-300">
                        {h.signatureMove.descriptionRu}
                      </p>
                    </div>

                    {/* Quick Voice / Sound Soundcheck button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isRonaldo) audio.playSuiSound();
                        else audio.playMagicChime();
                      }}
                      id={`soundcheck-btn-${heroId}`}
                      className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-colors border border-slate-700"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isRonaldo ? 'Послушать "SUI!"' : 'Послушать «Магию»'}</span>
                    </button>
                  </div>
                </div>

                {/* Stat summary bar preview */}
                <div className="mt-6 pt-4 border-t border-slate-800/80 grid grid-cols-5 gap-2 text-center text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Сила</span>
                    <span className="font-bold text-rose-400">{h.stats.power}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Скорость</span>
                    <span className="font-bold text-amber-400">{h.stats.speed}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Точность</span>
                    <span className="font-bold text-emerald-400">{h.stats.precision}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Кручение</span>
                    <span className="font-bold text-sky-400">{h.stats.curve}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Физика</span>
                    <span className="font-bold text-purple-400">{h.stats.stamina}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Hero Customization & Detail Panel */}
        <div className="mt-6 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 backdrop-blur-md shadow-2xl">
          {/* Tabs: Stats / Kits / Bio */}
          <div className="flex items-center justify-between flex-wrap gap-4 mb-6 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-amber-400 uppercase tracking-wider">
                Настройки {hero.nickname}:
              </span>
            </div>

            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800">
              <button
                onClick={() => setActiveTab('stats')}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'stats'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Характеристики
              </button>
              <button
                onClick={() => setActiveTab('kits')}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'kits'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Форма ({hero.kits.length})
              </button>
              <button
                onClick={() => setActiveTab('bio')}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'bio'
                    ? 'bg-amber-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Достижения
              </button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'stats' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: 'Мощность Удара (Power)', value: hero.stats.power, color: 'bg-rose-500' },
                  { label: 'Скорость и Дриблинг (Speed)', value: hero.stats.speed, color: 'bg-amber-500' },
                  { label: 'Точность Прицеливания (Precision)', value: hero.stats.precision, color: 'bg-emerald-500' },
                  { label: 'Кручение Мяча (Curve)', value: hero.stats.curve, color: 'bg-sky-500' },
                  { label: 'Выносливость (Stamina)', value: hero.stats.stamina, color: 'bg-purple-500' },
                ].map((st) => (
                  <div key={st.label} className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                    <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                      <span className="text-slate-300">{st.label}</span>
                      <span className="font-mono text-amber-400">{st.value} / 100</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${st.color}`}
                        style={{ width: `${st.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'kits' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {hero.kits.map((kit) => {
                const isKitSelected = selectedKit === kit.id;
                return (
                  <button
                    key={kit.id}
                    onClick={() => handleKitClick(kit.id)}
                    className={`p-4 rounded-2xl border text-left transition-all relative ${
                      isKitSelected
                        ? 'bg-slate-800 border-amber-400 shadow-lg ring-1 ring-amber-400'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-sm text-white">{kit.name}</span>
                      <div className="flex items-center gap-1">
                        <span
                          className="w-4 h-4 rounded-full border border-slate-700 inline-block shadow-sm"
                          style={{ backgroundColor: kit.colors.primary }}
                        />
                        <span
                          className="w-4 h-4 rounded-full border border-slate-700 inline-block shadow-sm"
                          style={{ backgroundColor: kit.colors.secondary }}
                        />
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {kit.description}
                    </p>
                    {isKitSelected && (
                      <span className="absolute bottom-2 right-2 text-[10px] font-black text-amber-400 bg-amber-400/20 px-2 py-0.5 rounded border border-amber-400/40">
                        АКТИВНО
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'bio' && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <span className="text-amber-400 font-mono text-2xl font-black block">
                  {hero.trophies.ballonDor}
                </span>
                <span className="text-xs text-slate-400 font-bold uppercase mt-1 block">
                  Золотых Мячей
                </span>
              </div>
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <span className="text-sky-400 font-mono text-2xl font-black block">
                  {hero.trophies.championsLeague}
                </span>
                <span className="text-xs text-slate-400 font-bold uppercase mt-1 block">
                  Лиги Чемпионов
                </span>
              </div>
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <span className="text-rose-400 font-mono text-2xl font-black block">
                  {hero.trophies.careerGoals}+
                </span>
                <span className="text-xs text-slate-400 font-bold uppercase mt-1 block">
                  Голов за карьеру
                </span>
              </div>
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <span className="text-emerald-400 font-mono text-xs font-black block py-2">
                  {hero.trophies.international}
                </span>
                <span className="text-xs text-slate-400 font-bold uppercase mt-1 block">
                  Трофеи Сборной
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Start Button */}
        <div className="mt-8 text-center pb-6">
          <button
            onClick={handleStartGame}
            id="start-game-confirm-btn"
            className="group relative inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-lg md:text-xl uppercase tracking-wider shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:shadow-[0_0_50px_rgba(245,158,11,0.8)] transition-all transform hover:scale-105 active:scale-95"
          >
            <Play className="w-6 h-6 fill-slate-950" />
            <span>Играть за {hero.nickname}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
