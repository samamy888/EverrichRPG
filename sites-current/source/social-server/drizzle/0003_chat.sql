CREATE TABLE IF NOT EXISTS social_chat (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 channel TEXT NOT NULL,
 author_uid TEXT NOT NULL REFERENCES social_players(uid) ON DELETE CASCADE,
 message TEXT NOT NULL CHECK(length(message) BETWEEN 1 AND 180),
 sent_at INTEGER NOT NULL CHECK(sent_at>=0)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS social_chat_channel ON social_chat(channel,id DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS social_chat_sender ON social_chat(author_uid,sent_at DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS social_chat_expiry ON social_chat(sent_at);
