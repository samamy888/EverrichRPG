# v2.00 雙遊戲大廳及知識起飛
- 原網址為大廳；機場探索位於 /airport.html，舊連結含 query/hash 會保留參數並轉入機場頁。原本機場遊戲存檔鍵、社交 API 及資料庫不變。
- 知識跑道位於 /knowledge.html，WASD／方向鍵或手機搖桿自由移動飛機，碰撞通過答案門才評分；字卡只作參考。每局八題，門隨速度接近，W/S 可調前後位置、起始速度 100、答對 +32、答錯/未穿過門 -28、速度 ≤30 提早中止、終點 ≥184 起飛成功（全部均為遊戲數值）。
- 內建八題公開品牌/一般服務、知識管理、資安概念示範題，非公司正式內部知識。正式知識庫尚未串接。匯入 JSON 只在本機記憶體使用，範本可下載，不會上傳；每題需有 question、options（2–3）、answer（0-based）、explanation、source。自訂題庫 8–500 題；示範題挑戰紀錄獨立於機場存檔。
- 設計保持未來可更換題庫與資料來源。公司內部內容不應放進公開站；日後需先確定內容授權及適當存取控制，再串接正式知識庫。

## v2.01 資訊安全主題
- 預設「資訊安全｜基礎防護」27 道原創職場情境題，涵蓋帳號與權限、設備與資料、資安意識。每局隨機八題，涵蓋三面向；答案順序隨機。
- 參考：[數位發展部資通安全署《中小企業基本資安防護指引》（2026 年 3 月）](https://www-api.moda.gov.tw/File/Get/acs/zh-tw/1rpP5Mb1iyZwZUF)，題目和解析自行撰寫，逐題標註可查核 PDF 頁碼；不是 ISO/IEC 27001:2022 標準全文，也不宣稱昇恆昌內部制度。
- 保留一般示範題庫、自訂題庫匯入、各主題獨立本機挑戰紀錄；答對與答錯題均可展開查看解析及公開來源。

## v2.02–2.03 返回與相容性修正
- 機場設定「回選單」先儲存再導航至雙遊戲大廳；實測重進仍保留角色、旅費及背包。
- 知識起飛所有靜態檔案加上版本參數，Worker 對 /portal/ 資產禁止免驗證快取，避免 HTML 與舊版 CSS/模組混搭。
- 移動以實體按鍵 code 為優先，避免中文輸入法引發 Process/Unidentified；開場與解除暫停將焦點給遊戲區，短按也有回饋。
- 知識起飛限制於目前可視區域；短桌面與窄手機有獨立緊湊布局、長文字面板可捲動。

### v2.18 — speed perception without changing the quiz

The foreground runway now scrolls at `visualSpeed × (0.17 + 0.012 × roundProgress)` world units/s (17 at 100 km/h on round 1; 64.8 at 356 on round 8), independently of the gates. Terminals retain the former smooth half-rate parallax. CPU and WebGL2 share a world-space light mark generator: longer cyan edge-light cores, soft halos, and pale shoulder trails as speed increases. These are low-cost flat polygons / existing-size instanced meshes, not a fullscreen blur or camera shake. The fixed camera, player steering, swept collision, question duration, scores and race server rules are unchanged. Reduced-motion preference disables scrolling and additional trails. Gate frames remain unchanged and fade before nose contact. Hardware GPU performance and motion comfort still require actual device validation.
