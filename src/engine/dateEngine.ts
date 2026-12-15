import { CalendarDateInfo } from '../types/calendar';

export const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const MONTHS_SHORT_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const MONTHS_ZH = [
  '一月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '十一月',
  '十二月',
];

export const WEEKDAYS_EN = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const WEEKDAYS_ZH = [
  '星期日',
  '星期一',
  '星期二',
  '星期三',
  '星期四',
  '星期五',
  '星期六',
];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month1Based: number): number {
  return new Date(year, month1Based, 0).getDate();
}

export function getTotalDaysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

/** Local-timezone day-of-year (1..365 or 1..366) */
export function getDayOfYear(date: Date): number {
  const year = date.getFullYear();
  const start = new Date(year, 0, 1);
  const current = new Date(year, date.getMonth(), date.getDate());
  const diffMs = current.getTime() - start.getTime();
  return Math.round(diffMs / 86400000) + 1;
}

/** Maps any calendar date cleanly to a 1..365 dataset index (Feb 29 -> Day 59 / Feb 28) */
export function getContentDayIndex(month1Based: number, day: number): number {
  const daysCommon = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const clampedDay = Math.min(day, daysCommon[month1Based - 1]);
  let total = clampedDay;
  for (let m = 0; m < month1Based - 1; m++) {
    total += daysCommon[m];
  }
  return Math.max(1, Math.min(365, total));
}

export function wrapContentDayIndex(dayIndex: number): number {
  const mod = (((dayIndex - 1) % 365) + 365) % 365;
  return mod + 1;
}

/** Builds complete CalendarDateInfo for any real local Date (e.g., 2026, 2027, etc.) */
export function buildCalendarDateInfo(date: Date): CalendarDateInfo {
  const year = date.getFullYear();
  const monthIndex = date.getMonth();
  const month = monthIndex + 1;
  const day = date.getDate();
  const localDate = new Date(year, monthIndex, day);
  const weekdayIdx = localDate.getDay();
  const dayOfYear = getDayOfYear(localDate);
  const totalDaysInYear = getTotalDaysInYear(year);
  const contentDayIndex = getContentDayIndex(month, day);

  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');

  return {
    year,
    month,
    day,
    dayOfYear,
    totalDaysInYear,
    contentDayIndex,
    monthEn: MONTHS_EN[monthIndex],
    monthShortEn: MONTHS_SHORT_EN[monthIndex],
    monthZh: MONTHS_ZH[monthIndex],
    weekdayEn: WEEKDAYS_EN[weekdayIdx],
    weekdayZh: WEEKDAYS_ZH[weekdayIdx],
    progressPercent: Math.round((dayOfYear / totalDaysInYear) * 100),
    isoDate: `${year}-${mm}-${dd}`,
  };
}

export function addDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

export function createLocalDate(year: number, month1Based: number, day: number): Date {
  const maxDay = getDaysInMonth(year, month1Based);
  return new Date(year, month1Based - 1, Math.min(day, maxDay));
}

export function getFirstWeekdayOfMonth(year: number, month1Based: number): number {
  return new Date(year, month1Based - 1, 1).getDay();
}

export function isSameLocalDate(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/**
 * Resolves the initial displayed date:
 * 1. If URL has ?date=YYYY-MM-DD, uses that exact valid local date.
 * 2. Otherwise uses the real system current date (e.g., today in 2026 or 2027).
 */
export function resolveInitialDate(
  searchString: string = typeof window !== 'undefined' ? window.location.search : '',
  now: Date = new Date()
): Date {
  const params = new URLSearchParams(searchString);
  const dateParam = params.get('date');

  if (dateParam) {
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(dateParam.trim());
    if (match) {
      const y = Number(match[1]);
      const m = Number(match[2]);
      const d = Number(match[3]);
      if (y >= 2000 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return createLocalDate(y, m, d);
      }
    }
  }

  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Formats current local time cleanly as HH:MM:SS */
export function formatLiveClock(date: Date): { hours: string; minutes: string; seconds: string } {
  return {
    hours: String(date.getHours()).padStart(2, '0'),
    minutes: String(date.getMinutes()).padStart(2, '0'),
    seconds: String(date.getSeconds()).padStart(2, '0'),
  };
}
