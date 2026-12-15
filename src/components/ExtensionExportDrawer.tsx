import { Check, Download, FolderTree, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { createLocalDate } from '../engine/dateEngine';
import {
  clearWallpaperCache,
  getWallpaperCacheCount,
  LoadedWallpaperResult,
} from '../engine/imageLoader';
import { runAcceptanceChecklist } from '../engine/validator';
import { exportChromeExtensionZip } from '../utils/exportExtensionZip';

interface ExtensionExportDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lastLoadResult: LoadedWallpaperResult | null;
  onJumpToDate: (date: Date) => void;
}

const DIRECTORY_TREE = `chrome-ext-calendar-2027/
├── manifest.json              # Chrome Manifest V3 零权限配置
├── newtab.html                # 新标签页入口 HTML（含实时时钟）
├── README.md                  # 开发者模式安装指南
├── assets/
│   ├── icons/                 # icon16 / icon48 / icon128.png
│   └── fallback-bg.webp       # 离线本地兜底高清壁纸
├── css/
│   ├── reset.css
│   └── style.css
├── js/
│   ├── main.js
│   ├── dateEngine.js          # 动态真实年份 + 闰年兼容
│   ├── imageLoader.js         # Cache API 缓存 + 明日预加载
│   ├── speech.js              # 英/美式雅思发音
│   └── uiRenderer.js          # 实时时钟 + 中文图片署名
└── data/
    ├── wallpapers.json        # 365 张不重样精选高清壁纸 + 中文地名
    ├── quotes.json            # 365 条双语励志语录
    └── ielts_words.json       # 365 个雅思核心词汇`;

