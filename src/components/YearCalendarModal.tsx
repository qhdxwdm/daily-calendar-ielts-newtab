import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { IELTS_WORDS_2027 } from '../data/ieltsWords';
import {
  buildCalendarDateInfo,
  createLocalDate,
  getContentDayIndex,
  getDaysInMonth,
  getFirstWeekdayOfMonth,
  isSameLocalDate,
  MONTHS_EN,
  MONTHS_ZH,
} from '../engine/dateEngine';

interface YearCalendarModalProps {
  isOpen: boolean;
  currentDate: Date;
  todayDate: Date;
  onSelectDate: (date: Date) => void;
  onClose: () => void;
}

const WEEKDAY_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];

export function YearCalendarModal({
  isOpen,
  currentDate,
  todayDate,
  onSelectDate,
  onClose,
}: YearCalendarModalProps) {
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedYear(currentDate.getFullYear());
      setSelectedMonth(currentDate.getMonth() + 1);
    }
  }, [isOpen, currentDate]);

  const selectableYears = useMemo(() => {
    const base = todayDate.getFullYear();
    return Array.from(new Set([base, base + 1, base + 2])).sort((a, b) => a - b);
  }, [todayDate]);

  const searchResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return IELTS_WORDS_2027.filter(
      (item) =>
        item.word.toLowerCase().includes(trimmed) ||
        item.meaning.includes(trimmed) ||
        String(item.day) === trimmed
    ).slice(0, 12);
  }, [query]);

  if (!isOpen) return null;

  const firstWeekday = getFirstWeekdayOfMonth(selectedYear, selectedMonth);
  const daysCount = getDaysInMonth(selectedYear, selectedMonth);
  const leadingBlanks = Array.from({ length: firstWeekday });
  const days = Array.from({ length: daysCount }, (_, i) => i + 1);

  const dayOfYearToDateInSelectedYear = (dayIndex1Based: number): Date => {
    // Convert 1..365 common-year index into month/day in selectedYear
    const daysCommon = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let rem = dayIndex1Based;
    let mIdx = 0;
    while (mIdx < 11 && rem > daysCommon[mIdx]) {
      rem -= daysCommon[mIdx];
      mIdx++;
    }
    return createLocalDate(selectedYear, mIdx + 1, rem);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="全年日历与词库检索"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[680px] max-h-[88vh] overflow-y-auto rounded-[20px] border border-white/15 bg-zinc-950/92 p-6 sm:p-7 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="font-display text-2xl font-normal tracking-tight tabular-nums">
                {selectedYear} 全年日历
              </h2>
              <p className="mt-0.5 text-xs text-white/55">
                点击任意日期跳转预览，或按雅思词汇检索 365 天内容
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              className="inline-flex items-center rounded-lg bg-white/10 p-0.5"
              role="group"
              aria-label="年份切换"
            >
              {selectableYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors tabular-nums ${
                    selectedYear === yr
                      ? 'bg-white text-zinc-950 font-semibold'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="关闭全年日历"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Search IELTS word / day number */}
        <div className="relative mt-5">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索雅思单词、中文释义或天数（如 resilient / 韧性 / 180）..."
            className="w-full rounded-xl border border-white/12 bg-white/[0.05] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:border-white/35 focus:outline-none"
          />
        </div>

        {query.trim() ? (
          <div className="mt-4 divide-y divide-white/10">
            {searchResults.length === 0 ? (
              <p className="py-8 text-center text-sm text-white/50">
                未找到匹配的日历词条
              </p>
            ) : (
              searchResults.map((entry) => {
                const targetDate = dayOfYearToDateInSelectedYear(entry.day);
                const info = buildCalendarDateInfo(targetDate);
                return (
                  <button
                    key={entry.day}
                    type="button"
                    onClick={() => {
                      onSelectDate(targetDate);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-4 py-3 px-2 text-left rounded-lg hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-semibold text-white">{entry.word}</span>
                        <span className="font-mono text-xs text-white/50">{entry.phonetic}</span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-white/65">
                        {entry.pos} {entry.meaning}
                      </p>
                    </div>
                    <div className="shrink-0 text-right font-mono text-xs text-white/55 tabular-nums">
                      <div>{info.isoDate}</div>
                      <div>Day {entry.day}</div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        ) : (
          <>
            {/* 12-Month Selector */}
            <div className="mt-5 grid grid-cols-4 sm:grid-cols-6 gap-1.5">
              {MONTHS_EN.map((mName, idx) => {
                const mNum = idx + 1;
                const active = selectedMonth === mNum;
                return (
                  <button
                    key={mName}
                    type="button"
                    onClick={() => setSelectedMonth(mNum)}
                    className={`rounded-lg py-2 px-2 text-xs transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-zinc-950 font-semibold'
                        : 'bg-white/[0.05] text-white/70 hover:bg-white/12 hover:text-white'
                    }`}
                  >
                    {MONTHS_ZH[idx]}
                  </button>
                );
              })}
            </div>

            {/* Month Grid */}
            <div className="mt-5">
              <div className="flex items-baseline justify-between mb-3">
                <h3 className="text-base font-medium text-white tabular-nums">
                  {MONTHS_EN[selectedMonth - 1]} {selectedYear}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onSelectDate(todayDate);
                    onClose();
                  }}
                  className="text-xs text-white/65 hover:text-white underline underline-offset-4 transition-colors"
                >
                  回到今天 ({buildCalendarDateInfo(todayDate).isoDate})
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-white/45 mb-2">
                {WEEKDAY_HEADERS.map((w) => (
                  <div key={w} className="py-1">
                    {w}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {leadingBlanks.map((_, i) => (
                  <div key={`blank-${i}`} aria-hidden="true" />
                ))}
                {days.map((d) => {
                  const cellDate = createLocalDate(selectedYear, selectedMonth, d);
                  const contentIdx = getContentDayIndex(selectedMonth, d);
                  const isSelected = isSameLocalDate(cellDate, currentDate);
                  const isToday = isSameLocalDate(cellDate, todayDate);
                  const word = IELTS_WORDS_2027[contentIdx - 1]?.word ?? '';

                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        onSelectDate(cellDate);
                        onClose();
                      }}
                      className={`group flex flex-col items-center justify-center rounded-xl py-2 px-1 transition-colors min-h-[54px] ${
                        isSelected
                          ? 'bg-white text-zinc-950'
                          : isToday
                            ? 'border border-white/45 bg-white/12 text-white'
                            : 'bg-white/[0.04] text-white/85 hover:bg-white/14'
                      }`}
                    >
                      <span className="text-sm font-semibold tabular-nums leading-none">
                        {d}
                      </span>
                      <span
                        className={`mt-1 max-w-full truncate px-1 text-[10px] ${
                          isSelected ? 'text-zinc-700' : 'text-white/45 group-hover:text-white/75'
                        }`}
                      >
                        {word}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
