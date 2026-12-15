import { Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { formatLiveClock } from '../engine/dateEngine';
import { SpeechAccent, speakEnglishText } from '../engine/speech';
import { CalendarDateInfo, IeltsWordEntry, QuoteEntry } from '../types/calendar';

interface DailyCalendarCardProps {
  dateInfo: CalendarDateInfo;
  quote: QuoteEntry;
  wordEntry: IeltsWordEntry;
  accent: SpeechAccent;
  onAccentChange: (accent: SpeechAccent) => void;
}

export function DailyCalendarCard({
  dateInfo,
  quote,
  wordEntry,
  accent,
  onAccentChange,
}: DailyCalendarCardProps) {
  const [speakingTarget, setSpeakingTarget] = useState<'word' | 'example' | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const clock = formatLiveClock(now);

  const handleSpeakWord = () => {
    speakEnglishText(wordEntry.word, accent, {
      rate: 0.9,
      onStart: () => setSpeakingTarget('word'),
      onEnd: () => setSpeakingTarget(null),
    });
  };

  const handleSpeakExample = () => {
    speakEnglishText(wordEntry.example, accent, {
      rate: 0.96,
      onStart: () => setSpeakingTarget('example'),
      onEnd: () => setSpeakingTarget(null),
    });
  };

  const formattedDay = String(dateInfo.day).padStart(2, '0');

  return (
    <motion.article
      key={dateInfo.isoDate}
      initial={{ opacity: 0.78, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      aria-label={`${dateInfo.year}年${dateInfo.month}月${dateInfo.day}日 日历卡片`}
      className="w-full max-w-[508px] rounded-[22px] border border-white/15 bg-zinc-950/52 p-7 sm:p-8 shadow-[0_28px_72px_rgba(0,0,0,0.45)] backdrop-blur-xl"
    >
      {/* 1. Top Metadata Bar — real current year, month, and day progress */}
      <header>
        <div className="flex items-center justify-between gap-4 text-[13px] text-white/75 tracking-wide">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-semibold text-white tabular-nums">{dateInfo.year}</span>
            <span className="text-white/35" aria-hidden="true">·</span>
            <span>{dateInfo.monthEn}</span>
            <span className="text-white/35" aria-hidden="true">·</span>
            <span>{dateInfo.monthZh}</span>
          </div>
          <div className="font-mono text-[12px] text-white/70 tabular-nums whitespace-nowrap">
            Day {dateInfo.dayOfYear} / {dateInfo.totalDaysInYear}
          </div>
        </div>

        {/* Minimal 2px year progress track */}
        <div
          className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/15"
          role="progressbar"
          aria-valuenow={dateInfo.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${dateInfo.year} 年已过进度`}
        >
          <div
            className="h-full bg-white/85 transition-[width] duration-300 ease-out"
            style={{ width: `${dateInfo.progressPercent}%` }}
          />
        </div>
      </header>

      {/* 2. Core Visual Area — oversized Fraunces day numeral + bilingual weekday + live clock */}
      <section className="mt-6 flex items-end justify-between gap-4">
        <div className="flex items-end gap-5 sm:gap-6 min-w-0">
          <div
            className="font-display text-[72px] sm:text-[88px] leading-[0.88] font-normal tracking-[-0.04em] text-white tabular-nums select-none shrink-0"
            aria-label={`${dateInfo.day}日`}
          >
            {formattedDay}
          </div>
          <div className="pb-1 min-w-0">
            <p className="text-[19px] sm:text-[20px] font-semibold tracking-tight text-white leading-tight">
              {dateInfo.weekdayEn}
            </p>
            <p className="mt-0.5 text-[14.5px] text-white/80">
              {dateInfo.weekdayZh}
            </p>
            <p className="mt-1.5 text-[12px] text-white/55 tabular-nums whitespace-nowrap">
              {dateInfo.isoDate}
              <span className="mx-1.5 text-white/30" aria-hidden="true">·</span>
              进度 {dateInfo.progressPercent}%
            </p>
          </div>
        </div>

        {/* Refined live local clock */}
        <div className="pb-1 text-right shrink-0" aria-label="当前时间">
          <div className="font-mono text-[22px] sm:text-[25px] font-medium tracking-tight text-white/95 tabular-nums leading-none">
            <span>{clock.hours}</span>
            <span className="mx-[1px] text-white/45">:</span>
            <span>{clock.minutes}</span>
            <span className="ml-1 text-[13px] font-normal text-white/55">
              {clock.seconds}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-white/50">
            本地时间
          </p>
        </div>
      </section>

      <hr className="my-6 border-0 border-t border-white/12" />

      {/* 3. Daily Quote — bilingual editorial prose */}
      <section aria-label="每日励志语录">
        <p className="font-display text-[17px] leading-[1.55] font-normal text-white/95 [text-wrap:balance]">
          {quote.en}
        </p>
        <p className="mt-2 text-[14px] leading-[1.6] text-white/75">
          {quote.zh}
        </p>
        <p className="mt-2.5 text-[12px] text-white/50">
          — {quote.author}
        </p>
      </section>

      <hr className="my-6 border-0 border-t border-white/12" />

      {/* 4. Daily IELTS Core Word Module */}
      <section aria-label="每日雅思核心词汇">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSpeakWord}
            className="group inline-flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            title="点击朗读单词"
          >
            <span className="text-[26px] font-bold leading-none tracking-tight text-white group-hover:text-white/85 transition-colors">
              {wordEntry.word}
            </span>
            <span className="inline-flex items-center gap-1.5 translate-y-[2px]">
              <span className="font-mono text-[13px] leading-none text-white/62">
                {wordEntry.phonetic}
              </span>
              <Volume2
                className={`h-3.5 w-3.5 shrink-0 transition-all ${
                  speakingTarget === 'word'
                    ? 'text-amber-300 scale-110'
                    : 'text-white/50 group-hover:text-white'
                }`}
                aria-hidden="true"
              />
            </span>
          </button>

          {/* Compact UK / US accent segmented control */}
          <div
            className="inline-flex h-7 items-center rounded-lg border border-white/12 bg-white/[0.06] p-0.5 shrink-0"
            role="group"
            aria-label="发音口音选择"
          >
            <button
              type="button"
              onClick={() => onAccentChange('en-GB')}
              className={`inline-flex h-full items-center px-2 text-[11px] leading-none font-mono rounded-[6px] transition-colors whitespace-nowrap ${
                accent === 'en-GB'
                  ? 'bg-white/20 text-white font-semibold'
                  : 'text-white/55 hover:text-white/90'
              }`}
            >
              UK
            </button>
            <button
              type="button"
              onClick={() => onAccentChange('en-US')}
              className={`inline-flex h-full items-center px-2 text-[11px] leading-none font-mono rounded-[6px] transition-colors whitespace-nowrap ${
                accent === 'en-US'
                  ? 'bg-white/20 text-white font-semibold'
                  : 'text-white/55 hover:text-white/90'
              }`}
            >
              US
            </button>
          </div>
        </div>

        <p className="mt-2 text-[14.5px] leading-relaxed text-white/90">
          <span className="mr-2 font-mono text-[12px] text-white/60">{wordEntry.pos}</span>
          <span>{wordEntry.meaning}</span>
        </p>

        <div className="mt-3">
          <button
            type="button"
            onClick={handleSpeakExample}
            className="group flex items-start gap-2 text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            title="点击朗读整句例句"
          >
            <Volume2
              className={`mt-1 h-3.5 w-3.5 shrink-0 transition-colors ${
                speakingTarget === 'example'
                  ? 'text-amber-300'
                  : 'text-white/40 group-hover:text-white/85'
              }`}
              aria-hidden="true"
            />
            <span className="text-[13.5px] leading-[1.55] text-white/82 group-hover:text-white transition-colors">
              {wordEntry.example}
            </span>
          </button>
          <p className="mt-1 pl-[22px] text-[12.5px] leading-[1.55] text-white/58">
            {wordEntry.exampleZh}
          </p>
        </div>
      </section>
    </motion.article>
  );
}
