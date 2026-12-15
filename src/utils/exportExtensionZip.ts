import JSZip from 'jszip';
import { IELTS_WORDS_2027 } from '../data/ieltsWords';
import { QUOTES_2027 } from '../data/quotes';
import { buildExtensionWallpapersJson, FALLBACK_WEB_IMAGE } from '../data/wallpapers';

const MANIFEST_JSON = {
  manifest_version: 3,
  name: 'Daily Calendar & IELTS',
  version: '1.1.0',
  description:
    '每日单日日历新标签页：365天不重样高清壁纸、实时时钟、每日励志语录与雅思核心词汇。',
  chrome_url_overrides: {
    newtab: 'newtab.html',
  },
  icons: {
    '16': 'assets/icons/icon16.png',
    '48': 'assets/icons/icon48.png',
    '128': 'assets/icons/icon128.png',
  },
};

const NEWTAB_HTML = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Daily Calendar &amp; IELTS — 每日日历</title>
    <link rel="stylesheet" href="css/reset.css" />
    <link rel="stylesheet" href="css/style.css" />
  </head>
  <body>
    <div id="bg-layer" class="bg-layer" aria-hidden="true"></div>
    <div id="scrim-layer" class="scrim-layer" aria-hidden="true"></div>

    <main class="stage">
      <article class="calendar-card" aria-label="每日日历与雅思词卡">
        <header class="card-meta">
          <div class="meta-line">
            <span id="meta-year">2026</span>
            <span class="sep" aria-hidden="true">·</span>
            <span id="meta-month">January</span>
            <span class="sep" aria-hidden="true">·</span>
            <span id="meta-month-zh">一月</span>
            <span class="meta-spacer"></span>
            <span id="meta-day-progress" class="mono">Day 1 / 365</span>
          </div>
          <div class="progress-track" aria-hidden="true">
            <div id="progress-fill" class="progress-fill"></div>
          </div>
        </header>

        <section class="date-hero">
          <div class="date-hero-left">
            <div id="hero-day" class="hero-day">01</div>
            <div class="hero-weekday">
              <div id="weekday-en" class="weekday-en">Monday</div>
              <div id="weekday-zh" class="weekday-zh">星期一</div>
              <div id="date-sub" class="date-sub">2026-01-01 · 进度 0%</div>
            </div>
          </div>
          <div class="live-clock" aria-label="当前时间">
            <div class="clock-digits mono">
              <span id="clock-hm">00:00</span><span id="clock-sec" class="clock-sec">00</span>
            </div>
            <div class="clock-label">本地时间</div>
          </div>
        </section>

        <hr class="hairline" />

        <section class="quote-section" aria-label="每日励志语录">
          <p id="quote-en" class="quote-en"></p>
          <p id="quote-zh" class="quote-zh"></p>
          <p id="quote-author" class="quote-author"></p>
        </section>

        <hr class="hairline" />

        <section class="ielts-section" aria-label="每日雅思核心词">
          <div class="word-header">
            <div class="word-title-wrap">
              <button id="btn-speak-word" class="word-trigger" type="button" title="朗读单词">
                <span id="ielts-word" class="ielts-word"></span>
                <span class="phonetic-wrap">
                  <span id="ielts-phonetic" class="ielts-phonetic"></span>
                  <span class="speaker-glyph" aria-hidden="true">🔊</span>
                </span>
              </button>
            </div>
            <div class="accent-switch" role="group" aria-label="口音切换">
              <button id="btn-accent-gb" type="button" class="accent-btn active" data-accent="en-GB">UK</button>
              <button id="btn-accent-us" type="button" class="accent-btn" data-accent="en-US">US</button>
            </div>
          </div>

          <p class="word-meaning">
            <span id="ielts-pos" class="ielts-pos"></span>
            <span id="ielts-meaning"></span>
          </p>

          <div class="example-block">
            <button id="btn-speak-example" class="example-trigger" type="button" title="朗读例句">
              <span id="ielts-example" class="example-en"></span>
            </button>
            <p id="ielts-example-zh" class="example-zh"></p>
          </div>
        </section>
      </article>
    </main>

    <footer class="corner-bar">
      <div id="photo-credit" class="photo-credit"></div>
      <div class="day-controls">
        <button id="btn-toggle-card" type="button" class="ctrl-btn ctrl-toggle" aria-pressed="false" title="隐藏日历卡片，查看完整照片 (H)">纯净赏图</button>
        <span class="ctrl-divider" aria-hidden="true"></span>
        <button id="btn-prev" type="button" class="ctrl-btn" aria-label="前一天">←</button>
        <button id="btn-today" type="button" class="ctrl-btn ctrl-today" aria-label="回到今天">今天</button>
        <button id="btn-next" type="button" class="ctrl-btn" aria-label="后一天">→</button>
      </div>
    </footer>

    <script type="module" src="js/main.js"></script>
  </body>
