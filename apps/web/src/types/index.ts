export interface Board {
  id: string;
  name: string;
  created_by?: string | null;
  created_at: string;
}

export interface Idea {
  id: string;
  board_id: string;
  author?: string | null;
  content: string;
  tags: string[];
  novelty?: number | null;
  feasibility?: number | null;
  cluster_id?: string | null;
  created_at: string;
  votes?: number;
}

export interface Cluster {
  id: string;
  board_id: string;
  title: string | null;
  summary: string | null;
  created_at: string;
}

export interface Overlap {
  id: number;
  board_id: string;
  idea_a: string;
  idea_b: string;
  score: number;
  rationale: string;
}

export interface Event {
  id: number;
  board_id: string | null;
  type: string;
  payload: unknown;
  created_at: string;
}

export interface AIResult {
  clusters: Array<{
    title: string;
    summary: string;
    ideaIds: string[];
  }>;
  idea_scores: Array<{
    id: string;
    novelty: number;
    feasibility: number;
  }>;
  overlaps: Array<{
    a: string;
    b: string;
    score: number;
    rationale: string;
  }>;
}
