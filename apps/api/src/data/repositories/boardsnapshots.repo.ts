import { BoardSnapshot, UUID } from "../../../../packages/types/src/domain.js";
import { query } from "../db.js";

export class BoardSnapshotsRepoImpl implements BoardSnapshotsRepo {
  async getByBoardId(board_id: UUID): Promise<BoardSnapshot | null> {
    // Get board
    const boardResult = await query(
      `SELECT * FROM td_boards WHERE id = $1`,
      [board_id]
    );
    
    if (boardResult.rows.length === 0) {
      return null;
    }

    const board = {
      id: boardResult.rows[0].id,
      name: boardResult.rows[0].name,
      created_by: boardResult.rows[0].created_by,
      created_at: boardResult.rows[0].created_at.toISOString()
    };

    // Get ideas with votes
    const ideasResult = await query(
      `SELECT i.*, COALESCE(SUM(v.weight), 0) as votes
       FROM td_ideas i
       LEFT JOIN td_votes v ON i.id = v.idea_id
       WHERE i.board_id = $1
       GROUP BY i.id, i.board_id, i.author, i.content, i.tags, i.novelty, i.feasibility, i.cluster_id, i.created_at
       ORDER BY i.created_at DESC`,
      [board_id]
    );

    const ideas = ideasResult.rows.map(row => ({
      id: row.id,
      board_id: row.board_id,
      author: row.author,
      content: row.content,
      tags: row.tags || [],
      novelty: row.novelty,
      feasibility: row.feasibility,
      cluster_id: row.cluster_id,
      created_at: row.created_at.toISOString(),
      votes: parseInt(row.votes) || 0
    }));

    // Get clusters
    const clustersResult = await query(
      `SELECT * FROM td_clusters WHERE board_id = $1 ORDER BY created_at DESC`,
      [board_id]
    );

    const clusters = clustersResult.rows.map(row => ({
      id: row.id,
      board_id: row.board_id,
      title: row.title,
      summary: row.summary,
      created_at: row.created_at.toISOString()
    }));

    // Get overlaps
    const overlapsResult = await query(
      `SELECT * FROM td_overlaps WHERE board_id = $1 ORDER BY score DESC`,
      [board_id]
    );

    const overlaps = overlapsResult.rows.map(row => ({
      id: row.id,
      board_id: row.board_id,
      idea_a: row.idea_a,
      idea_b: row.idea_b,
      score: parseFloat(row.score),
      rationale: row.rationale
    }));

    return {
      board,
      ideas,
      clusters,
      overlaps
    };
  }
}

// Export the interface for dependency injection
export interface BoardSnapshotsRepo {
  getByBoardId(board_id: UUID): Promise<BoardSnapshot | null>;
}