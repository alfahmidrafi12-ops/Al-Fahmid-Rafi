export enum GamePhase {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
}

export enum CameraMode {
  CHASE = 'CHASE',
  ACTION = 'ACTION',
  DRIVER = 'DRIVER',
  FRONT = 'FRONT',
}


export type DriverId = 'kader' | 'ishrak';

export interface DriverProfile {
  id: DriverId;
  nameBn: string;
  subtitleBn: string;
  perkBn: string;
  avatarUrl?: string;
  panjabiColor: number;
  vestColor: number;
  hasSunglasses: boolean;
  hasBeard: boolean;
  topSpeedBonus: number;
  steerResponseBonus: number;
  bellRadiusBonus: number;
}

export const DRIVER_PROFILES: Record<DriverId, DriverProfile> = {
  kader: {
    id: 'kader',
    nameBn: 'ওবায়দুল কাদের',
    subtitleBn: 'সাদা পাঞ্জাবি, মুজিব কোট ও কালো চশমা',
    perkBn: 'ভিআইপি বেল শকওয়েভ (+৩০% রেঞ্জ)',
    avatarUrl: `${import.meta.env.BASE_URL}assets/aistudio/WhatsApp_Image_2026-10-25_at_1.33.47_PM_72f9cad8.jpeg`,
    panjabiColor: 0xf8fafc,
    vestColor: 0x1e293b,
    hasSunglasses: true,
    hasBeard: false,
    topSpeedBonus: 1.0,
    steerResponseBonus: 1.0,
    bellRadiusBonus: 1.35,
  },
  ishrak: {
    id: 'ishrak',
    nameBn: 'ইশরাক',
    subtitleBn: 'গাঢ় নীল পাঞ্জাবি ও আধুনিক ড্রিফট লুক',
    perkBn: 'টার্বো স্পিড ও শার্প ড্রিফট (+১৫%)',
    panjabiColor: 0x1d4ed8,
    vestColor: 0x0f172a,
    hasSunglasses: false,
    hasBeard: true,
    topSpeedBonus: 1.15,
    steerResponseBonus: 1.2,
    bellRadiusBonus: 1.0,
  },
};

export type SignalColor = 'RED' | 'YELLOW' | 'GREEN';
export type TrafficLightState = SignalColor | 'NONE';
export type WeatherType = 'SUNNY' | 'CLOUDY' | 'RAINY' | 'GOLDEN' | 'NIGHT';
export type AnimatedVendorKind = 'fuchka' | 'chanachur' | 'singara' | 'kettle_cha';

export const WEATHER_LABELS_BN: Record<
  WeatherType,
  { nameBn: string; shortBn: string; descBn: string }
> = {
  SUNNY: {
    nameBn: 'রোদ্রোজ্জ্বল ঢাকা',
    shortBn: 'রোদ',
    descBn: 'ঝকঝকে রোদ ও সর্বোচ্চ গ্রিপ',
  },
  CLOUDY: {
    nameBn: 'মেঘলা বর্ষা আকাশ',
    shortBn: 'মেঘলা',
    descBn: 'হালকা ভেজা রাস্তা ও মেঘ',
  },
  RAINY: {
    nameBn: 'ঢাকার ঝুম বৃষ্টি',
    shortBn: 'বৃষ্টি',
    descBn: 'পিচ্ছিল রাস্তা — সাবধানে ড্রিফট',
  },
  GOLDEN: {
    nameBn: 'সোনালি বিকেল',
    shortBn: 'বিকেল',
    descBn: 'গোধূলি আলো ও শান্ত বাতাস',
  },
  NIGHT: {
    nameBn: 'নিশি ঢাকা রাত',
    shortBn: 'রাত',
    descBn: 'সড়কবাতির উষ্ণ আলো ও জোনাকি রাতের আবহ',
  },
};

export interface TrafficSignalHudInfo {
  state: TrafficLightState;
  secondsRemaining: number;
  distanceToStopLine: number;
  crossingNameBn: string;
}

export interface BreakingNewsItem {
  id: number;
  category: 'ACCIDENT' | 'MOB_CHASE' | 'CHAOS';
  headlineBn: string;
  tickerBn: string;
  locationBn: string;
}

export type StallCategory = 'veggie' | 'flower' | 'chai' | 'vendor';

export interface ReplayHighlightHudInfo {
  active: boolean;
  clipIndex: number;
  totalClips: number;
  stallCategory: StallCategory;
  combo: number;
  earned: number;
  districtNameBn: string;
  progressRatio: number;
  impactReached: boolean;
  isFatalCrash?: boolean;
  crashCauseBn?: string;
}

export interface HudSnapshot {
  money: number;
  highScore: number;
  health: number;
  wantedLevel: number;
  speedKmh: number;
  combo: number;
  comboTimerRatio: number;
  stallsSmashed: number;
  distanceMeters: number;
  bellCooldownRatio: number;
  turboRemainingRatio: number;
  invincibleRemainingRatio: number;
  jhalMuriRemainingRatio: number;
  activeMobCount: number;
  trafficCount: number;
  weather: WeatherType;
  autoWeather: boolean;
  roadGrip: number;
  trafficSignal?: TrafficSignalHudInfo;
  breakingNews?: BreakingNewsItem;
  gridlockActive: boolean;
  replayHighlightsCount: number;
  replay?: ReplayHighlightHudInfo;
}

export interface ScreenPopup {
  id: number;
  text: string;
  subtext?: string;
  tone: 'cash' | 'heal' | 'turbo' | 'warning' | 'bell' | 'veggie';
  xPercent: number;
  yPercent: number;
}

export interface InputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
}
