-- SIM-023 Kaveri Fresh, the live team game: one row per game run, one row of play per team.
CREATE TABLE IF NOT EXISTS games (id INTEGER PRIMARY KEY, class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE, sim_id TEXT NOT NULL, mode TEXT NOT NULL CHECK(mode IN ('written','talk')), revealed INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS game_teams (game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE, team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE, state TEXT NOT NULL, v INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(game_id,team_id));
CREATE INDEX IF NOT EXISTS i_games_class ON games(class_id);
