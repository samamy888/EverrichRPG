# v2.16 · T2 departure spine direction

Align the actual fictional 3F departure route with its existing terminal diagram. Check-in to security now crosses the north (-Z) facade, rather than the east (+X) doorway. The check-in facade has a real opening matching the shared passage position; adjacent kiosks and the display are shifted clear, the quest marker points to the new threshold, and the stock orthographic camera faces north with W moving toward -Z.

The former horizontal checkpoint room is rotated in world space. Its floor bounds, blocked region, checkpoint fixtures, staff, crowd routes, signs and both doors use the same northbound coordinates, with check-in to the south and atrium to the north. The atrium's reciprocal entrance is on its south edge; the other atrium exit and existing escalator are kept. Existing IDs, quest progression, inventory, saves, debug/formal rules and airport transfers remain. T1's 1F escalators already lead north, and its separate A/B wing topology is unchanged.

Regression tests walk from the curb through check-in, both game checkpoint interactions, and the atrium threshold using collision-limited movement; compare map marker ordering and check the physical north facade opening. Cloud GPU rendering remains unavailable, so automated simulation is not a hardware visual acceptance test. These are stylized game coordinates, not actual security operational layouts.

### v2.21 視角修正

報到大廳及出境安檢採與下車區相同的約 30° 水平旋轉、約 36° 斜俯視角；T1/T2 一致。原本 T2 北向動線的相機 yaw=0 是直向視角，不再強制套用。W/S 仍依原北向世界座標運作，安檢入口位置、碰撞、地圖投影及第一人稱不變。第三人稱重置、入場、桌面與直式手機投影、北向走測及屋頂切面均以既有測試驗證。快速＋相關 74/74、完整 479/479；GPU 實機畫面仍需確認。
