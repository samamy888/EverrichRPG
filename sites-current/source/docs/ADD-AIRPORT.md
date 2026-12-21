# 新增一座機場
1. 先建立一個獨立的機場套件。以 airports/chapter-template.js 為起點，登記唯一 airport ID、入口、分區、收錄畫面比例與來源。每一區在 map.stations 出現一次。
2. 簡單場景用 terminal-room 的 box／disc／sign 裝飾，不要在 game.js 按機場名複製 renderer。給房間明確的 bounds、spawn、points、blocks。走道門框、碰撞、玩家進入位置共用 door 配置。一般門須有反向入口；單向轉場指定明確 landing。
3. 真實建築資料先走街景，官圖只核對樓層、門號、連通；不足時用現場影片或照片。模型估值和實測不能混為一談。
4. 套件可提供 passenger：route 決定可達性，normalize 對應自己存檔欄位，resume 回傳可恢復的區域和優先序，points 和 markers 提供互動及任務標記，mapLinks／hint 補地圖和指引，relocate 限制切換模式後的落點。所有 hook 都是可選的。規則不直接渲染，也不去改主遊戲全域狀態。
5. 普通模擬任務用 createOrderedProgress 和 passenger.interaction。描述行為以純資料回傳：tag、title、body，以及可選 action（key、label、patch、destination、refresh、notice）。共用控制器只在確認時寫入存檔，並重新核對動作與目的地。尚未遷移的既有互動仍可照舊行駛。
6. 在 airports/registry.js 登記套件，使用 engine/airport-session.js 的單一入口決定走路、地圖和直連。跨機場改用世界地圖，不要寫成某個機場的暗門。狀態未知時回退到入口流程，不把入口或關卡自動打開。
7. 驗註冊資料、入口正反、Debug／正式差異、舊存檔、桌面和手機畫面與第一／第三人稱。角色裝備、旅費和既有機場任務不能在切換機場時重置。不要只跑測試就說正式站 3D 已實機驗收。

### Weather exposure

All scenes share the game's weather clock. New rooms default to indoor ambient
lighting (no rain). A room can set `weather`, or an airport pack can supply a
`weather` map keyed by room id. Use `windowWeather` for halls with exterior
views; to attach rain outdoors, use `openWeather` with a reviewed drop
rectangle. Leave covered walkways outside this rectangle, or provide dry
shelter rectangles when they sit within an outdoor scene. Never infer exposure
from the cutaway roof. Test indoor and outdoor settings together.

### Exterior scenery

An airport can register a room-keyed `backdrop` profile. The separate mesh
group is mounted after room art and before the shared weather effect. It does
not add walking surfaces, points, doors, map features, or state. Keep tall
scenery on the far side of a window or terrace, and leave the first-person path,
cutaway sightlines and stairs free of overlapping geometry. For physically
large scenes, use sectors so most geometry can be frustum-culled. The starter
island already uses a dedicated scenic model. For side-by-side checks, add
`exterior=before` to the same scene URL; do not publish a second site.
