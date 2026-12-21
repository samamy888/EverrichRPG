CREATE TABLE social_players (
 uid TEXT PRIMARY KEY NOT NULL,
 credential_hash TEXT NOT NULL UNIQUE,
 nickname TEXT NOT NULL,
 island_name TEXT NOT NULL DEFAULT '初始之島',
 greeting TEXT NOT NULL DEFAULT '',
 invite_window INTEGER NOT NULL DEFAULT 0,
 invite_count INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE social_links (
 first_uid TEXT NOT NULL REFERENCES social_players(uid) ON DELETE CASCADE,
 second_uid TEXT NOT NULL REFERENCES social_players(uid) ON DELETE CASCADE,
 sender_uid TEXT NOT NULL REFERENCES social_players(uid) ON DELETE CASCADE,
 state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','friends')),
 created_at INTEGER NOT NULL,
 PRIMARY KEY (first_uid,second_uid),
 CHECK (first_uid < second_uid),
 CHECK (sender_uid IN (first_uid,second_uid))
);
--> statement-breakpoint
CREATE INDEX social_links_by_second ON social_links(second_uid, state);
