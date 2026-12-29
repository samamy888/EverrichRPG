# v2.15 · TPE check-in hall cutaway

Reported symptom: 3D scenery changes, disappears or clips while walking in the TPE check-in hall.

- T1: fixed opaque overhead canopy directly occluded the avatar from the stock isometric camera in parts of the rear aisle. Modelled a ray sweep through the original geometry (118 elevated intersections in the sampled hall grid).
- T2: the low entrance soffit was toggled as one object based on the player's position and a line to the camera; at x=0 the old rule toggled twice during a straight north/south walk.
- Both halls now use explicit, camera-type-dependent stable overhead cutaways. Full ceilings return in first person; in third person the overhead surface stays cut away throughout walking and orbit. Walls, floor, signs, counters, interactables, collision layout and saves are not modified. Orbit's generic structure culling skips these overhead groups.
- Automated movement drives both rooms along clear aisles across hundreds of frames, checks stock/orbit visibility and first-person restoration. Built release and 461 of 470 tests pass; same nine pre-existing failures. The cloud browser cannot initialize WebGL2, so this is not an actual hardware-rendered walking acceptance test.
