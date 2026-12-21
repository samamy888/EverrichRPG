CREATE TABLE IF NOT EXISTS social_signatures (
  uid TEXT PRIMARY KEY NOT NULL REFERENCES social_players(uid) ON DELETE CASCADE,
  signature TEXT NOT NULL CHECK(length(signature) BETWEEN 1 AND 60)
);
