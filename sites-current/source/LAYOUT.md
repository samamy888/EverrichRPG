# T2 3F traveler route

Public topology reference: https://web.taoyuan-airport.com/floormap
Duty-free area and themed waiting rooms: https://ppp.mof.gov.tw/pmof/epaper/topic/detail?webcontId=1344

The preview uses metres as the game unit. The retail hall, windows, corridor, furniture and seating are design estimates. No dimension on this draft is a verified survey measurement. The game layout is a short fictional traveler route reflecting the public placement of duty-free shopping and gate waiting areas, not a route map for airport navigation. The perfume mirror and forest are fictional.

## Evidence record and update rules
- `atlas.js` is the public source index. No artwork, photographs or imagery were imported.
- Public plans supply floor and adjacency constraints, not interior dimensions.
- Only a released plan with a verified scale or a verified measurement may replace an estimate. Record source, date, unit and measured segment alongside the replacement.
- C8 is an inspiration for the game's original movie alcove. The D10 visual reference is separate and is not assigned an adjacent gate.
- National maps and 3D services have not been checked for building-level coverage, or terms for downloading and reusing assets in the game.

## Central exterior calibration
OSM way 9847872, v18, is only the central building. Separately mapped concourses are excluded. The east/north outline is in a separate ODbL-1.0 JSON. Local WGS84 east/north distances use radii of curvature at the footprint centroid; a rotating bounding rectangle gives approximately 201.6 × 150.4 m. This is a map-derived outer envelope, not a survey or verified wall dimension.
Compared visually against NLSC WMTS orthophoto PHOTO2025 and subdivided building-outline layer BUILDX (z18). Imagery watermark and service layer designation may differ, so no capture year is claimed. No imagery or official building vector is embedded or republished. The 14 m elevation in the exterior massing is illustrative only and not a measured height. Playable interior dimensions are unchanged.

## Whole-airport gameplay graph
The preview covers the curbside entry, the T1/T2 Skytrain theme, check-in and gate areas, T2 3F shopping and waiting, 4F garden, the separate 5F viewing area, the D pier and T3 North Concourse. These are compressed and independently rendered scenes. Route arrows and the in-game map are gameplay links, not public or restricted airport access instructions. T3's main terminal remains represented by a status note, not an open interior. Design and traveler photos are link references only. The independently calibrated T2 exterior was retained.

### 二航免稅街 A 版

新版使用銀灰玻璃窗框與折板天花，精品櫃採深色石材配木質，香氛櫃採淺石配暖光。位置、路線、試戴、鏡面動畫與霧林維持原樣。可用 `?zone=terminal&art=v10` 對照上一版的同一場景。

### 玩法更新

中庭上、下行電扶梯各用一條，角色從對應出口下梯。右上角小地圖與 M 鍵展開全區示意，選擇返回遊戲不會傳送。

### 二航連通步行路線

報到大廳 ↔ 挑高中庭 ↔ 免稅街 ↔ C 區候機廊。從地坪標線走過通道就換區，不必按 E；原有秘境、試戴、電扶梯與其他區域互動不變。

路線回歸測試：在 source 執行 `node --test tests/walk-passages.test.js`。

### 具名航廈入口

三段相通主線的六個方向都有實體門框、玻璃側翼與目的地牌。門洞位置就是換區線；只穿過中央開口才換區。

### 全區實體入口

一般步行路線共 13 條雙向連線 26 個入口，門牌、門洞與小地圖標記共用換區座標。霧林回程穿過原拱門；進霧林仍使用香氛鏡子。航廈電車與中庭手扶梯保留獨立搭乘互動。一樓、三樓、四樓及五樓連線是遊戲示意。

### 實景回補第一批

照片索引見 field-notes.html。3F 出境下車區已重做入口與接送車道。二航報到屋架、中庭圓燈、C8 灰白／紅椅電影意象、D 區裝修材質、5F 南側戶外露台、電車與北廊候機座區均依公開角度校正，未聲稱實測或全區等比例。

### 一航 A 區：實照選段與模型比例

A 與 B 各有獨立地圖及入口。A 區以前後兩張 2026 年實景取材，重建 A7 一帶橫向藍燈、深色天花、服務台及 A1–A3 下層候機座區；設計縮編在同一可走場景。模型公尺值：46 × 9.2 主廊、3.15 天花、1.68 落差。上述數值是照片相對比例和玩法調整的模型估值，不是測量資料。官方公開資料只確認一航 A1–A9，未核實各門距離。

