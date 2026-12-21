# EverrichRPG｜桃機探索 3D

> **目前公開站 v1.89**：[遊戲](https://airport-rpg.wenhui.chatgpt.site/) · [目前原始碼與交接說明](sites-current/README.md)。接手 Codex 請從 `sites-current/source` 開始。下方原始說明及根目錄是舊版 IIS 專案；未在這筆同步更動。

[免登入公開試玩](https://airport-rpg-t2-preview.wenhui.chatgpt.site)。
`main` 是 Three.js／Vite 的獨立 3D 遊戲。舊版 Phaser 2D、ASP.NET Core API、MySQL 程式碼及原 IIS 工作流程保存在 [archive/legacy-2d](https://github.com/samamy888/EverrichRPG/tree/archive/legacy-2d)。Git 歷史保留；此分支切換未執行線上部署或資料移轉。

## 目前內容

- 14 個遊戲場景，包含一航 B 區電動步道、二航中庭與雙向電扶梯、免稅街、三航北廊廳及霧林
- 原創香氛鏡：試香、鏡面揭曉、進入／返回霧林
- 即時小地圖、全區遊戲地圖、場景圖資索引、獨立二航中央建物外觀模型
- 同一個完整 3D 場景優先使用 WebGPU，必要時切到 WebGL 2；也可加 `?renderer=webgl` 手動測試

桌面使用 WASD／方向鍵、E 互動、M 地圖、空白鍵攻擊。手機使用畫面上的搖桿與按鈕。
旅費、帽子和收藏存在目前瀏覽器，同一網站才可延續遊戲存檔；不連接正式 API 或資料庫。

## 本機開發

使用 Node.js 20.19+、22.12+ 或更新的支援版本。在 GitHub repo 根目錄執行：

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

建置輸出是 `dist/`。請用 Vite Preview 或靜態伺服器開啟整個資料夾，線上用 HTTPS。不要直接雙擊 HTML：現行版包含共享模組、外觀模型與圖資資料頁。
可以部署在子目錄。公開試玩站與此原始碼分開發佈；舊版 IIS 工作流程保留在封存分支。

從試玩首頁加參數即可直接比對：

| 查詢參數 | 用途 |
| --- | --- |
| `?zone=t1gates` | 一航 B 區步道 |
| `?zone=atrium` | 二航挑高中庭 |
| `?zone=terminal` | 二航免稅街 |
| `?art=v9` | 保留 B 區改版前的場景，與上方區域參數合用 |
| `?zone=atrium&art=study` | 二航中庭灰模 |

## 圖資及素材

遊戲場景與路線經過縮尺與創作，不供機場導航，也不是 1:1 復刻。私下分享的現場照片沒有隨程式收錄。
[配置與來源說明](LAYOUT.md)。外觀模型的 `exterior/terminal2-main-outline.json` 獨立按檔案標示的 ODbL 授權與來源歸屬使用。

## CI/CD：3D 前端上 IIS

GitHub Actions 在 PR 測試並打包 3D 前端。推送或合併至 `main` 時，使用既有的
`production` environment 與 `self-hosted, windows, iis` runner，將通過測試的產物發佈到既有的
`IIS_FRONTEND_PATH`，也可從 Actions 手動在 `main` 重跑。現有 IIS 站台及其 `index.html`、`web.config`
必須存在；此流程不會建立 IIS 站台、變更 IIS 設定、重啟 app pool 或操作 API／資料庫。

- 可選 `IIS_3D_PUBLIC_URL` 指定實際的 HTTPS 入口；未設定時以舊 `IIS_HEALTH_URL` 的 origin 推算，再預設 `https://www.biudream.com/`。
- 備份入口檔案至網站根目錄之外的 `IIS_BACKUP_ROOT`，未設定則使用 runner 暫存區。
- 先放入版本化資產，再切換入口頁；公開 HTTPS 檢查不符合建置內容時復原入口，不刪除舊資產、後台或其他網站檔案。
- ChatGPT Sites 的既有公開試玩網址另行發佈，不受這條 IIS 流程影響。
