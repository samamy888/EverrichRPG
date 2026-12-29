# EverrichRPG account, social and flight API (v2.17)

The public Site allows device-local guest multiplayer in Airport RPG. Google Identity Services is an optional account provider, and remains mandatory for Knowledge races and leaderboard submissions. All multiplayer APIs require a server-verified identity. Weather and health remain public. Character, inventory,
currency and quest saves remain browser-local; account UID is shared across
devices. The server does not store Google email, name, OAuth access tokens, or
refresh tokens.

## Configure Google sign-in

1. Open Google Cloud Console → Google Auth Platform → Clients.
2. Configure the app branding/audience and create an OAuth client of type Web
   application. Add the exact **Authorized JavaScript origin**:
   `https://airport-rpg.wenhui.chatgpt.site`.
   The app uses the GIS popup callback, not OAuth code exchange; no redirect URI
   or client secret is used by this app. If the Google app is in testing mode,
   add intended testers; publish its consent configuration when appropriate.
3. In the existing Site's environment variable settings set `GOOGLE_CLIENT_ID`
   to the public client ID ending in `.apps.googleusercontent.com`. Do not enter
   the Client Secret, password, or access token.
4. Redeploy the current release after changing runtime variables. Verify
   `GET /api/auth/status` gives configured:true, then test a real Google login
   with two distinct accounts. Without configuration, airport guest multiplayer and knowledge solo play work.

Official integration:
https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

## Authentication and migration

- GET /api/auth/status: configured, public clientId, and optional user {uid,nickname}.
- POST /api/auth/challenge: one-time, time-limited nonce.
- POST /api/auth/google: Google credential JWT; optional browser legacyToken.
  Verifies signature with Google rotating keys, issuer, audience, expiry, nonce.
  First verified login issues a server UID. Existing browser UID is linked only
  if the verified legacy bearer matches an unclaimed record; the user may opt out.
- POST /api/auth/logout: invalidates the opaque session and clears its cookie.
- Cookie: HttpOnly, Secure, SameSite=Lax; only hashed session tokens are stored.
- POST /api/social/guest creates or restores an airport-only identity using a Secure, HttpOnly cookie and a hashed secret. A proven old unbound device token can re-enable its original UID; a Google-bound UID can never be accessed via the guest cookie. Public player identities expose game data, not Google personal data.

## Airport multiplayer

- GET/POST /api/social/me reads/updates the authenticated player's profile.
- /api/social/friends, invite, respond, remove and visit/:uid are authenticated.
- /api/social/public-island/:uid exposes island title (not greeting) for known UID.
- /api/social/presence, online, chat and signature require an active guest or Google UID.
- Presence uses D1-backed HTTPS polling rather than WebSocket frame sync, with
  idle backoff and rate limits. Guests join automatically once their character is created. Guest ownership is browser-local; clearing cookies may lose access. Anonymous account creation and chat sending retain rate limits.

## Knowledge race

- GET /api/flight/rooms: room summaries for the signed-in player only.
- POST /api/flight/invite: target UID + validated ordered 8-question bank.
- POST /api/flight/respond: invited player accepts or declines.
- POST /api/flight/start: host starts both players from same server timestamp.
- GET /api/flight/room/:id: members only, shared bank after acceptance, own
  answers and opponent score/progress; no public room directory.
- POST /api/flight/answer: sequential choice (or null for miss). Server derives
  score and progress; duplicate retries cannot earn extra points. This is casual
  cooperative/competitive play, not a secure examination or anticheat platform.
- POST /api/flight/leave: cancels unfinished room, removes question data. Expired
  records cannot be accessed; cleanup is bounded and opportunistic.
- Excel/JSON imports are local for solo play. A room invitation explicitly shares
  only that round's 8 selected questions with the invited player.

## Verification

Run:
```
node --test social-server/api.test.mjs social-server/auth.test.mjs social-server/flight-rooms.test.mjs
npm run test:quick -- tests/knowledge-visual.test.js tests/excel-bank.test.js tests/flight-gpu.test.js tests/flight-speed-visuals.test.js
npm run build
node scripts/build-sites-worker.mjs
node --test social-server/site-integration.test.mjs
```
Hosted Worker binds D1 as DB. Preserve migrations 0000 to 0007; do not edit or
delete already-applied migrations. The SQL fixture tests verify auth and two
independent players, but do not substitute for a live Google-account check.

## 公開題庫起飛排行榜（v2.06）

- GET `/api/flight/leaderboard?topic=security|demo`：訪客可讀取前 30 名、登入者自己的最佳排名；僅公開遊戲暱稱、速度、答對題數和結果，不回傳 UID、email 或 Google 帳號資料。
- POST `/api/flight/leaderboard/start`：已登入玩家取得官方題庫隨機 8 題與專屬 run ID。
- POST `/api/flight/leaderboard/finish`：僅接受本人尚有效的 run ID 及答案序列，伺服器重算速度並保留單一最佳成績。同分依先達成者排序。可於準備畫面取消參加排行。
- 自訂題庫及雙人房間不計入公開排行榜，避免自訂或難度不一的題目混排行。這是休閒遊戲，公開題庫並非防作弊的正式測驗。
