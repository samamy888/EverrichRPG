CREATE TABLE social_presence (
 uid TEXT PRIMARY KEY NOT NULL REFERENCES social_players(uid) ON DELETE CASCADE,
 avatar_id TEXT NOT NULL,
 room TEXT NOT NULL,
 x REAL NOT NULL,
 y REAL NOT NULL,
 z REAL NOT NULL,
 yaw REAL NOT NULL,
 moving INTEGER NOT NULL,
 look TEXT NOT NULL,
 wear TEXT NOT NULL,
 seen_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX social_presence_by_room ON social_presence(room, expires_at DESC);
--> statement-breakpoint
CREATE INDEX social_presence_expiry ON social_presence(expires_at);
