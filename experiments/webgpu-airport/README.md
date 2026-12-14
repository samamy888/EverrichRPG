# EverrichRPG｜桃機探索 3D 試玩

[免登入公開試玩](https://airport-rpg-t2-preview.wenhui.chatgpt.site)。
這是獨立的 Three.js／Vite 前端。原本的 Phaser 2D 遊戲、ASP.NET Core API、MySQL 與 IIS 部署不依賴此資料夾。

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
npm --prefix experiments/webgpu-airport ci
npm --prefix experiments/webgpu-airport run dev
npm --prefix experiments/webgpu-airport test
npm --prefix experiments/webgpu-airport run build
npm --prefix experiments/webgpu-airport run preview
```

建置輸出是 `experiments/webgpu-airport/dist/`。請用 Vite Preview 或靜態伺服器開啟整個資料夾，線上用 HTTPS。不要直接雙擊 HTML：現行版包含共享模組、外觀模型與圖資資料頁。
可以部署在子目錄，既有 IIS 自動化流程未修改。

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
