import { Overlap, CreateOverlapInput, UUID } from "../../../../packages/types/src/domain.js";
import { query } from "../db.js";

export class OverlapsRepoImpl implements OverlapsRepo {
  async create(input: CreateOverlapInput): Promise<Overlap> {
    // Check if overlap already exists and upsert with higher score
    const existing = await query(
      `SELECT id, score FROM td_overlaps 
       WHERE board_id = $1 AND ((idea_a = $2 AND idea_b = $3) OR (idea_a = $3 AND idea_b = $2))`,
      [input.board_id, input.idea_a, input.idea_b]
    );

    if (existing.rows.length > 0) {
      const existingScore = parseFloat(existing.rows[0].score);
      if (input.score > existingScore) {
        // Update with higher score
        const result = await query(
          `UPDATE td_overlaps SET score = $1, rationale = $2 WHERE id = $3 RETURNING *`,
          [input.score, input.rationale, existing.rows[0].id]
        );
        return this.mapRow(result.rows[0]);
      } else {
        // Return existing overlap
        const result = await query(
          `SELECT * FROM td_overlaps WHERE id = $1`,
          [existing.rows[0].id]
        );
        return this.mapRow(result.rows[0]);
      }
    }

    // Create new overlap
    const result = await query(
      `INSERT INTO td_overlaps (board_id, idea_a, idea_b, score, rationale) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [input.board_id, input.idea_a, input.idea_b, input.score, input.rationale]
    );
    return this.mapRow(result.rows[0]);
  }

  async bulkCreate(inputs: CreateOverlapInput[]): Promise<Overlap[]> {
    if (inputs.length === 0) return [];

    const overlaps: Overlap[] = [];
    for (const input of inputs) {
      const overlap = await this.create(input);
      overlaps.push(overlap);
    }
    return overlaps;
  }

  async listByBoard(
    board_id: UUID,
    opts?: { limit?: number; minScore?: number }
  ): Promise<Overlap[]> {
    const limit = Math.min(opts?.limit || 50, 100);
    const minScore = opts?.minScore || 0;

    const result = await query(
      `SELECT * FROM td_overlaps 
       WHERE board_id = $1 AND score >= $2 
       ORDER BY score DESC 
       LIMIT $3`,
      [board_id, minScore, limit]
    );
    return result.rows.map(row => this.mapRow(row));
  }

  async deleteForIdeas(board_id: UUID, ideaIds: UUID[]): Promise<number> {
    if (ideaIds.length === 0) return 0;

    const result = await query(
      `DELETE FROM td_overlaps 
       WHERE board_id = $1 AND (idea_a = ANY($2) OR idea_b = ANY($2))`,
      [board_id, ideaIds]
    );
    return result.rowCount || 0;
  }

  private mapRow(row: any): Overlap {
    return {
      id: row.id,
      board_id: row.board_id,
      idea_a: row.idea_a,
      idea_b: row.idea_b,
      score: parseFloat(row.score),
      rationale: row.rationale
    };
  }
}

// Export the interface for dependency injection
export interface OverlapsRepo {
  create(input: CreateOverlapInput): Promise<Overlap>;
  bulkCreate(inputs: CreateOverlapInput[]): Promise<Overlap[]>;
  listByBoard(
    board_id: UUID,
    opts?: { limit?: number; minScore?: number }
  ): Promise<Overlap[]>;
  deleteForIdeas(board_id: UUID, ideaIds: UUID[]): Promise<number>;
}