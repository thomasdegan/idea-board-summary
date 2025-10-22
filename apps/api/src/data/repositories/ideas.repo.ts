import {
  Idea,
  IdeaWithVotes,
  CreateIdeaInput,
  UpdateIdeaAIFieldsInput,
  UUID,
  Paginated
} from "../../../../packages/types/src/domain.js";
import { query } from "../db.js";
import pg from 'pg';

export class IdeasRepoImpl implements IdeasRepo {
  async create(input: CreateIdeaInput): Promise<Idea> {
    const result = await query(
      `INSERT INTO td_ideas (board_id, author, content, tags) VALUES ($1, $2, $3, $4) RETURNING *`,
      [input.board_id, input.author, input.content, input.tags || []]
    );
    return this.mapRow(result.rows[0]);
  }

  async getById(id: UUID): Promise<Idea | null> {
    const result = await query(
      `SELECT * FROM td_ideas WHERE id = $1`,
      [id]
    );
    return result.rows.length > 0 ? this.mapRow(result.rows[0]) : null;
  }

  async listByBoard(
    board_id: UUID,
    opts?: { limit?: number; cursor?: string; includeVotes?: boolean }
  ): Promise<Paginated<Idea | IdeaWithVotes>> {
    const limit = Math.min(opts?.limit || 50, 200);
    const cursor = opts?.cursor;
    const includeVotes = opts?.includeVotes || false;

    // Query with vote counts
    const result = await query(
      `SELECT i.*, COALESCE(SUM(v.weight), 0) as votes 
       FROM td_ideas i 
       LEFT JOIN td_votes v ON i.id = v.idea_id 
       WHERE i.board_id = $1 
       GROUP BY i.id 
       ORDER BY i.created_at DESC 
       LIMIT $2`,
      [board_id, limit]
    );

    const items = result.rows.map(row => this.mapRowWithVotes(row, true));
    const nextCursor = items.length === limit && items.length > 0 
      ? `${items[items.length - 1].created_at}|${items[items.length - 1].id}`
      : undefined;

    return { items, nextCursor };
  }

  async updateAIFields(id: UUID, fields: UpdateIdeaAIFieldsInput): Promise<Idea> {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (fields.novelty !== undefined) {
      updates.push(`novelty = $${paramIndex}`);
      params.push(fields.novelty);
      paramIndex++;
    }
    if (fields.feasibility !== undefined) {
      updates.push(`feasibility = $${paramIndex}`);
      params.push(fields.feasibility);
      paramIndex++;
    }
    if (fields.cluster_id !== undefined) {
      updates.push(`cluster_id = $${paramIndex}`);
      params.push(fields.cluster_id);
      paramIndex++;
    }

    if (updates.length === 0) {
      return this.getById(id) as Promise<Idea>;
    }

    params.push(id);
    const result = await query(
      `UPDATE td_ideas SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    return this.mapRow(result.rows[0]);
  }

  async bulkUpdateAIFields(
    updates: Array<{ id: UUID; fields: UpdateIdeaAIFieldsInput }>
  ): Promise<number> {
    if (updates.length === 0) return 0;

    let count = 0;
    for (const update of updates) {
      await this.updateAIFields(update.id, update.fields);
      count++;
    }
    return count;
  }

  async bulkAssignCluster(ideaIds: UUID[], cluster_id: UUID | null): Promise<number> {
    if (ideaIds.length === 0) return 0;

    const result = await query(
      `UPDATE td_ideas SET cluster_id = $1 WHERE id = ANY($2)`,
      [cluster_id, ideaIds]
    );
    return result.rowCount || 0;
  }

  async mergeIdeas(params: { winnerId: UUID; loserId: UUID }): Promise<Idea> {
    // Move votes from loser to winner
    await query(
      `UPDATE td_votes SET idea_id = $1 WHERE idea_id = $2`,
      [params.winnerId, params.loserId]
    );

    // Delete the losing idea
    await query(`DELETE FROM td_ideas WHERE id = $1`, [params.loserId]);

    // Return the winning idea
    return this.getById(params.winnerId) as Promise<Idea>;
  }

  private mapRow(row: any): Idea {
    return {
      id: row.id,
      board_id: row.board_id,
      author: row.author,
      content: row.content,
      tags: row.tags || [],
      novelty: row.novelty,
      feasibility: row.feasibility,
      cluster_id: row.cluster_id,
      created_at: row.created_at.toISOString()
    };
  }

  private mapRowWithVotes(row: any, includeVotes: boolean): Idea | IdeaWithVotes {
    const idea = this.mapRow(row);
    if (includeVotes) {
      return { ...idea, votes: parseInt(row.votes) || 0 };
    }
    return idea;
  }
}

// Export the interface for dependency injection
export interface IdeasRepo {
  create(input: CreateIdeaInput): Promise<Idea>;
  getById(id: UUID): Promise<Idea | null>;
  listByBoard(
    board_id: UUID,
    opts?: { limit?: number; cursor?: string; includeVotes?: boolean }
  ): Promise<Paginated<Idea | IdeaWithVotes>>;
  updateAIFields(id: UUID, fields: UpdateIdeaAIFieldsInput): Promise<Idea>;
  bulkUpdateAIFields(
    updates: Array<{ id: UUID; fields: UpdateIdeaAIFieldsInput }>
  ): Promise<number>;
  bulkAssignCluster(ideaIds: UUID[], cluster_id: UUID | null): Promise<number>;
  mergeIdeas(params: { winnerId: UUID; loserId: UUID }): Promise<Idea>;
}