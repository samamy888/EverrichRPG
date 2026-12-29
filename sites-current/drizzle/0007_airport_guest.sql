-- Explicitly enabled device-local guest identities. Old unclaimed player
-- rows become visible only after their credential has been proven again.
CREATE TABLE social_guest_accounts (
 uid TEXT PRIMARY KEY NOT NULL REFERENCES social_players(uid) ON DELETE CASCADE,
 created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE VIEW social_active_accounts AS
 SELECT uid FROM auth_accounts UNION SELECT uid FROM social_guest_accounts;
