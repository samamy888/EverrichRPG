CREATE TABLE flight_rooms (
 id TEXT PRIMARY KEY NOT NULL CHECK(length(id)=32),
 host_uid TEXT NOT NULL REFERENCES auth_accounts(uid) ON DELETE CASCADE,
 guest_uid TEXT NOT NULL REFERENCES auth_accounts(uid) ON DELETE CASCADE,
 phase TEXT NOT NULL CHECK(phase IN ('pending','ready','running','finished','cancelled')),
 questions_json TEXT NOT NULL,
 host_choices TEXT NOT NULL DEFAULT '[]',
 guest_choices TEXT NOT NULL DEFAULT '[]',
 created_at INTEGER NOT NULL,
 start_at INTEGER,
 expires_at INTEGER NOT NULL,
 CHECK(host_uid<>guest_uid),
 CHECK(expires_at>=created_at)
);
--> statement-breakpoint
CREATE INDEX flight_rooms_host ON flight_rooms(host_uid,created_at DESC);
--> statement-breakpoint
CREATE INDEX flight_rooms_guest ON flight_rooms(guest_uid,expires_at);
--> statement-breakpoint
CREATE INDEX flight_rooms_expiry ON flight_rooms(expires_at);