export function ExtensionExportDrawer({
  isOpen,
  onClose,
  lastLoadResult,
  onJumpToDate,
}: ExtensionExportDrawerProps) {
  const [exporting, setExporting] = useState(false);
  const [exportSummary, setExportSummary] = useState<string | null>(null);
  const [cacheCount, setCacheCount] = useState<number>(0);
  const [customWallpapers, setCustomWallpapers] = useState<
    Array<{
      day: number;
      url: string;
      thumb: string;
      author: string;
      location: string;
      locationZh?: string;
      theme: 'dark' | 'light';
    }> | null
  >(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const checks = useMemo(() => runAcceptanceChecklist(), []);

  useEffect(() => {
    if (!isOpen) return;
    void getWallpaperCacheCount().then(setCacheCount);
  }, [isOpen, lastLoadResult]);

  if (!isOpen) return null;

  const handleExport = async () => {
    setExporting(true);
    setExportSummary(null);
    try {
      const result = await exportChromeExtensionZip(customWallpapers ?? undefined);
      setExportSummary(
        `已导出 ${result.filename}（共 ${result.fileCount} 个文件，约 ${result.sizeKb} KB）`
      );
    } catch {
      setExportSummary('打包失败，请稍后重试。');
    } finally {
      setExporting(false);
    }
  };

  const handleClearCache = async () => {
    await clearWallpaperCache();
    setCacheCount(0);
  };

  const handleImportWallpapersJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed) || parsed.length !== 365) {
        setImportFeedback('导入失败：JSON 必须是严格包含 365 条记录的数组。');
        return;
      }
      const valid = parsed.every(
        (item) =>
          typeof item.day === 'number' &&
          typeof item.url === 'string' &&
          item.url.trim().length > 0 &&
          typeof item.author === 'string' &&
          typeof item.location === 'string'
      );
      if (!valid) {
        setImportFeedback('导入失败：存在缺少 day / url / author / location 的记录。');
        return;
      }
      setCustomWallpapers(parsed);
      setImportFeedback('已载入自定义 wallpapers.json（365 条），导出时将自动写入插件包。');
    } catch {
      setImportFeedback('导入失败：文件不是有效的 JSON 格式。');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Chrome 插件打包与验收面板"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-[500px] flex-col border-l border-white/15 bg-zinc-950/95 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="font-display text-xl font-normal tracking-tight">
              Chrome MV3 插件导出与验收
            </h2>
            <p className="mt-0.5 text-xs text-white/55">
              零构建原生 ES Modules · 解压即可在 chrome://extensions 加载
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭导出面板"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {/* Primary Export Action */}
          <section>
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white py-3.5 px-5 text-sm font-semibold text-zinc-950 hover:bg-white/90 disabled:opacity-60 transition-colors"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{exporting ? '正在打包插件资产与 JSON...' : '一键导出 Chrome 插件包 (.zip)'}</span>
            </button>
            {exportSummary && (
              <p className="mt-2.5 text-xs text-emerald-300">{exportSummary}</p>
            )}
            <p className="mt-2.5 text-xs leading-relaxed text-white/55">
              下载后解压，打开 Chrome 访问 <span className="font-mono text-white/80">chrome://extensions</span>，开启右上角“开发者模式”，点击“加载已解压的扩展程序”并选中文件夹即可生效。
            </p>
          </section>

          {/* Optional custom wallpapers.json override */}
          <section className="border-t border-white/10 pt-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium text-white">自定义 365 天壁纸源（可选）</h3>
                <p className="mt-0.5 text-xs text-white/55">
                  已内置 365 张不重样的 Wikimedia 精选高清风景图（含中文地名与断网兜底图）；也可导入自定义 JSON。
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-2 text-xs text-white hover:bg-white/12 transition-colors shrink-0 whitespace-nowrap">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>导入 JSON</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportWallpapersJson}
                  className="sr-only"
                />
              </label>
            </div>
            {importFeedback && (
              <p className="mt-2 text-xs text-amber-200">{importFeedback}</p>
            )}
          </section>

          {/* Section 6 Acceptance Checklist */}
          <section className="border-t border-white/10 pt-6">
            <h3 className="text-sm font-medium text-white">文档验收清单实时校验</h3>
            <ul className="mt-3 space-y-3">
              {checks.map((item) => (
                <li key={item.id} className="flex items-start gap-2.5 text-xs">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                      item.passed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-medium text-white/90">{item.label}</div>
                    <div className="mt-0.5 text-white/55 tabular-nums">{item.detail}</div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Quick Boundary Date Test Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onJumpToDate(createLocalDate(2026, 12, 31));
                  onClose();
                }}
                className="rounded-lg border border-white/14 bg-white/[0.05] px-3 py-1.5 text-xs text-white/80 hover:bg-white/12 hover:text-white transition-colors whitespace-nowrap"
              >
                预览 2026-12-31
              </button>
              <button
                type="button"
                onClick={() => {
                  onJumpToDate(createLocalDate(2027, 1, 1));
                  onClose();
                }}
                className="rounded-lg border border-white/14 bg-white/[0.05] px-3 py-1.5 text-xs text-white/80 hover:bg-white/12 hover:text-white transition-colors whitespace-nowrap"
              >
                预览 2027-01-01
              </button>
              <button
                type="button"
                onClick={() => {
                  onJumpToDate(createLocalDate(2027, 12, 31));
                  onClose();
                }}
                className="rounded-lg border border-white/14 bg-white/[0.05] px-3 py-1.5 text-xs text-white/80 hover:bg-white/12 hover:text-white transition-colors whitespace-nowrap"
              >
                预览 2027-12-31
              </button>
            </div>
          </section>

          {/* Cache API Verification */}
          <section className="border-t border-white/10 pt-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-medium text-white">Cache API 缓存验证</h3>
                <p className="mt-0.5 text-xs text-white/55 tabular-nums">
                  wallpaper-cache-v1 当前缓存 {cacheCount} 张
                  {lastLoadResult
                    ? ` · 最近加载来源：${
                        lastLoadResult.source === 'cache'
                          ? '本地缓存命中'
                          : lastLoadResult.source === 'network'
                            ? '网络首次写入'
                            : '本地兜底图'
                      } (${lastLoadResult.loadTimeMs}ms)`
                    : ''}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void getWallpaperCacheCount().then(setCacheCount)}
                  aria-label="刷新缓存计数"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/14 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleClearCache}
                  aria-label="清空壁纸缓存"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/14 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </section>

          {/* Directory Structure Preview */}
          <section className="border-t border-white/10 pt-6">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <FolderTree className="h-4 w-4 text-white/65" aria-hidden="true" />
              <span>导出包目录结构</span>
            </div>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-[11.5px] leading-relaxed text-white/75">
              {DIRECTORY_TREE}
            </pre>
          </section>
        </div>
      </aside>
    </div>
  );
}
