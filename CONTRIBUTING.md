# 贡献指南（Contributing Guide）

欢迎为 **Daily Calendar & IELTS** 提交 Issue 或 Pull Request！

## 如何参与贡献

1. **Fork** 本仓库并克隆到本地。
2. 创建特性分支：`git checkout -b feat/your-feature`
3. 安装依赖并启动本地预览：
   ```bash
   npm install
   npm run dev
   ```
4. 完成修改后，请确保通过类型检查与生产构建：
   ```bash
   npm run lint
   npm run build
   ```
5. 提交 Pull Request，并简要说明改动目的与验证方式。

## 数据维护规范

- **壁纸数据**（`src/data/wallpapers365.json`）：需保持 365 条唯一 URL，每条均包含准确的中文地名（`locationZh`）、原图地点（`location`）、摄影师署名（`author`）及明暗主题标记（`theme`: `"dark"` | `"light"`），并确保图片源遵循开放授权协议。
- **语录与词汇**（`src/data/quotesQ1-4.ts`、`src/data/ieltsQ1-4.ts`）：需保持 365 天无重复条目且无空字段。
- **扩展同步**：若修改了主卡片交互或样式，请同步更新 `src/utils/exportExtensionZip.ts` 中的原生 Chrome 扩展模板，确保 Web 预览与导出扩展体验一致。
