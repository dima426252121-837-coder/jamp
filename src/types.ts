export type HeroId = 'ronaldo' | 'messi';

export type GameMode = 'select' | 'penalty' | 'dribble' | 'upgrades' | 'trophies';

export type KitId = 'national' | 'club' | 'legend';

export interface HeroStats {
  power: number;     // 0-100
  speed: number;     // 0-100
  precision: number; // 0-100
  curve: number;     // 0-100
  stamina: number;   // 0-100
}

export interface KitOption {
  id: KitId;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  teamName: string;
  description: string;
  badgeUrl?: string;
}

export interface HeroData {
  id: HeroId;
  name: string;
  nickname: string;
  number: number;
  country: string;
  flagEmoji: string;
  avatarUrl: string;
  signatureMove: {
    name: string;
    nameRu: string;
    description: string;
    descriptionRu: string;
    color: string;
    icon: string;
  };
  stats: HeroStats;
  kits: KitOption[];
  trophies: {
    ballonDor: number;
    championsLeague: number;
    careerGoals: number;
    international: string;
  };
  quotes: string[];
  audioEvents: {
    suiSound?: boolean;
    magicSound?: boolean;
  };
  themeColor: string;
  accentColor: string;
}

export interface GameProgress {
  selectedHero: HeroId;
  selectedKit: KitId;
  goldenBalls: number;
  totalGoals: number;
  highScorePenalty: number;
  highScoreDribble: number;
  unlockedEffects: string[];
  upgrades: {
    powerBonus: number;
    precisionBonus: number;
    speedBonus: number;
    curveBonus: number;
  };
}

export interface MatchCommentary {
  id: string;
  text: string;
  timestamp: string;
  source?: 'gemini' | 'standard' | 'fallback';
  type?: 'goal' | 'super' | 'miss' | 'dribble';
}
