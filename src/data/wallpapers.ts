import { SceneKey, WallpaperEntry } from '../types/calendar';
import rawWallpapers from './wallpapers365.json';

interface RawWikiWallpaper {
  day: number;
  url: string;
  thumb: string;
  author: string;
  location: string;
  locationZh: string;
  theme: string;
}

export const LOCAL_FALLBACK_SCENES: Record<
  SceneKey,
  {
    webUrl: string;
    locationZh: string;
    author: string;
    theme: 'dark' | 'light';
  }
> = {
  winter_fuji: {
    webUrl: '/src/assets/images/winter_fuji_dawn_1797325379112.jpg',
    locationZh: '日本 · 富士山河口湖冬日破晓',
    author: 'Kenji Takahashi',
    theme: 'dark',
  },
  spring_kyoto: {
    webUrl: '/src/assets/images/spring_kyoto_mist_1797325378307.jpg',
    locationZh: '日本 · 京都岚山晨雾樱林',
    author: 'Yuki Morita',
    theme: 'light',
  },
  alpine_dolomites: {
    webUrl: '/src/assets/images/alpine_dolomites_lake_1797325379179.jpg',
    locationZh: '意大利 · 多洛米蒂布莱耶斯湖',
    author: 'Matteo Bellini',
    theme: 'dark',
  },
  summer_amalfi: {
    webUrl: '/src/assets/images/summer_amalfi_coast_1797325380128.jpg',
    locationZh: '地中海 · 悬崖海湾日落',
    author: 'Clara Navarro',
    theme: 'light',
  },
  autumn_maple: {
    webUrl: '/src/assets/images/autumn_maple_valley_1797325385814.jpg',
    locationZh: '日本 · 日光溪谷红叶秋色',
    author: 'Takumi Hayashi',
    theme: 'dark',
  },
  nordic_aurora: {
    webUrl: '/src/assets/images/nordic_aurora_fjord_1797325388315.jpg',
    locationZh: '挪威 · 罗弗敦群岛极光峡湾',
    author: 'Henrik Solberg',
    theme: 'dark',
  },
  iceland_basalt: {
    webUrl: '/src/assets/images/iceland_basalt_coast_1797331890835.jpg',
    locationZh: '冰岛 · 雷尼斯黑沙滩玄武岩海崖',
    author: 'Einar Sigurdsson',
    theme: 'dark',
  },
  swiss_viaduct: {
    webUrl: '/src/assets/images/swiss_viaduct_snow_1797331891637.jpg',
    locationZh: '瑞士 · 格劳宾登雪谷石拱铁路桥',
    author: 'Lukas Meier',
    theme: 'light',
  },
  sahara_dunes: {
    webUrl: '/src/assets/images/sahara_dunes_dusk_1797331891453.jpg',
    locationZh: '摩洛哥 · 撒哈拉梅尔祖卡暮色沙丘',
    author: 'Amine Benali',
    theme: 'dark',
  },
  scottish_glen: {
    webUrl: '/src/assets/images/scottish_highlands_glen_1797331892039.jpg',
    locationZh: '苏格兰 · 格伦科高地雨后山谷',
    author: 'Callum Fraser',
    theme: 'dark',
  },
  patagonia_dawn: {
    webUrl: '/src/assets/images/patagonia_granite_dawn_1797331890957.jpg',
    locationZh: '阿根廷 · 巴塔哥尼亚菲茨罗伊晨光',
    author: 'Mateo Alvarez',
    theme: 'dark',
  },
  kyoto_bamboo: {
    webUrl: '/src/assets/images/kyoto_bamboo_rain_1797331892915.jpg',
    locationZh: '日本 · 京都岚山雨中竹林小径',
    author: 'Haruka Sato',
    theme: 'dark',
  },
};

const FALLBACK_KEYS = Object.keys(LOCAL_FALLBACK_SCENES) as SceneKey[];
export const FALLBACK_WEB_IMAGE = LOCAL_FALLBACK_SCENES.winter_fuji.webUrl;

const typedRaw = rawWallpapers as RawWikiWallpaper[];

export const WALLPAPERS_365: WallpaperEntry[] = typedRaw.map((item, idx) => {
  const fbKey = FALLBACK_KEYS[idx % FALLBACK_KEYS.length];
  const fb = LOCAL_FALLBACK_SCENES[fbKey];
  return {
    day: item.day,
    url: item.url,
    thumb: item.thumb,
    author: item.author,
    location: item.location,
    locationZh: item.locationZh,
    theme: item.theme === 'light' ? 'light' : 'dark',
    fallbackUrl: fb.webUrl,
    fallbackLocationZh: fb.locationZh,
    fallbackAuthor: fb.author,
  };
});

/** Produces the JSON schema for Chrome Extension data/wallpapers.json */
export function buildExtensionWallpapersJson(
  customOverride?: Array<{
    day: number;
    url: string;
    thumb: string;
    author: string;
    location: string;
    locationZh?: string;
    theme: 'dark' | 'light';
  }>
) {
  if (customOverride && customOverride.length === 365) {
    return customOverride;
  }
  return WALLPAPERS_365.map((item) => ({
    day: item.day,
    url: item.url,
    thumb: item.thumb,
    author: item.author,
    location: item.location,
    locationZh: item.locationZh,
    theme: item.theme,
  }));
}
