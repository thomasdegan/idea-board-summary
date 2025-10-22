-- Enable UUID (on RDS, use gen_random_uuid via pgcrypto if available)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS td_boards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS td_ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id UUID REFERENCES td_boards(id) ON DELETE CASCADE,
  author TEXT,
  content TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  novelty NUMERIC,
  feasibility NUMERIC,
  cluster_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS td_ideas_board_idx ON td_ideas(board_id);

CREATE TABLE IF NOT EXISTS td_votes (
  id SERIAL PRIMARY KEY,
  idea_id UUID REFERENCES td_ideas(id) ON DELETE CASCADE,
  voter TEXT,
  weight INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (idea_id, voter)
);

CREATE TABLE IF NOT EXISTS td_clusters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id UUID REFERENCES td_boards(id) ON DELETE CASCADE,
  title TEXT,
  summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS td_overlaps (
  id SERIAL PRIMARY KEY,
  board_id UUID REFERENCES td_boards(id) ON DELETE CASCADE,
  idea_a UUID REFERENCES td_ideas(id) ON DELETE CASCADE,
  idea_b UUID REFERENCES td_ideas(id) ON DELETE CASCADE,
  score NUMERIC,
  rationale TEXT
);

CREATE TABLE IF NOT EXISTS td_events (
  id BIGSERIAL PRIMARY KEY,
  board_id UUID,
  type TEXT,
  payload JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
