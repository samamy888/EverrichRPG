# v2.19 — Airport RPG regression audit

Baseline v2.18: 479 tests, 470 passing and 9 failing (all pre-existing). This release addresses the causes rather than suppressing failures.

| Previous failure | Cause and corrective direction |
|---|---|
| Passenger population | A12 and A13 were split from legacy `transfer`; both are custom rooms, so their missing room crowd prevented the live renderer from mounting passengers. Define actual station rosters, verify coverage of passenger zones and leave the boarding/spawn/exit approaches open. |
| Scene art briefs | Old art indexes covered the previous 19-room set, not the current Taoyuan registry. Keep a named, honest game-scale reference brief per actual room, including both stations. This is internal review metadata, not a new player menu. |
| Collectible details | Adding non-wearable merchandise reused the old collectible category. Keep collectibles distinct from ordinary bought items; retain the same images, descriptions and quantity, no equipment action. |
| Home save restoration | The previous test matched a literal expression predating saved map destination support. Verify home priority and persistence behavior through shared production logic instead. |
| KHH 2F corridor camera | The previous text assertion expected standing height; the production camera also supports sitting. Verify real camera projection behavior with the runtime logic and retain the corridor and seated height handling. |
| KHH Tidelight invitation | Legacy MRT zone aliasing changed a debug-only expression. Verify official-release URL restrictions and secret access behavior, not the literal spelling of the expression. |
| Shop product assortment | The catalog grew from 13 wearable products to 24 items: 12 purchasable wearables, one exclusive quest reward, and 11 normal items. Preserve the expanded stock, verify individual shop ownership, payment, bag, and equipment restrictions. |
| Backdrop profile coverage | A12/A13 had no profiles after splitting the station. Add separate neutral indoor shell profiles, with geometry behind the train and outside player bounds. The wall is fictional/game-scale, not a survey of station infrastructure. |
| Backdrop/player overlap | The original test crashed on the missing profile rather than detecting overlap. Before the fix, all 45 valid profiles passed a 15×15 sample (10,125 points). Now test the entire registry (47 non-landmark airport rooms; 10,575 samples) plus each station train, boarding and player positions. Missing profile remains an explicit test failure. |

Result: **486 tests passed, 0 failed**, including seven newly added regression cases. Both A12 and A13 now have four travelers and independent dialog/name contexts. Movement paths were sampled for 120 seconds at 0.1-second intervals.

The public airport renderer requires usable WebGPU/WebGL2. Geometry tests, route/state and UI unit tests verify actual shared runtime logic but cannot establish physical device GPU appearance, walking comfort, occlusion or motion smoothness. No real Street View survey was performed in this regression patch; no existing real-world geography, maps, travel permissions, or game balance are changed.