</html>
`;

const RESET_CSS = `*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}

button {
  font: inherit;
  color: inherit;
  background: none;
  border: none;
  cursor: pointer;
}
`;

const STYLE_CSS = `:root {
  --font-serif: "Georgia", "Times New Roman", serif;
  --font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Segoe UI", sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
}

body {
  font-family: var(--font-sans);
  background: #09090b;
  color: #fafafa;
  position: relative;
}

.bg-layer {
  position: fixed;
  inset: 0;
  background-size: cover;
  background-position: center;
  background-color: #111318;
  opacity: 0;
  transition: opacity 420ms cubic-bezier(0.16, 1, 0.3, 1);
  z-index: 0;
}

.bg-layer.is-ready {
  opacity: 1;
}

.scrim-layer {
  position: fixed;
  inset: 0;
  z-index: 1;
  background:
    radial-gradient(circle at 28% 50%, rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.56) 85%),
    linear-gradient(180deg, rgba(0, 0, 0, 0.24) 0%, rgba(0, 0, 0, 0.48) 100%);
  transition: background 300ms ease, opacity 300ms ease;
}

body[data-theme="light"] .scrim-layer {
  background:
    radial-gradient(circle at 28% 50%, rgba(0, 0, 0, 0.36), rgba(0, 0, 0, 0.62) 85%),
    linear-gradient(180deg, rgba(0, 0, 0, 0.32) 0%, rgba(0, 0, 0, 0.56) 100%);
}

body.card-hidden .scrim-layer {
  opacity: 0;
}

.stage {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 28px;
  transition: opacity 280ms ease, transform 280ms ease;
}

body.card-hidden .stage {
  opacity: 0;
  transform: scale(0.98);
  pointer-events: none;
}

@media (min-width: 1024px) {
  .stage {
    padding-left: 9vw;
  }
}

.calendar-card {
  width: 100%;
  max-width: 508px;
  padding: 32px 34px;
  border-radius: 22px;
  background: rgba(12, 14, 18, 0.52);
  backdrop-filter: blur(20px) saturate(130%);
  -webkit-backdrop-filter: blur(20px) saturate(130%);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 28px 64px rgba(0, 0, 0, 0.42);
}

.meta-line {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.78);
  letter-spacing: 0.01em;
}

.meta-spacer {
  flex: 1;
}

.sep {
  opacity: 0.45;
}

.mono {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.progress-track {
  margin-top: 12px;
  height: 2px;
  width: 100%;
  background: rgba(255, 255, 255, 0.14);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  width: 0%;
  background: rgba(255, 255, 255, 0.85);
  transition: width 260ms ease;
}

.date-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-top: 22px;
}

.date-hero-left {
  display: flex;
  align-items: flex-end;
  gap: 22px;
}

.hero-day {
  font-family: var(--font-serif);
  font-size: clamp(66px, 8vw, 88px);
  line-height: 0.9;
  font-weight: 400;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
}

.hero-weekday {
  padding-bottom: 4px;
}

.weekday-en {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.weekday-zh {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.82);
  margin-top: 2px;
}

.date-sub {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.58);
  margin-top: 6px;
  font-variant-numeric: tabular-nums;
}

.live-clock {
  text-align: right;
  padding-bottom: 4px;
  flex-shrink: 0;
}

.clock-digits {
  font-size: 24px;
  font-weight: 500;
  line-height: 1;
  color: rgba(255, 255, 255, 0.95);
}

.clock-sec {
  font-size: 13px;
  font-weight: 400;
  margin-left: 4px;
  color: rgba(255, 255, 255, 0.55);
}

.clock-label {
  margin-top: 6px;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
}

.hairline {
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.13);
  margin: 24px 0;
}

.quote-en {
  font-family: var(--font-serif);
  font-size: 17px;
  line-height: 1.52;
  color: rgba(255, 255, 255, 0.96);
}

.quote-zh {
  font-size: 14px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.78);
  margin-top: 8px;
}

.quote-author {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.56);
  margin-top: 10px;
}

.word-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.word-trigger {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  text-align: left;
  transition: opacity 150ms ease;
}

