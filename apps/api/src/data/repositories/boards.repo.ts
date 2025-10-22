import { Board, CreateBoardInput, UUID } from "../../../../packages/types/src/domain.js";
import { query } from "../db.js";

export class BoardsRepoImpl implements BoardsRepo {
  async create(input: CreateBoardInput): Promise<Board> {
    const result = await query(
      `INSERT INTO td_boards (name, created_by) VALUES ($1, $2) RETURNING *`,
      [input.name, input.created_by]
    );
    return this.mapRow(result.rows[0]);
  }

  async getById(id: UUID): Promise<Board | null> {
    const result = await query(
      `SELECT * FROM td_boards WHERE id = $1`,
      [id]
    );
    return result.rows.length > 0 ? this.mapRow(result.rows[0]) : null;
  }

  async list(opts?: { search?: string; limit?: number; cursor?: string }): Promise<{ items: Board[]; nextCursor?: string }> {
    const limit = Math.min(opts?.limit || 50, 100);
    const search = opts?.search;
    const cursor = opts?.cursor;

    let whereClause = '';
    let params: any[] = [];
    let paramIndex = 1;

    if (search) {
      whereClause = `WHERE name ILIKE $${paramIndex}`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (cursor) {
      const [createdAt, id] = cursor.split('|');
      const cursorClause = search ? 'AND' : 'WHERE';
      whereClause += whereClause ? ` ${cursorClause}` : 'WHERE';
      whereClause += ` (created_at < $${paramIndex} OR (created_at = $${paramIndex} AND id < $${paramIndex + 1}))`;
      params.push(createdAt, id);
      paramIndex += 2;
    }

    const result = await query(
      `SELECT * FROM td_boards ${whereClause} ORDER BY created_at DESC, id DESC LIMIT $${paramIndex}`,
      [...params, limit]
    );

    const items = result.rows.map(row => this.mapRow(row));
    const nextCursor = items.length === limit && items.length > 0 
      ? `${items[items.length - 1].created_at}|${items[items.length - 1].id}`
      : undefined;

    return { items, nextCursor };
  }

  async update(id: UUID, input: { name: string }): Promise<Board> {
    const result = await query(
      `UPDATE td_boards SET name = $1 WHERE id = $2 RETURNING *`,
      [input.name, id]
    );
    if (result.rows.length === 0) {
      throw new Error('Board not found');
    }
    return this.mapRow(result.rows[0]);
  }

  async delete(id: UUID): Promise<void> {
    await query(`DELETE FROM td_boards WHERE id = $1`, [id]);
  }

  private mapRow(row: any): Board {
    return {
      id: row.id,
      name: row.name,
      created_by: row.created_by,
      created_at: row.created_at.toISOString()
    };
  }
}

// Export the interface for dependency injection
export interface BoardsRepo {
  create(input: CreateBoardInput): Promise<Board>;
  getById(id: UUID): Promise<Board | null>;
  list(opts?: { search?: string; limit?: number; cursor?: string }): Promise<{ items: Board[]; nextCursor?: string }>;
  update(id: UUID, input: { name: string }): Promise<Board>;
  delete(id: UUID): Promise<void>;
}