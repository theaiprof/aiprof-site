-- Invites must be accepted, the notice must be agreed, removals survive self-deletion, sign-in lasts 12 hours.
ALTER TABLE team_members ADD COLUMN accepted_at INTEGER;
ALTER TABLE users ADD COLUMN agreed_at INTEGER;
CREATE TABLE IF NOT EXISTS bans (class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE, email_hash TEXT NOT NULL, PRIMARY KEY(class_id,email_hash));
UPDATE sessions SET expires_at=MIN(expires_at, (unixepoch()+43200)*1000);
