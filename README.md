# 藥學島 Pharmacy Archipelago

互動式 3D 藥學國考學習群島（Four Clusters・13 Islands），使用 Three.js r128、Tailwind CSS 與原生 ES Modules 零建置架構，可直接託管於 GitHub Pages。

## 目錄結構

- `index.html`：入口頁面骨架、CDN 依賴、HUD 與 Modal 容器
- `styles/theme.css`：色票變數、玻璃擬態、標籤、載入畫面、動畫與 RWD
- `data/world.js`：3D 世界設定（`PALETTE`、`CLUSTERS`、`PLAZA_CONFIG`、`ISLANDS`、`BRIDGES`、`SUBJECT_LABELS`）
- `data/seed.js`：原始內建題庫、筆記與重點翻卡（`ORIGINAL_QUESTIONS`、`ORIGINAL_NOTES`、`ORIGINAL_KEYPOINTS`）
- `world/engine.js`：Three.js 3D 引擎（整合海洋／泡沫著色器、13 座島嶼裝飾、燈塔光束、船隻、海鷗與日夜模式 TOD）
- `features/app.js`：資料庫（`v1 → v2` 無損遷移）、音效、刷題、筆記翻卡、錯題複習、模擬考試、百科搜尋、SVG 統計圖表、成就、放鬆島與設定備份

## 本地執行方式

由於使用 ES Module（`<script type="module">`），請勿直接用 `file://` 雙擊開啟。請使用任一本機靜態伺服器：

```bash
npx serve .

https://regular-yun.github.io/islandforpharm/
