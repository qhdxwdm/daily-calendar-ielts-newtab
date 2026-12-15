export type SceneKey =
  | 'winter_fuji'
  | 'spring_kyoto'
  | 'alpine_dolomites'
  | 'summer_amalfi'
  | 'autumn_maple'
  | 'nordic_aurora'
  | 'iceland_basalt'
  | 'swiss_viaduct'
  | 'sahara_dunes'
  | 'scottish_glen'
  | 'patagonia_dawn'
  | 'kyoto_bamboo';

export interface WallpaperEntry {
  day: number;
  url: string;
  thumb: string;
  author: string;
  location: string;
  locationZh: string;
  theme: 'dark' | 'light';
  /** Local high-res generated image used if offline or remote CDN is unreachable */
  fallbackUrl: string;
  fallbackLocationZh: string;
  fallbackAuthor: string;
}

export interface QuoteEntry {
  day: number;
  en: string;
  zh: string;
  author: string;
}

export interface IeltsWordEntry {
  day: number;
  word: string;
  phonetic: string;
  pos: string;
  meaning: string;
  example: string;
  exampleZh: string;
}

export interface CalendarDateInfo {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  dayOfYear: number; // 1-365 (or 1-366 in leap years)
  totalDaysInYear: number; // 365 or 366
  /** 1-365 index into wallpapers/quotes/words datasets (maps Feb 29 -> Day 59) */
  contentDayIndex: number;
  monthEn: string;
  monthShortEn: string;
  monthZh: string;
  weekdayEn: string;
  weekdayZh: string;
  progressPercent: number;
  isoDate: string; // YYYY-MM-DD
}
