# Airport RPG Friends API
This backend stores only character UID and an opaque bearer credential digest,
nickname, island title, optional welcome text, invite quota, and friend links.
Travel, clothes, money, and task saves remain local. Friendship is mutual only
after explicit acceptance. Island metadata is read-only; known UIDs can be
looked up by authenticated players, but only trusted friends can retrieve
the custom greeting. There is no public island directory.
Presence is an opt-in view of nearby avatars; quest, combat, money, pickups,
and other gameplay state are not synchronized.

## Endpoints and auth
- `GET /health`: the worker is deployable and its D1 schema is available.
- `GET /api/social/me`: `{player:null}` without credentials, or the authenticated profile.
- `POST /api/social/me` with `{nickname,islandName?,greeting?}`: provision without
  Authorization (201, `{player,token}`), otherwise update/return the same UID
  (200, `{player}`). Never display or transmit the token in invite links. Keep it
  local to the browser and send `Authorization: Bearer …` on subsequent API calls.
- `GET /api/social/friends`: `{friends,incoming,outgoing}`, arrays of `{uid,nickname}`.
- `POST /api/social/invite`: `{uid}`; `POST /api/social/respond`: `{uid,accept}`.
- `GET /api/social/visit/:uid`: authorized friends get `{island:{uid,nickname,islandName,greeting}}`.
- `GET /api/social/public-island/:uid`: authenticated players get that island by UID,
  with the same fields but `greeting` always empty. Unknown UIDs return 404.
- `POST /api/social/presence`: upload `{room,x,y,z,yaw,moving,look,wear}` and get
  `{self,players:[{id,name,x,y,z,yaw,moving,look,wear}]}`, excluding the requesting
  player. Use the generated playable-zone list, split flight IDs, or a public
  `home:<UID>` for an existing owner. Distinct island UIDs are distinct rooms.
  Friendship is not required to visit a public island, but authorization is.
  Room avatar IDs are ephemeral (not player UIDs). Nicknames come from the
  authenticated profile; only approved look and equipped outfit IDs are accepted.
- `GET /api/social/online`: authenticated, read-only list of active opt-in players
  across zones (`{players:[{name,room,self}],more}`, up to 48). Home rooms
  appear as `public-island` without owner UID, actual island name, coordinates,
  outfit, or private profile values. An active caller is included first.
- `DELETE /api/social/presence`: best-effort leave the current room. Presence
  has one active row per UID and expires after 12 seconds without a heartbeat;
  indexed reads hide expired rows immediately, and opportunistic bounded sweeps
  prune them once polling resumes. Multiple tabs represent the same player, not
  separate characters.
- Clients should poll around 0.7–1.0s while moving, 1.8–2.5s idle; suspend when
  hidden/disconnected. Throttle responses use HTTP 429. Exact movement updates
  are quantized, and an unchanged snapshot writes at most every 4 seconds.
  This is D1-backed HTTPS polling, not WebSocket frame synchronization.
- Mutations require JSON and the configured site's exact browser Origin; all
  social JSON is non-cacheable. The backend defaults to the request URL's origin
  and has no wildcard. An optional explicit `SOCIAL_ALLOWED_ORIGIN` permits a
  separate frontend (one origin). This endpoint is not a public UID directory.

## Build and verification
`api.mjs` exports the named `handleSocial(request,env)` handler and a Worker ES
module default export. It uses native Web APIs and a D1 binding called `DB`;
there are no runtime dependencies. Copy `drizzle/` (schema + migration journal) to
the top level of the Sites checkout and declare `"d1": "DB"` in its hosted
Worker manifest. Sites copies the folder into the deployment artifact and runs
its schema migrations before the Worker. To host standalone, copy `api.mjs` as
the sole Worker source; for an integrated Worker, route `/api/social/*` and
`/health` to its named handler and serve static frontend assets independently
from those routes. The standalone backend has no front-end asset requirement.

Run `node --test api.test.mjs` (Node 24+) for a real SQLite schema and a D1 API
adapter. Then verify `/health` after deployment and exercise two isolated browser
identities (create, invite, accept, visit, deny anonymous). These local tests do
not assert that a hosted D1 binding is active.

## Scope
Browser storage is not a portable account. Losing the browser's profile token
means losing access to that friend's identity; there is currently no account
recovery. Never silently replace an invalid token with a new UID. Invite rate
limits (18 attempts/hour/profile), bounded metadata, and the relationship cap
(100 combined links/profile) help with abuse. An internet-scale rollout should
add a hosting-layer registration abuse limit and authenticated recovery rather
than increasing the client rate alone.
