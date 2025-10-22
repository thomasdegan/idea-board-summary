# API Reference (MVP)

POST /boards
- body: { name: string }
- 200: { id, name, created_by?, created_at }

GET /boards/:boardId
- 200: { id, name, created_at }

GET /boards/:boardId/ideas
- 200: { ideas: [{ id, content, tags, votes, novelty?, feasibility?, cluster_id? }], clusters?: [...], overlaps?: [...] }

POST /boards/:boardId/ideas
- body: { content: string, tags?: string[] }
- 200: { id, board_id, content, tags, created_at }

POST /ideas/:id/vote
- body: { voter: string, weight?: number }
- 200: { ok: true, votes: number }

POST /boards/:boardId/ai/refresh
- body: { force?: boolean }
- 200: { clusters, idea_scores, overlaps }  // strict JSON, also persisted

GET /boards/:boardId/events?afterId=123
- 200: { events: [{ id, type, payload, created_at }], lastId }

(Health)
GET /health → { ok: true }