### 三航北廊廳公開尺寸版

依移民署引用機場公司的公開資料：全長 738 公尺、候機空間挑高 13 公尺。模型沿長軸為 738 units，候機剖面天花淨高模型值 13 units，1 unit = 1 m。D11–D18 可連續走完全段；廊寬 34 公尺、門距、步道分段及速度是遊戲估值。模型只開放北廊出境層，採分段實例化與鏡頭近區繪製。

### 地圖快速傳送

大地圖可點選一般區域直接抵達入口；目前區域不會重載。點選或鍵盤 Enter／空白鍵都可操作。霧林首次仍要經香氛鏡子發現，之後才加到快速傳送。步行換區保留。

### 二航開場方向連續

下車區與報到大廳的入口採相同 x 中線；向上入內在大廳畫面下側出現、朝內繼續走，掉頭向下由同一扇門回到外面。轉乘站門移到報到大廳左側，避免兩扇門重疊。

### 手機 HUD 第一階段

直向與橫向手機：只保留區名、選單、小地圖與搖桿。靠近可互動點才顯示對應動作；攻擊與體力限秘境。圖資、旅費、收藏、操作說明和重置集中在選單。舊版手機介面可加 `?hud=classic` 對照；這不會開新存檔。桌機鍵盤與原本動線保留。

### 實拍對照：二航中庭接免稅街

本輪以旅客區實拍的相對關係為準：中庭鋼桁架與藍色天窗、雙電扶梯旁的上層欄板、堆疊式圓燈、沿街展示島、弧形免稅店門頭及吊掛藍色導覽。所有紋理、導覽圖像與店面都是原創簡化建模；未納入原照、品牌或現場人像。保留遊戲壓縮比例，沒有從透視照片換算實際尺寸。主走道、電扶梯與秘境玩法維持，展示島新增小地圖輪廓與碰撞。

舊版對照可用 `?zone=atrium&art=v21` 或 `?zone=terminal&art=v21`。

### 二航美妝長廊

候機走廊靠免稅街的一端，以玩家的四張旅客區照片為造型參考：藍灰雲紋地毯、黑色低天花與圓燈、暖光壁架、白色開放島櫃。保留一條連續主走道、C8 影像角與候機室，不增加換圖點。前側櫃刻意較低以讓手機鏡頭看得見角色。造型、陳列及尺寸是原創遊戲配置，沒有使用品牌或實景圖檔。舊版可用 `?zone=gateWalk&art=v22` 對照。

### 全區美術驗收

大地圖 14 個機場節點（含中庭上下層）與霧林，全數有場景收尾處理。以公開旅客區資料為基礎，並用玩家實拍完成中庭、免稅街、美妝長廊、精品與步道區的視覺校正。不同照片中的空間是依遊戲路線拼接，不能推論真實相鄰關係。D 區步道可搭乘，兩端開放進出，主走道不受碰撞影響；輪廓在小地圖呈現。沒有把實拍或航照放進公開資產。三航主體與其餘非試玩範圍不建模，北廊公表長度與挑高之外，不宣稱 1:1。上一輪對照：加 `&art=v23`（須有其他 query）。

### 高雄第一段（雙機場開場）

新遊戲從高雄 KHH 國際線下車區開始。高雄 3F 下車區、報到大廳、港都主題候機廊目前可探索；其他航廈區域尚未做。本版只重建旅客看得到的視覺特色，遊戲接門、區域縮尺、陳設及藝術做了原創重組，不是實際安檢動線或現行登機指引。公開照片僅供對照，不直接嵌入。桃園既有場景保留，台灣機場地圖可往返；旅費和收藏不會因切換而清空。

### 高雄航廈圖擴建

高雄大地圖擴為七區。3F 由下車區、報到大廳、東翼（21–26）、西翼（27–32）構成；既有港都主題保留在西翼，東翼新增濕地候鳥意象。公開區新增國際線 1F 迎客大廳、旅客連通廊與國內線 1F 大廳。高雄官圖只用於樓層、分區與連通關係；遊戲門位、跨樓層轉場、長度、櫃位、美術陳列是縮編與原創，不是實際導航。桃園未改動。
