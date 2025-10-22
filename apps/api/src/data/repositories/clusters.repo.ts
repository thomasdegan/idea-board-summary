import { Cluster, CreateClusterInput, UUID } from "../../../../packages/types/src/domain.js";
import { query } from "../db.js";

export class ClustersRepoImpl implements ClustersRepo {
  async create(input: CreateClusterInput): Promise<Cluster> {
    const result = await query(
      `INSERT INTO td_clusters (board_id, title, summary) VALUES ($1, $2, $3) RETURNING *`,
      [input.board_id, input.title, input.summary]
    );
    return this.mapRow(result.rows[0]);
  }

  async getById(id: UUID): Promise<Cluster | null> {
    const result = await query(
      `SELECT * FROM td_clusters WHERE id = $1`,
      [id]
    );
    return result.rows.length > 0 ? this.mapRow(result.rows[0]) : null;
  }

  async listByBoard(board_id: UUID): Promise<Cluster[]> {
    const result = await query(
      `SELECT * FROM td_clusters WHERE board_id = $1 ORDER BY created_at DESC`,
      [board_id]
    );
    return result.rows.map(row => this.mapRow(row));
  }

  async update(
    id: UUID,
    patch: { title?: string | null; summary?: string | null }
  ): Promise<Cluster> {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (patch.title !== undefined) {
      updates.push(`title = $${paramIndex}`);
      params.push(patch.title);
      paramIndex++;
    }
    if (patch.summary !== undefined) {
      updates.push(`summary = $${paramIndex}`);
      params.push(patch.summary);
      paramIndex++;
    }

    if (updates.length === 0) {
      return this.getById(id) as Promise<Cluster>;
    }

    params.push(id);
    const result = await query(
      `UPDATE td_clusters SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    return this.mapRow(result.rows[0]);
  }

  async delete(id: UUID): Promise<void> {
    await query(`DELETE FROM td_clusters WHERE id = $1`, [id]);
  }

  async bulkCreate(inputs: CreateClusterInput[]): Promise<Cluster[]> {
    if (inputs.length === 0) return [];

    const values = inputs.map((_, index) => {
      const base = index * 3;
      return `($${base + 1}, $${base + 2}, $${base + 3})`;
    }).join(', ');

    const params = inputs.flatMap(input => [input.board_id, input.title, input.summary]);

    const result = await query(
      `INSERT INTO td_clusters (board_id, title, summary) VALUES ${values} RETURNING *`,
      params
    );

    return result.rows.map(row => this.mapRow(row));
  }

  private mapRow(row: any): Cluster {
    return {
      id: row.id,
      board_id: row.board_id,
      title: row.title,
      summary: row.summary,
      created_at: row.created_at.toISOString()
    };
  }
}

// Export the interface for dependency injection
export interface ClustersRepo {
  create(input: CreateClusterInput): Promise<Cluster>;
  getById(id: UUID): Promise<Cluster | null>;
  listByBoard(board_id: UUID): Promise<Cluster[]>;
  update(
    id: UUID,
    patch: { title?: string | null; summary?: string | null }
  ): Promise<Cluster>;
  delete(id: UUID): Promise<void>;
  bulkCreate(inputs: CreateClusterInput[]): Promise<Cluster[]>;
}