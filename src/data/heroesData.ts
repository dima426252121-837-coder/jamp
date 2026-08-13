import { HeroData, HeroId } from '../types';

import ronaldoAvatar from '../assets/images/ronaldo_hero_avatar_1786605313487.jpg';
import messiAvatar from '../assets/images/messi_hero_avatar_1786605326407.jpg';

export const HEROES_DATA: Record<HeroId, HeroData> = {
  ronaldo: {
    id: 'ronaldo',
    name: 'Cristiano Ronaldo',
    nickname: 'CR7',
    number: 7,
    country: 'Португалия',
    flagEmoji: '🇵🇹',
    avatarUrl: ronaldoAvatar,
    themeColor: '#e11d48', // rose/red
    accentColor: '#f59e0b', // amber gold
    signatureMove: {
      name: 'SUI Rocket Shot',
      nameRu: 'Пушечный Удар SUI!',
      description: 'Super-charged Knuckleball trajectory with maximum velocity breaking through gloves',
      descriptionRu: 'Мощнейший бешеный шар с непредсказуемой траекторией, сбивающий перчатки вратаря!',
      color: '#f59e0b',
      icon: 'Zap'
    },
    stats: {
      power: 99,
      speed: 95,
      precision: 91,
      curve: 89,
      stamina: 97
    },
    kits: [
      {
        id: 'national',
        name: 'Сборная Португалии',
        teamName: 'Portugal National',
        colors: { primary: '#991b1b', secondary: '#15803d', accent: '#f59e0b' },
        description: 'Легендарная красно-зеленая форма капитана с золотым гербом'
      },
      {
        id: 'club',
        name: 'Аль-Наср Рияд',
        teamName: 'Al-Nassr',
        colors: { primary: '#facc15', secondary: '#1e40af', accent: '#38bdf8' },
        description: 'Ярко-желтый комплект со сливочно-синей отделкой'
      },
      {
        id: 'legend',
        name: 'Реал Мадрид Легенда',
        teamName: 'Real Madrid Class',
        colors: { primary: '#f8fafc', secondary: '#eab308', accent: '#1e293b' },
        description: 'Королевский белый комплект с золотыми полосами 4x Лиги Чемпионов'
      }
    ],
    trophies: {
      ballonDor: 5,
      championsLeague: 5,
      careerGoals: 910,
      international: 'Евро-2016 & Лига Наций'
    },
    quotes: [
      "Ваша любовь делает меня сильным, ваша ненависть делает меня неконтролируемым!",
      "Мечты — это не то, что ты видишь во сне. Это то, что не дает тебе спать!",
      "SUI! Я не иду за рекордами, рекорды идут за мной!"
    ],
    audioEvents: {
      suiSound: true
    }
  },
  messi: {
    id: 'messi',
    name: 'Lionel Messi',
    nickname: 'LM10',
    number: 10,
    country: 'Аргентина',
    flagEmoji: '🇦🇷',
    avatarUrl: messiAvatar,
    themeColor: '#0284c7', // sky blue
    accentColor: '#f59e0b', // gold
    signatureMove: {
      name: 'Ankara Magic Curve',
      nameRu: 'Магический Дриблинг & Крученый в Девятку',
      description: 'Hypnotic low-center dribble and mathematically flawless curved finesse shot',
      descriptionRu: 'Гипнотический филигранный дриблинг и филигранный крученый шар точно в дальний угол!',
      color: '#38bdf8',
      icon: 'Sparkles'
    },
    stats: {
      power: 88,
      speed: 96,
      precision: 99,
      curve: 99,
      stamina: 93
    },
    kits: [
      {
        id: 'national',
        name: 'Сборная Аргентины',
        teamName: 'Argentina National',
        colors: { primary: '#38bdf8', secondary: '#f8fafc', accent: '#f59e0b' },
        description: 'Небесно-голубые и белые полосы Чемпионов Мира 2022'
      },
      {
        id: 'club',
        name: 'Интер Майами',
        teamName: 'Inter Miami',
        colors: { primary: '#f472b6', secondary: '#0f172a', accent: '#fbbf24' },
        description: 'Стильная стильная розовая форма с черными деталями'
      },
      {
        id: 'legend',
        name: 'Барселона Классика',
        teamName: 'FC Barcelona Golden Era',
        colors: { primary: '#9f1239', secondary: '#1e3a8a', accent: '#f59e0b' },
        description: 'Легендарный блауграна комплект 6 трофеев за один сезон'
      }
    ],
    trophies: {
      ballonDor: 8,
      championsLeague: 4,
      careerGoals: 850,
      international: 'Чемпион Мира 2022 & 2x Кубок Америки'
    },
    quotes: [
      "Пришлось трудиться 17 лет и 114 дней, чтобы стать знаменитым за одну ночь.",
      "В футболе, как и в жизни, важнее всего получать удовольствие от каждого момента.",
      "Магия рождается тогда, когда ты забываешь про страх и отдаешься игре полностью!"
    ],
    audioEvents: {
      magicSound: true
    }
  }
};
