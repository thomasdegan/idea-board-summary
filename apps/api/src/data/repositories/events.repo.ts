import { EventRow, EventType, UUID } from "../../../../packages/types/src/domain.js";
import { query } from "../db.js";

export class EventsRepoImpl implements EventsRepo {
  async append(board_id: UUID | null, type: EventType, payload: unknown): Promise<EventRow> {
    const result = await query(
      `INSERT INTO td_events (board_id, type, payload) VALUES ($1, $2, $3) RETURNING *`,
      [board_id, type, JSON.stringify(payload)]
    );
    return this.mapRow(result.rows[0]);
  }

  async listSince(board_id: UUID, afterId?: number, limit?: number): Promise<{ events: EventRow[]; lastId?: number }> {
    const limitValue = Math.min(limit || 100, 100);
    const afterIdValue = afterId || 0;

    const result = await query(
      `SELECT * FROM td_events 
       WHERE board_id = $1 AND id > $2 
       ORDER BY id ASC 
       LIMIT $3`,
      [board_id, afterIdValue, limitValue]
    );

    const events = result.rows.map(row => this.mapRow(row));
    const lastId = events.length > 0 ? events[events.length - 1].id : afterId;

    return { events, lastId };
  }

  private mapRow(row: any): EventRow {
    return {
      id: row.id,
      board_id: row.board_id,
      type: row.type,
      payload: row.payload,
      created_at: row.created_at.toISOString()
    };
  }
}

// Export the interface for dependency injection
export interface EventsRepo {
  append(board_id: UUID | null, type: EventType, payload: unknown): Promise<EventRow>;
  listSince(board_id: UUID, afterId?: number, limit?: number): Promise<{ events: EventRow[]; lastId?: number }>;
}