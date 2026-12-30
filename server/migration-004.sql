-- Teachers start and pause games; team changes need the teacher's approval.
ALTER TABLE assignments ADD COLUMN is_open INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS requests (id INTEGER PRIMARY KEY, class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE, team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE, asked_by INTEGER NOT NULL REFERENCES users(id), name TEXT, add_emails TEXT, remove_emails TEXT, created_at INTEGER NOT NULL, UNIQUE(team_id));