.word-trigger:hover {
  opacity: 0.82;
}

.ielts-word {
  font-size: 26px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.phonetic-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transform: translateY(2px);
}

.ielts-phonetic {
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.65);
}

.speaker-glyph {
  font-size: 13px;
  line-height: 1;
  opacity: 0.72;
}

.accent-switch {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 2px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}

.accent-btn {
  display: inline-flex;
  align-items: center;
  height: 100%;
  padding: 0 8px;
  font-size: 11px;
  line-height: 1;
  font-family: var(--font-mono);
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.58);
  transition: background 150ms ease, color 150ms ease;
}

.accent-btn.active {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  font-weight: 600;
}

.word-meaning {
  margin-top: 8px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
}

.ielts-pos {
  font-family: var(--font-mono);
  font-size: 12px;
  color: rgba(255, 255, 255, 0.62);
  margin-right: 8px;
}

.example-block {
  margin-top: 12px;
}

.example-trigger {
  display: block;
  text-align: left;
  font-size: 13.5px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.84);
  transition: color 150ms ease;
}

.example-trigger:hover {
  color: #ffffff;
}

.example-zh {
  margin-top: 4px;
  font-size: 12.5px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.62);
}

.corner-bar {
  position: fixed;
  right: 28px;
  bottom: 24px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 16px;
}

.photo-credit {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.78);
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.65);
}

