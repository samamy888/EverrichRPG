CREATE TABLE auth_accounts (
 google_sub TEXT PRIMARY KEY NOT NULL,
 uid TEXT NOT NULL UNIQUE REFERENCES social_players(uid) ON DELETE CASCADE,
 created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE auth_sessions (
 token_hash TEXT PRIMARY KEY NOT NULL,
 google_sub TEXT NOT NULL REFERENCES auth_accounts(google_sub) ON DELETE CASCADE,
 client_id TEXT NOT NULL,
 expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX auth_sessions_expiry ON auth_sessions(expires_at);
--> statement-breakpoint
CREATE TABLE auth_challenges (
 nonce_hash TEXT PRIMARY KEY NOT NULL,
 expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX auth_challenges_expiry ON auth_challenges(expires_at);
