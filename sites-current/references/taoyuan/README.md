# 桃園機場 RPG 空間參考與 Dots 交接

遊戲程式在 ../../source，交接版 463f3bf，修改版 fd972a4。根目錄為舊 IIS 專案。

[官方來源](https://map.taoyuan-airport.com/) · [十三層總覽](official-overview.jpg) · [一航局部對照](compare.html) · [完整對照](T1-T2.html)

下載後以瀏覽器開啟 T1-T2.html，可離線檢視。官方網站截圖保留來源署名，僅供核對，不可當作遊戲素材或打包部署。中央放大圖可能截掉兩翼，請同時看全景。遊戲沒有獨立樓層圖的欄位以空缺表示。

## 優先處理

- 一航 3F 依 official-gates.jpg 轉正視角校正為上 A、下 B。同步檢查遊戲座標轉換、通道、箭頭、落點、導航及碰撞，避免只交換文字或重複翻轉。
- 一航 1F 參考 official-1f-filtered.jpg，核實六列櫃檯島、兩處手扶梯及入境側的相對關係。遊戲現為橫排簡化版。2F 入境查驗位置待確認。
- 先完成一航再處理二航。保留 WebGPU 進場、舊存檔與分航廈進度。全套測試基線 359 通過、8 項既有失敗。勿觸發 main 的舊 IIS 工作流程。

## 圖片索引

|樓層|官方全景|官方放大|改前|改後|
|---|---|---|---|---|
|T1-B2|[圖](floors/T1-B2-wide.jpg)|[圖](floors/T1-B2.jpg)|—|—|
|T1-B1|[圖](floors/T1-B1-wide.jpg)|[圖](floors/T1-B1.jpg)|—|—|
|T1-1F|[圖](floors/T1-1F-wide.jpg)|[圖](floors/T1-1F.jpg)|[圖](floors/before-T1-1F.jpg)|[圖](floors/after-T1-1F.jpg)|
|T1-2F|[圖](floors/T1-2F-wide.jpg)|[圖](floors/T1-2F.jpg)|—|[圖](floors/after-T1-2F.jpg)|
|T1-3F|[圖](floors/T1-3F-wide.jpg)|[圖](floors/T1-3F.jpg)|[圖](floors/before-T1-3F.jpg)|[圖](floors/after-T1-3F.jpg)|
|T1-4F|[圖](floors/T1-4F-wide.jpg)|[圖](floors/T1-4F.jpg)|—|—|
|T2-B2|[圖](floors/T2-B2-wide.jpg)|[圖](floors/T2-B2.jpg)|—|—|
|T2-B1|[圖](floors/T2-B1-wide.jpg)|[圖](floors/T2-B1.jpg)|—|—|
|T2-1F|[圖](floors/T2-1F-wide.jpg)|[圖](floors/T2-1F.jpg)|[圖](floors/before-T2-1F.jpg)|[圖](floors/after-T2-1F.jpg)|
|T2-2F|[圖](floors/T2-2F-wide.jpg)|[圖](floors/T2-2F.jpg)|[圖](floors/before-T2-2F.jpg)|[圖](floors/after-T2-2F.jpg)|
|T2-3F|[圖](floors/T2-3F-wide.jpg)|[圖](floors/T2-3F.jpg)|[圖](floors/before-T2-3F.jpg)|[圖](floors/after-T2-3F.jpg)|
|T2-4F|[圖](floors/T2-4F-wide.jpg)|[圖](floors/T2-4F.jpg)|[圖](floors/before-T2-4F.jpg)|[圖](floors/after-T2-4F.jpg)|
|T2-5F|[圖](floors/T2-5F-wide.jpg)|[圖](floors/T2-5F.jpg)|[圖](floors/before-T2-5F.jpg)|[圖](floors/after-T2-5F.jpg)|

[一航新版 1F 接機](floors/after-T1-claim.jpg) · [A12 改前](floors/before-T1-A12.jpg) · [A12 改後](floors/after-T1-A12.jpg) · [中庭上層改前](floors/before-T2-deck.jpg) · [中庭上層改後](floors/after-T2-deck.jpg)