.day-controls {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  background: rgba(12, 14, 18, 0.45);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.ctrl-btn {
  min-width: 32px;
  height: 30px;
  padding: 0 8px;
  border-radius: 7px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
  transition: background 150ms ease;
}

.ctrl-btn:hover {
  background: rgba(255, 255, 255, 0.14);
}

.ctrl-divider {
  width: 1px;
  height: 14px;
  background: rgba(255, 255, 255, 0.18);
  margin: 0 2px;
}

.ctrl-toggle[aria-pressed="true"] {
  background: rgba(255, 255, 255, 0.9);
  color: #09090b;
  font-weight: 600;
}
`;

const EXT_DATE_ENGINE_JS = `const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const MONTHS_ZH = [
  '一月', '二月', '三月', '四月', '五月', '六月',
  '七月', '八月', '九月', '十月', '十一月', '十二月'
];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const DAYS_COMMON = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function wrapContentDayIndex(idx) {
  return (((idx - 1) % 365) + 365) % 365 + 1;
}

export function getContentDayIndex(month1Based, day) {
  const clamped = Math.min(day, DAYS_COMMON[month1Based - 1]);
  let total = clamped;
  for (let m = 0; m < month1Based - 1; m++) total += DAYS_COMMON[m];
  return Math.max(1, Math.min(365, total));
}

export function addDays(date, delta) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

export function buildCalendarDateInfo(date) {
  const year = date.getFullYear();
  const monthIdx = date.getMonth();
  const month = monthIdx + 1;
  const day = date.getDate();
  const localDate = new Date(year, monthIdx, day);
  const start = new Date(year, 0, 1);
  const dayOfYear = Math.round((localDate.getTime() - start.getTime()) / 86400000) + 1;
  const totalDaysInYear = isLeapYear(year) ? 366 : 365;
  const weekdayIdx = localDate.getDay();

  return {
    year,
    month,
    day,
    dayOfYear,
    totalDaysInYear,
    contentDayIndex: getContentDayIndex(month, day),
    monthEn: MONTHS_EN[monthIdx],
    monthZh: MONTHS_ZH[monthIdx],
    weekdayEn: WEEKDAYS_EN[weekdayIdx],
    weekdayZh: WEEKDAYS_ZH[weekdayIdx],
    progressPercent: Math.round((dayOfYear / totalDaysInYear) * 100),
    isoDate: \`\${year}-\${String(month).padStart(2, '0')}-\${String(day).padStart(2, '0')}\`
  };
}

export function resolveInitialDate(searchString = window.location.search, now = new Date()) {
  const params = new URLSearchParams(searchString);
  const dateParam = params.get('date');
  if (dateParam) {
    const match = /^(\\d{4})-(\\d{1,2})-(\\d{1,2})$/.exec(dateParam.trim());
    if (match) {
      const y = Number(match[1]);
      const m = Number(match[2]);
      const d = Number(match[3]);
      if (y >= 2000 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        const maxD = new Date(y, m, 0).getDate();
        return new Date(y, m - 1, Math.min(d, maxD));
      }
    }
  }
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}
`;

const EXT_IMAGE_LOADER_JS = `import { wrapContentDayIndex } from './dateEngine.js';

const CACHE_NAME = 'wallpaper-cache-v1';
const FALLBACK_URL = 'assets/fallback-bg.webp';
let lastBlobUrl = null;

function toAbsoluteUrl(url) {
  return new URL(url, window.location.href).href;
}

export async function loadWallpaper(entry) {
  const targetUrl = toAbsoluteUrl(entry.url);
  if (lastBlobUrl) {
    URL.revokeObjectURL(lastBlobUrl);
    lastBlobUrl = null;
  }

  try {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(targetUrl);
    if (cached && cached.ok) {
      const blob = await cached.blob();
      lastBlobUrl = URL.createObjectURL(blob);
      return lastBlobUrl;
    }

    const resp = await fetch(targetUrl, { mode: 'cors' });
    if (!resp.ok) throw new Error('Fetch failed');
    await cache.put(targetUrl, resp.clone());
    const blob = await resp.blob();
    lastBlobUrl = URL.createObjectURL(blob);
    return lastBlobUrl;
  } catch {
    return FALLBACK_URL;
  }
}

export function schedulePrefetchAndPrune(contentDayIndex, wallpapers) {
  const task = async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const nextDay = wrapContentDayIndex(contentDayIndex + 1);
      const nextEntry = wallpapers[nextDay - 1];
      if (nextEntry) {
        const nextAbs = toAbsoluteUrl(nextEntry.url);
        const hit = await cache.match(nextAbs);
        if (!hit) {
          const resp = await fetch(nextAbs, { mode: 'cors' });
          if (resp.ok) await cache.put(nextAbs, resp);
        }
      }

      const prev1 = wrapContentDayIndex(contentDayIndex - 1);
      const prev2 = wrapContentDayIndex(contentDayIndex - 2);
      const keepUrls = new Set([prev2, prev1, contentDayIndex, nextDay].map((d) => toAbsoluteUrl(wallpapers[d - 1].url)));
      const keys = await cache.keys();
      await Promise.all(keys.filter((req) => !keepUrls.has(req.url)).map((req) => cache.delete(req)));
    } catch {
      // Offline prefetch failure ignored gracefully
    }
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(task, { timeout: 2500 });
  } else {
    setTimeout(task, 500);
  }
}
`;

const EXT_SPEECH_JS = `let currentAccent = 'en-GB';
let voices = [];

function loadVoices() {
  if ('speechSynthesis' in window) {
    voices = window.speechSynthesis.getVoices();
  }
}

if ('speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
}

export function setAccent(accent) {
  currentAccent = accent === 'en-US' ? 'en-US' : 'en-GB';
}

export function speak(text, rate = 0.94) {
  if (!('speechSynthesis' in window) || !text) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = currentAccent;
  utter.rate = rate;
  const preferred =
    voices.find((v) => v.lang.toLowerCase().startsWith(currentAccent.toLowerCase())) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  if (preferred) utter.voice = preferred;
  window.speechSynthesis.speak(utter);
}
`;

const EXT_UI_RENDERER_JS = `import { setAccent, speak } from './speech.js';

export function startLiveClock() {
  const hmEl = document.getElementById('clock-hm');
  const secEl = document.getElementById('clock-sec');
  const tick = () => {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    hmEl.textContent = \`\${h}:\${m}\`;
    secEl.textContent = s;
  };
  tick();
  setInterval(tick, 1000);
}

export function renderCalendarView({ dateInfo, wallpaper, quote, wordEntry, imageUrl }) {
  document.body.dataset.theme = wallpaper.theme || 'dark';

  const bg = document.getElementById('bg-layer');
  bg.classList.remove('is-ready');
  bg.style.backgroundImage = \`url("\${imageUrl}")\`;
  requestAnimationFrame(() => bg.classList.add('is-ready'));

  document.getElementById('meta-year').textContent = String(dateInfo.year);
  document.getElementById('meta-month').textContent = dateInfo.monthEn;
  document.getElementById('meta-month-zh').textContent = dateInfo.monthZh;
  document.getElementById('meta-day-progress').textContent = \`Day \${dateInfo.dayOfYear} / \${dateInfo.totalDaysInYear}\`;
  document.getElementById('progress-fill').style.width = \`\${dateInfo.progressPercent}%\`;

  document.getElementById('hero-day').textContent = String(dateInfo.day).padStart(2, '0');
  document.getElementById('weekday-en').textContent = dateInfo.weekdayEn;
  document.getElementById('weekday-zh').textContent = dateInfo.weekdayZh;
  document.getElementById('date-sub').textContent = \`\${dateInfo.isoDate} · 进度 \${dateInfo.progressPercent}%\`;

  document.getElementById('quote-en').textContent = quote.en;
  document.getElementById('quote-zh').textContent = quote.zh;
  document.getElementById('quote-author').textContent = \`— \${quote.author}\`;

  document.getElementById('ielts-word').textContent = wordEntry.word;
  document.getElementById('ielts-phonetic').textContent = wordEntry.phonetic;
  document.getElementById('ielts-pos').textContent = wordEntry.pos;
  document.getElementById('ielts-meaning').textContent = wordEntry.meaning;
  document.getElementById('ielts-example').textContent = wordEntry.example;
  document.getElementById('ielts-example-zh').textContent = wordEntry.exampleZh;

  const creditText = \`\${wallpaper.locationZh || wallpaper.location} · 摄影：\${wallpaper.author}\`;
  const creditEl = document.getElementById('photo-credit');
  creditEl.textContent = creditText;
  creditEl.title = \`\${wallpaper.location} · \${wallpaper.author}\`;

  document.getElementById('btn-speak-word').onclick = () => speak(wordEntry.word, 0.92);
  document.getElementById('btn-speak-example').onclick = () => speak(wordEntry.example, 0.96);
}

export function bindControls({ onPrev, onToday, onNext }) {
  document.getElementById('btn-prev').addEventListener('click', onPrev);
  document.getElementById('btn-today').addEventListener('click', onToday);
  document.getElementById('btn-next').addEventListener('click', onNext);

  const toggleBtn = document.getElementById('btn-toggle-card');
  const applyCardHidden = (hidden) => {
    document.body.classList.toggle('card-hidden', hidden);
    toggleBtn.setAttribute('aria-pressed', String(hidden));
    toggleBtn.textContent = hidden ? '显示日历' : '纯净赏图';
    toggleBtn.title = hidden ? '显示日历卡片 (H)' : '隐藏日历卡片，查看完整照片 (H)';
    try {
      window.localStorage.setItem('calendar-card-hidden', String(hidden));
    } catch {
      // Ignore storage error
    }
  };

  let isHidden = false;
  try {
    isHidden = window.localStorage.getItem('calendar-card-hidden') === 'true';
  } catch {
    isHidden = false;
  }
  applyCardHidden(isHidden);

  const toggleCard = () => {
    isHidden = !isHidden;
    applyCardHidden(isHidden);
  };
  toggleBtn.addEventListener('click', toggleCard);

  document.querySelectorAll('.accent-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.accent-btn').forEach((el) => el.classList.remove('active'));
      btn.classList.add('active');
      setAccent(btn.dataset.accent);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') onPrev();
    if (e.key === 'ArrowRight') onNext();
    if (e.key === 'h' || e.key === 'H') toggleCard();
  });
}
`;

const EXT_MAIN_JS = `import {
  addDays,
  buildCalendarDateInfo,
  resolveInitialDate
} from './dateEngine.js';
import { loadWallpaper, schedulePrefetchAndPrune } from './imageLoader.js';
import { bindControls, renderCalendarView, startLiveClock } from './uiRenderer.js';

async function loadJson(path) {
  const resp = await fetch(path);
  return resp.json();
}

async function bootstrap() {
  startLiveClock();

  const [wallpapers, quotes, ieltsWords] = await Promise.all([
    loadJson('data/wallpapers.json'),
    loadJson('data/quotes.json'),
    loadJson('data/ielts_words.json')
  ]);

  let currentDate = resolveInitialDate();

  async function showDate(date) {
    currentDate = date;
    const dateInfo = buildCalendarDateInfo(date);
    const idx = dateInfo.contentDayIndex - 1;
    const wallpaper = wallpapers[idx];
    const quote = quotes[idx];
    const wordEntry = ieltsWords[idx];

    const imageUrl = await loadWallpaper(wallpaper);
    renderCalendarView({ dateInfo, wallpaper, quote, wordEntry, imageUrl });
    schedulePrefetchAndPrune(dateInfo.contentDayIndex, wallpapers);
  }

  bindControls({
    onPrev: () => showDate(addDays(currentDate, -1)),
    onToday: () => showDate(resolveInitialDate('')),
    onNext: () => showDate(addDays(currentDate, 1))
  });

  await showDate(currentDate);
}

bootstrap();
`;

const EXT_README_MD = `# Daily Calendar & IELTS — Chrome 插件安装指南

## 安装步骤（开发者模式，零构建直接加载）

1. 将本压缩包解压到本地文件夹 \`chrome-ext-calendar-2027/\`。
2. 打开 Chrome 浏览器，地址栏输入 \`chrome://extensions\`。
3. 打开右上角 **开发者模式（Developer mode）** 开关。
4. 点击左上角 **加载已解压的扩展程序（Load unpacked）**，选择解压后的文件夹即可。
5. 新建一个标签页即可体验自动同步当前年份的每日日历、实时时钟、365 张不重样高清壁纸（含中文地点署名）、双语励志语录与雅思核心词汇。

## 调试快捷键与 URL 参数

- 按键盘 \`←\` / \`→\` 方向键可快速预览前一天 / 后一天。
- 按键盘 \`H\` 键或点击右下角「纯净赏图」可一键隐藏/显示日历卡片，无遮挡欣赏完整壁纸。
- 在新标签页地址后追加 \`?date=2027-07-15\` 可跳转至任意年份和日期。
`;

async function renderIconPngBlob(size: number): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const r = Math.round(size * 0.22);
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(size - r, 0);
  ctx.quadraticCurveTo(size, 0, size, r);
  ctx.lineTo(size, size - r);
  ctx.quadraticCurveTo(size, size, size - r, size);
  ctx.lineTo(r, size);
  ctx.quadraticCurveTo(0, size, 0, size - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#181c24');
  grad.addColorStop(1, '#090b10');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(0, 0, size, Math.max(3, Math.round(size * 0.24)));

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.round(size * 0.44)}px Georgia, serif`;
  const shortYear = String(new Date().getFullYear()).slice(-2);
  ctx.fillText(shortYear, size / 2, size * 0.62);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to render PNG icon'));
    }, 'image/png');
  });
}

async function fetchImageAsWebpBlob(imageUrl: string): Promise<Blob> {
  const resp = await fetch(imageUrl);
  const rawBlob = await resp.blob();
  try {
    const bitmap = await createImageBitmap(rawBlob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawBlob;
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const webp = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', 0.86)
    );
    return webp ?? rawBlob;
  } catch {
    return rawBlob;
  }
}

export async function exportChromeExtensionZip(
  customWallpapers?: Array<{
    day: number;
    url: string;
    thumb: string;
    author: string;
    location: string;
    locationZh?: string;
    theme: 'dark' | 'light';
  }>
): Promise<{ filename: string; fileCount: number; sizeKb: number }> {
  const zip = new JSZip();
  const root = zip.folder('chrome-ext-calendar-2027');
  if (!root) throw new Error('Unable to create zip root');

  root.file('manifest.json', JSON.stringify(MANIFEST_JSON, null, 2));
  root.file('newtab.html', NEWTAB_HTML);
  root.file('README.md', EXT_README_MD);

  root.file('css/reset.css', RESET_CSS);
  root.file('css/style.css', STYLE_CSS);

  root.file('js/main.js', EXT_MAIN_JS);
  root.file('js/dateEngine.js', EXT_DATE_ENGINE_JS);
  root.file('js/imageLoader.js', EXT_IMAGE_LOADER_JS);
  root.file('js/speech.js', EXT_SPEECH_JS);
  root.file('js/uiRenderer.js', EXT_UI_RENDERER_JS);

  const wallpapersJson = buildExtensionWallpapersJson(customWallpapers);
  root.file('data/wallpapers.json', JSON.stringify(wallpapersJson, null, 2));
  root.file('data/quotes.json', JSON.stringify(QUOTES_2027, null, 2));
  root.file('data/ielts_words.json', JSON.stringify(IELTS_WORDS_2027, null, 2));

  const [icon16, icon48, icon128] = await Promise.all([
    renderIconPngBlob(16),
    renderIconPngBlob(48),
    renderIconPngBlob(128),
  ]);
  root.file('assets/icons/icon16.png', icon16);
  root.file('assets/icons/icon48.png', icon48);
  root.file('assets/icons/icon128.png', icon128);

  const fallbackWebp = await fetchImageAsWebpBlob(FALLBACK_WEB_IMAGE);
  root.file('assets/fallback-bg.webp', fallbackWebp);

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const filename = 'chrome-ext-calendar-2027.zip';
  const url = URL.createObjectURL(zipBlob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  return {
    filename,
    fileCount: Object.keys(zip.files).filter((k) => !zip.files[k].dir).length,
    sizeKb: Math.round(zipBlob.size / 1024),
  };
}
