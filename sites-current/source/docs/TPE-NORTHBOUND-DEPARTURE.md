# v2.16 · T2 departure spine direction

Align the actual fictional 3F departure route with its existing terminal diagram. Check-in to security now crosses the north (-Z) facade, rather than the east (+X) doorway. The check-in facade has a real opening matching the shared passage position; adjacent kiosks and the display are shifted clear, the quest marker points to the new threshold, and the stock orthographic camera faces north with W moving toward -Z.

The former horizontal checkpoint room is rotated in world space. Its floor bounds, blocked region, checkpoint fixtures, staff, crowd routes, signs and both doors use the same northbound coordinates, with check-in to the south and atrium to the north. The atrium's reciprocal entrance is on its south edge; the other atrium exit and existing escalator are kept. Existing IDs, quest progression, inventory, saves, debug/formal rules and airport transfers remain. T1's 1F escalators already lead north, and its separate A/B wing topology is unchanged.

Regression tests walk from the curb through check-in, both game checkpoint interactions, and the atrium threshold using collision-limited movement; compare map marker ordering and check the physical north facade opening. Cloud GPU rendering remains unavailable, so automated simulation is not a hardware visual acceptance test. These are stylized game coordinates, not actual security operational layouts.

### v2.21 視角修正

報到大廳及出境安檢採與下車區相同的約 30° 水平旋轉、約 36° 斜俯視角；T1/T2 一致。原本 T2 北向動線的相機 yaw=0 是直向視角，不再強制套用。W/S 仍依原北向世界座標運作，安檢入口位置、碰撞、地圖投影及第一人稱不變。第三人稱重置、入場、桌面與直式手機投影、北向走測及屋頂切面均以既有測試驗證。快速＋相關 74/74、完整 479/479；GPU 實機畫面仍需確認。

### v2.22 雙入口與安檢大廳

依使用者指定的高雄遊戲場景設計：二航報到北側左右各有一個明確開口及獨立成對的轉場，均通到同一安檢大廳；返回也對應正確入口。大廳加寬至與遊戲報到大廳同寬、兩排各三個原創遊戲拱門、兩側休息區、兩個任務互動點仍依序完成，並維持斜俯視牆面切面。這是遊戲場景，不代表實際桃園機場安檢設施、比例或作業方式。T1 既有雙手扶梯及獨立任務保持不變。

同步兩個入口的 3D 開口、碰撞、雙向落點、黃色任務導引、3F 地圖和小地圖。修正室內手扶梯使用過寬通用門框碰撞而擋住左入口的問題，保留真正扶梯欄杆與平台阻擋。從報到櫃檯步進模擬至左右任一入口、安檢/查驗、中庭，再驗證左右返回落點，均通過；既有 T1/4F 扶梯及正式通關條件保留。快速加相關測試 86/86，完整 479/479。未完成 GPU 實機角色走測，不宣稱為真實街景復刻。
