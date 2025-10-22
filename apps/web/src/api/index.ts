const API_BASE = 'http://localhost:8787';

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

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Boards
  async createBoard(name: string): Promise<Board> {
    return this.request('/boards', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  }

  async getBoard(id: string): Promise<Board> {
    return this.request(`/boards/${id}`);
  }

  async listBoards(): Promise<Board[]> {
    return this.request('/boards');
  }

  async updateBoard(id: string, name: string): Promise<Board> {
    return this.request(`/boards/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
  }

  async deleteBoard(id: string): Promise<void> {
    return this.request(`/boards/${id}`, {
      method: 'DELETE',
    });
  }

  // Ideas
  async getIdeas(boardId: string): Promise<{ ideas: Idea[]; clusters: Cluster[]; overlaps: Overlap[] }> {
    return this.request(`/boards/${boardId}/ideas`);
  }

  async createIdea(boardId: string, content: string, tags: string[] = []): Promise<Idea> {
    return this.request(`/boards/${boardId}/ideas`, {
      method: 'POST',
      body: JSON.stringify({ content, tags }),
    });
  }

  async voteIdea(ideaId: string, voter: string, weight: number = 1): Promise<{ ok: boolean; votes: number }> {
    return this.request(`/ideas/${ideaId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ voter, weight }),
    });
  }

  // AI
  async runAI(boardId: string, force: boolean = false): Promise<AIResult> {
    return this.request(`/boards/${boardId}/ai/refresh`, {
      method: 'POST',
      body: JSON.stringify({ force }),
    });
  }

  // Events
  async getEvents(boardId: string, afterId?: number): Promise<{ events: Event[]; lastId?: number }> {
    const params = afterId ? `?afterId=${afterId}` : '';
    return this.request(`/boards/${boardId}/events${params}`);
  }
}

export const api = new ApiClient();