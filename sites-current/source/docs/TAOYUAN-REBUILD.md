# 桃園機場重建 · v1.90 分支驗收

- 基準：`codex/taoyuan-map-handoff` 的 `b7e1bb9`（遊戲前版 `fd972a4`、公開站 v1.89）。未改根目錄 IIS、未部署。
- [視覺驗收頁](../../references/taoyuan/rebuild-acceptance.html)：官方原圖、交接版、這版實際 2D SVG。重建圖由 `node scripts/render-taoyuan-review.mjs` 輸出，不是手繪或 3D 截圖。官方圖只留在 references，不進 public 或 dist。
- 63 張參考分工逐張核對：一航官方 19 張、一航遊戲 18 張、二航 26 張。見 [一航遊戲](taoyuan-t1-game-image-review.md)、[二航來源](taoyuan-t2-image-review.md)、[一航公共層](TAOYUAN-T1-PUBLIC-LEVELS.md) 及參考目錄 README。

## 已落地

| 航廈 | 層 | 遊戲內可用與仍待驗 |
|---|---|---|
| T1 | B2／B1 | 可走的機捷連通、分帶樓板與公共候車；通道開口與樓層換乘位置是遊戲估算。 |
| T1 | 1F | 六列東西向報到島，編號從南往北；兩條登機手扶梯；西側六組轉盤標示與接機大廳。轉盤分組不是實體機台數。 |
| T1 | 2F | 分段的入境走廊接獨立 T1 返程；官方圖未確認查驗點或樓梯落點。 |
| T1 | 3F | A 北、B 南，實際出口與碰撞方向一起調整；重新製作中央大廳、旅行選物與分流通道。A9–A5／B7–B4 順序是參考圖可辨識的區段，其他門位、間距、完整候機室尚未確認。 |
| T1 | 4F | 獨立狹長公共走廊。遊戲電梯連接 1F，現場連接位置未確認。 |
| T2 | B2／B1 | 地下帶狀通道、餐飲、A13 與公共接機大廳連接；樓梯／電梯位置為遊戲近似。 |
| T2 | 1F | 擴大提領空間與轉盤分區，維持單向查驗／領行李／回報動線。 |
| T2 | 2F | 入境公廊加入側廊與轉折，保留原走向及任務點，不按未確認圖補查驗配置。 |
| T2 | 3F | 擴報到廳深度、補自助報到島、原創 C5/D5 玻璃與指標，北 D／南 C 同時出現在地圖。保留中庭、店家、D 區電動步道與原登機任務；未確認完整門牌、尺寸與空橋。 |
| T2 | 4F／5F | 公共餐飲與中庭挑空、分開的南北觀景區；未新增同層捷徑。 |

程式：`engine/terminal-space.js` 由房間幾何產生碰撞框、地圖座標、點位與轉場資料。新版新增的空間逐步採用，部分老場景仍在使用舊座標；不宣稱所有歷史場景都已遷移。真實安檢、入境與行李作業區只保留公開相對方位，設備與程序為遊戲化示意。

## 實走狀態

雲端 Chrome 已載入程式，但無 WebGPU，也無可用的 WebGL 2 context；無法操作角色或取得本次同視角 3D 截圖。未把地圖、傳送、模型測試當成實走。需在支援 3D 的桌機／手機，用全新測試存檔在正式模式從 1F 報到起步，完整步行 T1/T2 各自出境和入境，再按 [驗收清單](PLAYER-JOURNEY-ACCEPTANCE.md) 保存影片或同視角截圖。

## 建置與回歸

- 程式提交：[`398764f`](https://github.com/samamy888/EverrichRPG/commit/398764f017d50277ebf0473aa93008614114a2c0)；對照頁提交：[`6df228e`](https://github.com/samamy888/EverrichRPG/commit/6df228e861fb769df64dd1de5c3ed22336557708)。
- `npm run build` 通過；Vite 有大檔警告。實機 FPS 和記憶體未量測。
- 交接點 `b7e1bb9` 有 372 項通過、8 項已知失敗。新版遊戲套件 372 項通過（含 13 項新增驗證），社交 API 套件另有 13 項全過。採相同範圍比較，合計 **385 項通過、8 項已知失敗**，逐一比對沒有新增失敗。
- 以上皆為程式測試，不算 3D 實走或同視角截圖驗收。

### v1.94 — T2 3F / 4F vertical circulation
- Single 4F map tab: the existing upper atrium is part of the 4F plan, not a mezzanine tab. Public dining, the upper atrium and the garden remain distinct fictional game rooms rather than a claim that every public/controlled room has a real pedestrian connection.
- Added an independent public 3F ↔ 4F escalator pair with rendered moving steps, handrails, open upper railing, animated rider approach, clear return landings, and reduced-motion transition. The lift remains a separate entrance in each room. The two-way original atrium escalators remain intact.
- Referenced the supplied official T2 4F screenshot and inspected public 3F Google Street View (September 2019). The exact 4F escalator locations and scale were not measured or confirmed from Street View. Coordinates represent game-space design, not real navigation.
- Automated movement and landing tests verify the two routes, public lifts, the existing atrium pair and the single-floor map. Manual GPU walk-through remains pending.
- Cloud browser check loaded v1.94 and confirmed that the 3F map shows both access types and a single 4F tab opens the unified floor plan. The browser reported 3D 未啟用; this is a map UI check, not a player walk-through.

### v1.95 — Public floor walking and dining access

- A simulated player uses the same collision-limited `moveInRoom`, wall clipping, crossing and landing functions as the live game. In public 3F/4F/5F/B1/B2 game rooms, it reaches the next public floor from a normal spawn and walks back from the receiving landing; the two independent 3F/4F transitions are exercised separately.
- Moved the fictional 4F food counter interaction, doorway and wayfinding label to the existing west-gallery counter, leaving clearance from the atrium void. The map fixture shares the same anchor. Tests approach the 4F and B2 food counters at multiple lateral offsets.
- These are programmatic movement checks, not GPU-rendered player walk-throughs or evidence of surveyed real-world spacing. Physical visual acceptance remains pending.

### v1.97 — Public 4F retail and wider service gallery

- The provided official T2 4F capture shows multiple dining, café and tea tenants in the side gallery. Gameplay retains a compressed, fictional arrangement, not a claim about which current tenant is at a surveyed coordinate.
- Widened the game's rear service gallery while preserving the atrium void, 3F escalator and independent lift. Four counters now share the authored floor-space model, with separate signs, themed merchandise displays, staff, merchandise stock, interactive thresholds and map names. Two new travel foods have inspectable catalog artwork; existing purchased items and store keys are preserved.
- Added a movement-function simulation from the 3F public hall via escalator, through all four retail thresholds, purchases and backpack balance/inventory checks, then back down. This is not a GPU-rendered walk or a surveyed measurement of the real terminal.

### v1.98 — Shared responsive airport map overview

- T1 and T2 3F game maps now have broad north/south wing silhouettes inspired by the provided official 3F overview captures, with their existing scene identifiers and player-marker projections retained. The view remains a stylized game map, not measured site navigation. No 3D geometry, navigation rule or quest state changed in this release.
- Reduced redundant fixture text and moved overlapping labels; preserved shop names. Desktop map has a wider dialog; mobile uses the entire viewport, both rendering the same SVG.
- Added buttons and pointer/wheel zoom, drag and pinch handling with a gesture guard so dragging cannot activate a map teleport. Reset restores fit; switching floors resets the view. Actual handheld pinch validation remains pending; the 390px browser layout and desktop zoom/drag were checked separately.
