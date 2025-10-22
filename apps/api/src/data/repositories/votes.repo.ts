import { CastVoteInput, UUID } from "../../../../packages/types/src/domain.js";
import { query } from "../db.js";

export class VotesRepoImpl implements VotesRepo {
  async cast(input: CastVoteInput): Promise<{ idea_id: UUID; total: number }> {
    // Upsert vote
    await query(
      `INSERT INTO td_votes (idea_id, voter, weight) VALUES ($1, $2, $3)
       ON CONFLICT (idea_id, voter) DO UPDATE SET weight = $3`,
      [input.idea_id, input.voter, input.weight || 1]
    );

    // Get total votes for the idea
    const result = await query(
      `SELECT COALESCE(SUM(weight), 0) as total FROM td_votes WHERE idea_id = $1`,
      [input.idea_id]
    );

    return {
      idea_id: input.idea_id,
      total: parseInt(result.rows[0].total)
    };
  }

  async countForIdea(idea_id: UUID): Promise<number> {
    const result = await query(
      `SELECT COALESCE(SUM(weight), 0) as total FROM td_votes WHERE idea_id = $1`,
      [idea_id]
    );
    return parseInt(result.rows[0].total);
  }
}

// Export the interface for dependency injection
export interface VotesRepo {
  cast(input: CastVoteInput): Promise<{ idea_id: UUID; total: number }>;
  countForIdea(idea_id: UUID): Promise<number>;
}