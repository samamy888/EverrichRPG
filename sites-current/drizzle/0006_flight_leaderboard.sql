CREATE TABLE flight_rank_runs (
 id TEXT PRIMARY KEY NOT NULL,
 uid TEXT NOT NULL REFERENCES auth_accounts(uid) ON DELETE CASCADE,
 topic TEXT NOT NULL CHECK (topic IN ('security','demo')),
 questions_json TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 expires_at INTEGER NOT NULL,
 final_choices TEXT,
 finished_at INTEGER
);
--> statement-breakpoint
CREATE INDEX flight_rank_runs_expiry ON flight_rank_runs(expires_at);
--> statement-breakpoint
CREATE INDEX flight_rank_runs_player ON flight_rank_runs(uid,created_at);
--> statement-breakpoint
CREATE TABLE flight_best (
 uid TEXT NOT NULL REFERENCES auth_accounts(uid) ON DELETE CASCADE,
 topic TEXT NOT NULL CHECK (topic IN ('security','demo')),
 speed INTEGER NOT NULL,
 correct INTEGER NOT NULL,
 outcome TEXT NOT NULL CHECK (outcome IN ('success','short','stalled')),
 achieved_at INTEGER NOT NULL,
 PRIMARY KEY(uid,topic)
);
--> statement-breakpoint
CREATE INDEX flight_best_rank ON flight_best(topic,speed DESC,correct DESC,achieved_at ASC,uid ASC);
