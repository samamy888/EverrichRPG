# v2.25 shared TPE gameplay scale (phase 1)
Evidence: official public indoor map https://map.taoyuan-airport.com/ directly inspected on the connected Windows browser on 2026-12-29. Rotated terminal plans, same zoom 16 and gate-only filter: T2 C and D approximately equal lengths; T1 A/B also approximately equal, T2 about 1.25× T1. This is a rounded visual ratio, not field measurements. See original reference images in the handoff repository, sites-current/references/taoyuan/floors/. No official artwork copied into the game.
 
| Wing | v2.24 gameplay length | v2.25 gameplay length |
|---|---:|---:|
| D | 52 | 100 |
| C | 86 | 100 |
| A | 78.77 | 80 |
| B | 56.6 | 80 |

- Actual 3D floor shells, shop/seat/belt collision, room bounds, movement and reciprocal terminal links extend using calibratedWings. Existing chunk identities, furnishings, mission points, room IDs and all previous playable wing coordinates are preserved; new floor chunks fill only the added margins.
- The dual/T1 3F overview projects both local axes at 3.4 SVG units per game unit, not independent 340px stretching. T2 wing and T1 wing proportions now match the calibrated lengths; A/B existing hub doors align without moving old coordinates. The separate T2 detail map remains a schematic, with wing coordinates recalculated from the same runtime bounds. No measured real-world metre claim.
- The official map showed Y junctions in T1 and long connected wings on T2 2F. Those detailed structural rebuilds, verified gate number positions, tenant and vertical transport placements are phase 2 onward. Keep formal/debug gameplay restrictions and existing spawn/quest/alias compatibility; game is not a real navigation tool.
- Verification: existing full regression suite plus tests for shared scale, continuous floor coverage, old chunk stability, and wing hub alignment. Existing simulated avatar walk/collision tests cover both directions of both terminal links. GPU actual walking must be verified separately on the local connected computer.
