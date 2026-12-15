import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DailyCalendarCard } from './components/DailyCalendarCard';
import { ExtensionExportDrawer } from './components/ExtensionExportDrawer';
import { YearCalendarModal } from './components/YearCalendarModal';
import { IELTS_WORDS_2027 } from './data/ieltsWords';
import { QUOTES_2027 } from './data/quotes';
import { FALLBACK_WEB_IMAGE, WALLPAPERS_365 } from './data/wallpapers';
import {
  addDays,
  buildCalendarDateInfo,
  isSameLocalDate,
  resolveInitialDate,
} from './engine/dateEngine';
import {
  LoadedWallpaperResult,
  loadWallpaperWithCache,
  revokeUnusedBlobUrl,
  scheduleTomorrowPrefetchAndPrune,
} from './engine/imageLoader';
import { initSpeechEngine, SpeechAccent, stopSpeech } from './engine/speech';

export default function App() {
  const todayDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const [currentDate, setCurrentDate] = useState<Date>(() => resolveInitialDate());
  const [accent, setAccent] = useState<SpeechAccent>('en-GB');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isCardHidden, setIsCardHidden] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('calendar-card-hidden') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleCard = useCallback(() => {
    setIsCardHidden((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('calendar-card-hidden', String(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const dateInfo = useMemo(() => buildCalendarDateInfo(currentDate), [currentDate]);
  const wallpaper = WALLPAPERS_365[dateInfo.contentDayIndex - 1];
  const quote = QUOTES_2027[dateInfo.contentDayIndex - 1];
  const wordEntry = IELTS_WORDS_2027[dateInfo.contentDayIndex - 1];

  const [bgSrc, setBgSrc] = useState<string>(wallpaper.url);
  const [bgLoaded, setBgLoaded] = useState<boolean>(false);
  const [usedFallback, setUsedFallback] = useState<boolean>(false);
  const [lastLoadResult, setLastLoadResult] = useState<LoadedWallpaperResult | null>(null);
  const previousBlobRef = useRef<string | null>(null);

  useEffect(() => {
    initSpeechEngine();
    return () => stopSpeech();
  }, []);

  // Load daily unique wallpaper via Cache API + schedule idle prefetch for tomorrow
  useEffect(() => {
    let cancelled = false;
    setBgLoaded(false);
    setUsedFallback(false);

    void loadWallpaperWithCache(wallpaper).then((result) => {
      if (cancelled) {
        if (result.isBlobUrl) revokeUnusedBlobUrl(result.src);
        return;
      }
      const oldBlob = previousBlobRef.current;
      previousBlobRef.current = result.isBlobUrl ? result.src : null;
      setBgSrc(result.src);
      setUsedFallback(result.usedFallback);
      setLastLoadResult(result);
      if (oldBlob && oldBlob !== result.src) {
        setTimeout(() => revokeUnusedBlobUrl(oldBlob), 500);
      }
    });

    const cancelPrefetch = scheduleTomorrowPrefetchAndPrune(dateInfo.contentDayIndex);
    return () => {
      cancelled = true;
      cancelPrefetch();
    };
  }, [dateInfo.contentDayIndex, wallpaper]);

  // Sync ?date=YYYY-MM-DD smoothly in URL without reloading
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('date', dateInfo.isoDate);
    window.history.replaceState({}, '', url.toString());
  }, [dateInfo.isoDate]);

  const handlePrevDay = useCallback(() => {
    stopSpeech();
    setCurrentDate((d) => addDays(d, -1));
  }, []);

  const handleNextDay = useCallback(() => {
    stopSpeech();
    setCurrentDate((d) => addDays(d, 1));
  }, []);

  const handleResetToday = useCallback(() => {
    stopSpeech();
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  // Keyboard shortcuts: Left/Right arrows navigate days, Escape closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCalendarOpen(false);
        setIsExportOpen(false);
        return;
      }
      if (isCalendarOpen || isExportOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevDay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextDay();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        handleToggleCard();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextDay, handlePrevDay, handleToggleCard, isCalendarOpen, isExportOpen]);

  const isLightWallpaper = wallpaper.theme === 'light';
  const displayLocationZh = usedFallback ? wallpaper.fallbackLocationZh : wallpaper.locationZh;
  const displayAuthor = usedFallback ? wallpaper.fallbackAuthor : wallpaper.author;
  const isToday = isSameLocalDate(currentDate, todayDate);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-zinc-950 text-white">
      {/* Resilient styled atmospheric gradient backdrop beneath the photograph */}
      <div
        className="fixed inset-0 bg-gradient-to-br from-slate-900 via-zinc-900 to-zinc-950"
        aria-hidden="true"
      />

      {/* Full-bleed high-resolution daily photograph */}
      <img
        src={bgSrc}
        alt={`${displayLocationZh} — ${dateInfo.isoDate}`}
        referrerPolicy="no-referrer"
        onLoad={() => setBgLoaded(true)}
        onError={() => {
          if (bgSrc !== wallpaper.fallbackUrl) {
            setBgSrc(wallpaper.fallbackUrl);
            setUsedFallback(true);
          } else if (bgSrc !== FALLBACK_WEB_IMAGE) {
            setBgSrc(FALLBACK_WEB_IMAGE);
            setUsedFallback(true);
          }
          setBgLoaded(true);
        }}
        className={`fixed inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ease-out ${
          bgLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Theme-aware radial & linear contrast scrim — fades out in full-photo mode */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 transition-opacity duration-300 ${
          isCardHidden ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background: isLightWallpaper
            ? 'radial-gradient(circle at 26% 50%, rgba(9, 11, 16, 0.38), rgba(9, 11, 16, 0.64) 85%), linear-gradient(180deg, rgba(9, 11, 16, 0.28) 0%, rgba(9, 11, 16, 0.56) 100%)'
            : 'radial-gradient(circle at 26% 50%, rgba(9, 11, 16, 0.22), rgba(9, 11, 16, 0.56) 85%), linear-gradient(180deg, rgba(9, 11, 16, 0.20) 0%, rgba(9, 11, 16, 0.48) 100%)',
        }}
      />

      {/* Quiet Top-Right Utility Actions */}
      <div className="fixed right-5 top-5 sm:right-7 sm:top-6 z-20 flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleToggleCard}
          aria-pressed={isCardHidden}
          title={isCardHidden ? '显示日历卡片 (H)' : '隐藏日历卡片，查看完整照片 (H)'}
          className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-medium backdrop-blur-md transition-colors whitespace-nowrap shrink-0 ${
            isCardHidden
              ? 'border-white/30 bg-zinc-950/65 text-white hover:bg-zinc-950/80'
              : 'border-white/15 bg-zinc-950/42 text-white/88 hover:bg-zinc-950/65 hover:text-white'
          }`}
        >
          {isCardHidden ? (
            <>
              <Eye className="h-3.5 w-3.5 text-white/90" aria-hidden="true" />
              <span>显示日历</span>
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5 text-white/75" aria-hidden="true" />
              <span>纯净赏图</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setIsCalendarOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-zinc-950/42 px-4 text-xs font-medium text-white/88 backdrop-blur-md hover:bg-zinc-950/65 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <CalendarDays className="h-3.5 w-3.5 text-white/75" aria-hidden="true" />
          <span>全年日历</span>
        </button>

        <button
          type="button"
          onClick={() => setIsExportOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/92 px-4 text-xs font-semibold text-zinc-950 hover:bg-white transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>导出 Chrome 插件</span>
        </button>
      </div>

      {/* Main Focal Stage — Golden-ratio left-of-center on desktop, centered on narrow viewports */}
      <main
        aria-hidden={isCardHidden}
        className={`relative z-10 flex h-full w-full items-center justify-center lg:justify-start px-5 sm:px-8 lg:pl-[9vw] py-20 transition-all duration-300 ease-out ${
          isCardHidden ? 'pointer-events-none opacity-0 scale-[0.98]' : 'opacity-100 scale-100'
        }`}
      >
        <DailyCalendarCard
          dateInfo={dateInfo}
          quote={quote}
          wordEntry={wordEntry}
          accent={accent}
          onAccentChange={setAccent}
        />
      </main>

      {/* Subtle Bottom-Left Hint (Desktop) */}
      <div className="pointer-events-none fixed bottom-6 left-8 z-20 hidden lg:block text-xs text-white/45 drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)] select-none">
        方向键 ← / → 切换日期 · H 隐藏/显示卡片
      </div>

      {/* Bottom-Right Chinese Photo Credit & Day Stepper */}
      <footer className="fixed bottom-5 right-5 sm:bottom-6 sm:right-7 z-20 flex items-center gap-3.5 max-w-[calc(100vw-2.5rem)]">
        <div
          title={`${wallpaper.location} · ${displayAuthor}`}
          className="hidden sm:block max-w-[340px] md:max-w-[440px] truncate text-right text-xs text-white/80 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]"
        >
          <span>{displayLocationZh}</span>
          <span className="mx-1.5 text-white/40" aria-hidden="true">·</span>
          <span className="text-white/62">摄影：{displayAuthor}</span>
        </div>

        <div
          className="inline-flex items-center gap-0.5 rounded-xl border border-white/15 bg-zinc-950/45 p-1 backdrop-blur-md shrink-0"
          role="group"
          aria-label="日期切换"
        >
          <button
            type="button"
            onClick={handlePrevDay}
            aria-label="前一天"
            title="前一天 (←)"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/14 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleResetToday}
            disabled={isToday}
            title="回到今天"
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs text-white/80 hover:bg-white/14 hover:text-white disabled:opacity-45 disabled:hover:bg-transparent transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>今天</span>
          </button>

          <button
            type="button"
            onClick={handleNextDay}
            aria-label="后一天"
            title="后一天 (→)"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 hover:bg-white/14 hover:text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </footer>

      {/* Full-Year Calendar & Word Search Modal */}
      <YearCalendarModal
        isOpen={isCalendarOpen}
        currentDate={currentDate}
        todayDate={todayDate}
        onSelectDate={(date) => {
          stopSpeech();
          setCurrentDate(date);
        }}
        onClose={() => setIsCalendarOpen(false)}
      />

      {/* Chrome Extension MV3 Export & Verification Drawer */}
      <ExtensionExportDrawer
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        lastLoadResult={lastLoadResult}
        onJumpToDate={(date) => {
          stopSpeech();
          setCurrentDate(date);
        }}
      />
    </div>
  );
}
