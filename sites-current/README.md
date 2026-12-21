# 機場探索 RPG v1.89

這裡是公開 Sites 版的可編輯原始碼。對應公開站：https://airport-rpg.wenhui.chatgpt.site/

`source/` 是目前的遊戲。舊版根目錄保留供比較，不是這次交接的開發入口。

## 開發
使用 Node 22。在 `sites-current/source` 執行：

```sh
npm ci
npm run dev
```

- `npm run build` 產出靜態遊戲，含 IIS 可使用的 `dist/airport-rpg-webgpu.html`
- `node --test tests/*.test.js` 執行遊戲測試
- `node --test tests/{full-player-journey,frame-update-scope}.test.js` 可在支援 shell brace expansion 的環境快速檢查本次互動與航程
- `source/social-server/` 是多人功能的 Sites Worker 原始碼，`drizzle/` 是資料庫 schema 遷移。IIS 只發佈前端，不會另外改 API 或資料庫
- 既有 Sites 的專案及資料庫連結設定、驗證資料與已生成檔案不進公開 GitHub。部署回 Sites 時使用原專案的設定，不要覆蓋正式資料
- 樓層實走驗收見 [清單](source/docs/PLAYER-JOURNEY-ACCEPTANCE.md)。桃機一航放在 `source/airports/taoyuan-t1-*`

修改桃機地圖前，先比對桃園機場官方室內圖及街景；查不到的細節標示為未核對，不把遊戲比例當成實測。
