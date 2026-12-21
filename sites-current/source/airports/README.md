# 新增機場章節

目前發布的是桃園（TPE）。高雄（KHH）只有世界地圖航點，沒有可玩的實景。資料範例使用虛構的兩間房，不能當成高雄資料。

## 共用層
- `engine/airport-registry.js`：登錄機場、區域與入口，限制未開放章節，驗證門的雙向配對。
- `engine/room-movement.js`、`engine/passages.js`：手機／鍵盤共用移動座標、碰撞、跨門及保留進門方向、電動步道運動。
- `engine/escalator-motion.js`：上下電扶梯的踏板與乘客運動，桃園中庭已使用。新增其他樓層時分別提供路徑、出入口、模型及互動點。
- `engine/crowd-model.js`、`chibi-rig.js`：旅客／店員外觀、走動、制服、徽章及共用頭身比例。路線和人數隨機場配置，不改玩家的碰撞。
- `engine/terminal-room.js`：窗牆、屋架、候機座椅、報到櫃台、標牌與步道的灰模套件。用真實旅客區照片重新選材、配置及替換代表性造型。不是自動 1:1 復刻。
- `minimap.js`、`world-map.js`、`airport-network-map.js`：小地圖、各機場航廈圖、台灣航點圖。航廈節點、線條、區塊與名稱是資料。

## 加高雄的路線
1. 先用 `chapter-template.js` 的測試樣板驗證兩個區域，再把高雄資料填進 `kaohsiung.js`。房間 ID 建議用 `khh-` 前綴；步行區域需有 `bounds`、`spawn`、`template`、門和地圖節點。
2. 先做「航廈入口／報到 → 戶內商店或候機」一段旅客動線。核對官方樓層與現場照片，比例沒有量測就標估值。設定每場景的 `style`、`fixtures`、碰撞 `blocks`、`points`、`belts` 與 `crowd`。
3. 需要辨識度的場景才做自己的 3D 模型，不把桃園大廳、二航中庭或香氛秘境套成高雄。桃園的專屬藝術和故事仍只在桃園。
4. 對照來源及測試跑完，才將章節狀態由 `planned` 改成 `playable`，並填真實的遊戲落點 `entryZone`。只改航點名稱不會解鎖，也不需要複製玩家、HUD 或地圖程式。
