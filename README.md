# Daily Calendar & IELTS — 每日单日日历新标签页

一款极简、注重视觉与沉浸感的每日单日日历新标签页（New Tab）应用与 **Chrome Manifest V3 扩展生成器**。集成了实时时钟、365 张全年不重样的高清自然风景摄影、双语励志语录与雅思（IELTS Band 7–9）核心词汇学习，支持一键导出零构建原生 Chrome 扩展包。

## 界面预览

![Daily Calendar & IELTS 主界面预览](./docs/preview-main.png)

| 纯净赏图模式（按 `H` 键隐藏日历卡片） | 全年日历与 365 词检索（支持 2026–2028 年） |
| :---: | :---: |
| ![纯净赏图模式](./docs/preview-clean.png) | ![全年日历与词库检索](./docs/preview-calendar.png) |

---

## 核心特性

- **真实动态日历与实时时钟**：自动同步系统当前年份与日期（兼容平年 / 闰年与跨年边界），支持在全年日历视图中切换 2026–2028 年任意一天，内置每秒刷新的本地电子时钟。
- **365 张全年不重样高清风景壁纸**：精选 365 张来自 Wikimedia Commons 的自然风光特色摄影（Featured Pictures），右下角展示中文地名与摄影师署名；内置 `Cache API` 本地缓存、空闲静默预加载明日壁纸与 4 天滚动清理，并提供 12 张本地离线兜底壁纸，弱网或离线也能秒开。
- **纯净赏图模式**：支持点击「纯净赏图」开关或按键盘 `H` 键平滑隐藏日历卡片与背景暗层，无遮挡欣赏完整壁纸，并自动记住开关状态。
- **每日中英双语励志语录**：365 条精选不重复双语语录与作者署名。
- **每日雅思核心词汇（365 词）**：覆盖 IELTS Band 7–9 高频学术与写作核心词，含国际音标、词性、中文释义与双语语境例句；支持点击单词或整句调用浏览器原生 Web Speech API 朗读，并支持 **UK（英音）/ US（美音）** 实时切换。
- **一键导出原生 Chrome MV3 插件**：无需 Node/Webpack 构建，在页面右上角点击「导出 Chrome 插件」即可下载完整 `.zip` 扩展包（含 `manifest.json`、原生 ES Modules、3 份完整 JSON 数据、离线壁纸及 16/48/128px 图标），解压后可直接加载到 Chrome。

---

## 快捷键与 URL 参数

| 操作 | 说明 |
| --- | --- |
| `←` / `→` | 切换前一天 / 后一天 |
| `H` | 隐藏 / 显示中间日历卡片（纯净赏图模式） |
| `Esc` | 关闭当前打开的全年日历或导出抽屉 |
| `?date=YYYY-MM-DD` | 在地址栏追加日期参数，直接预览指定年份与日期（例如 `?date=2027-07-15`） |

---

## 快速开始（本地开发）

### 环境要求

- Node.js `>= 18`
- npm / pnpm / bun

### 安装与启动

```bash
# 1. 克隆仓库
git clone https://github.com/<your-username>/daily-calendar-ielts-newtab.git
cd daily-calendar-ielts-newtab

# 2. 安装依赖
npm install

# 3. 启动本地开发服务器（默认端口 3000）
npm run dev
```

### 构建与类型检查

```bash
# TypeScript 静态类型检查
npm run lint

# 生产环境打包
npm run build
```

---

## 安装为 Chrome 新标签页扩展

1. 打开本应用，点击右上角 **「导出 Chrome 插件」**，点击下载 `chrome-ext-calendar-2027.zip`（也支持在导出前校验数据或导入自定义壁纸 JSON）。
2. 将压缩包解压到本地目录。
3. 打开 Chrome 浏览器，访问 `chrome://extensions`。
4. 开启右上角 **开发者模式（Developer mode）**。
5. 点击左上角 **加载已解压的扩展程序（Load unpacked）**，选择刚才解压的文件夹即可。
6. 新建标签页即可使用，扩展包仅声明 `chrome_url_overrides.newtab`，零敏感权限、零外部追踪脚本。

---

## 项目结构

```text
├── index.html                        # 应用入口与字体配置
├── src/
│   ├── App.tsx                       # 主舞台、壁纸缓存加载、纯净赏图与快捷键
│   ├── components/
│   │   ├── DailyCalendarCard.tsx     # 核心日历卡片（日期、实时时钟、语录、雅思词卡）
│   │   ├── YearCalendarModal.tsx     # 全年日历切换与 365 词检索弹窗
│   │   └── ExtensionExportDrawer.tsx # Chrome MV3 扩展导出、边界测试与数据校验抽屉
│   ├── engine/
│   │   ├── dateEngine.ts             # 动态年份、闰年、日序号与实时时钟引擎
│   │   ├── imageLoader.ts            # Cache API 缓存、预加载与 4 天滚动清理
│   │   ├── speech.ts                 # Web Speech API 英/美音朗读封装
│   │   └── validator.ts              # 365 天数据完整性与边界日期验收检查
│   ├── data/
│   │   ├── wallpapers365.json        # 365 张不重样高清风景壁纸元数据（含中文地名）
│   │   ├── wallpapers.ts             # 壁纸加载与 12 张本地兜底图映射
│   │   ├── quotes.ts / quotesQ1-4.ts # 365 条不重复中英励志语录
│   │   └── ieltsWords.ts / ieltsQ1-4.ts # 365 个雅思核心词汇与双语例句
│   ├── utils/
│   │   └── exportExtensionZip.ts     # 一键打包零构建 Chrome MV3 扩展 .zip
│   └── assets/images/                # 12 张本地高质量兜底风景图
├── CONTRIBUTING.md                   # 开源贡献指南
└── LICENSE                           # MIT 开源协议
```

---

## 数据与版权说明

- 365 张在线高清风景壁纸均精选自 [Wikimedia Commons Featured Pictures](https://commons.wikimedia.org/wiki/Commons:Featured_pictures)，遵循各自对应的开放许可协议（如 CC BY-SA / Public Domain），并在页面右下角完整保留摄影师署名。
- 词库与励志语录均本地打包存储，支持完全离线学习。

---

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源，欢迎 Fork、Star 与提交 Pull Request。
