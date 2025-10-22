// Domain models & shared types for AI-Moderated Brainstorm Board

export type UUID = string; // DB uses UUID (TEXT in TS)

export interface Board {
  id: UUID;
  name: string;
  created_by?: string | null;
  created_at: string; // ISO
}

export interface Idea {
  id: UUID;
  board_id: UUID;
  author?: string | null;
  content: string;
  tags: string[];
  novelty?: number | null;     // 0..1
  feasibility?: number | null; // 0..1
  cluster_id?: UUID | null;
  created_at: string; // ISO
}

export interface Vote {
  id: number;
  idea_id: UUID;
  voter: string;
  weight: number; // default 1
  created_at: string;
}

export interface Cluster {
  id: UUID;
  board_id: UUID;
  title: string | null;
  summary: string | null;
  created_at: string;
}

export interface Overlap {
  id: number;
  board_id: UUID;
  idea_a: UUID;
  idea_b: UUID;
  score: number;     // 0..1
  rationale: string; // short explanation
}

export type EventType =
  | "idea_created"
  | "vote_cast"
  | "cluster_updated"
  | "overlap_detected"
  | "digest_updated";

export interface EventRow {
  id: number;         // BIGSERIAL
  board_id: UUID | null;
  type: EventType;
  payload: unknown;   // JSONB
  created_at: string; // ISO
}

// ---------- DTOs / helper types ----------

export interface CreateBoardInput {
  name: string;
  created_by?: string | null;
}

export interface CreateIdeaInput {
  board_id: UUID;
  content: string;
  tags?: string[];
  author?: string | null;
}

export interface UpdateIdeaAIFieldsInput {
  novelty?: number | null;
  feasibility?: number | null;
  cluster_id?: UUID | null;
}

export interface CastVoteInput {
  idea_id: UUID;
  voter: string;
  weight?: number; // default 1
}

export interface CreateClusterInput {
  board_id: UUID;
  title?: string | null;
  summary?: string | null;
}

export interface CreateOverlapInput {
  board_id: UUID;
  idea_a: UUID;
  idea_b: UUID;
  score: number;
  rationale: string;
}

export interface Paginated<T> {
  items: T[];
  nextCursor?: string; // opaque cursor (e.g., created_at|id)
}

export interface IdeaWithVotes extends Idea {
  votes: number;
}

export interface BoardSnapshot {
  board: Board;
  ideas: IdeaWithVotes[];
  clusters: Cluster[];
  overlaps: Overlap[];
}
