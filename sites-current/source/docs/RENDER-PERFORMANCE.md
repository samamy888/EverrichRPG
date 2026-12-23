# v2.14 Render optimization

## Verification baseline

v2.13 full source suite: 432 tests, 423 passed and 9 known failed. The baseline CPU runway benchmark used 300 frames, mock canvas methods (geometry, transforms, clipping and sorting only; no real canvas raster cost), 1363×936. Median ≈3.38 ms, p95 ≈12.23 ms, 1,344 fills and 551 strokes per frame. Values depend on the test machine; not a live-device FPS measure.

## Airport exploration

- Explicitly marked immutable opaque floor tiles share instanced meshes; geometries, materials, matrices and shadow flags stay unchanged. New batches use calculated bounds for renderer frustum culling. No collisions, scene names or interacting objects rely on merged tiles.
- Existing crowd instancing and configured distance range remain. Deliberately avoid reducing the detailed character geometry or globally changing NPC visibility without a real-device bottleneck measurement.
- Animated moving walkway markers are collected at construction and updated directly rather than scanning all terminal children each tick.
- Adaptive drawing buffer resolution: existing desktop/mobile maximum stays unchanged. Sustained slow frames lower DPR gradually, bounded at 75% of maximum; sustained fast frames restore it. No camera, CSS or input coordinate change.
- Actual Three scene construction proxies: Garden mesh submissions 130 → 66, D pier 124 → 40; floor submissions 66 → 2 and 88 → 4 respectively. These count objects, not real draw calls including render passes or FPS.

## Knowledge flight

- Same polygon source model and fixed camera; Three.js WebGL2 lazy-loaded only inside the flight game, after confirming a WebGL2 context.
- Persistent merged vertex-colored geometries, per-tile reuse, instanced runway stripes and lights, unchanged physics and visual gate fade.
- CPU remains the initial renderer. A successful GPU frame swaps canvas only during the briefing or result (not mid-race). Context lost, shader/import/render error returns to CPU.
- 461 aircraft polygons produce 1108 triangles. Modeled maximum about 18 grouped draw batches versus ~1,344 CPU painter fills per frame, not a measured FPS gain.
- GPU drawing-buffer pixel ratio adjusts gradually with hysteresis; no changes to movement/rules or model detail.

## Optional real-device diagnostics

- Airport: /airport.html?perf=1 — FPS, average frame time, DPR, draw calls where available.
- Knowledge: /knowledge.html?perf=1 — backend, FPS, frame/submit time, draw counts when GPU active.
- Force software fallback for comparison: /knowledge.html?renderer=cpu&perf=1

Compare the same viewport and scene after a short warmup. Test both at the same resolution on the same device. The cloud computer may not expose a real WebGL2/WebGPU device; do not infer real GPU performance from Node proxy measurements. If actual FPS shows geometry rather than pixel fill as the bottleneck, use measured per-zone LOD next.
