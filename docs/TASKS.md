# Build Tasks (in suggested order)

1) DB + data layer
- Add `docs/DB_SCHEMA.sql` to migrations and apply.
- Implement `apps/api/src/data/db.ts` and repositories for boards/ideas/votes.

2) Routes (thin controllers)
- /boards (POST, GET)
- /boards/:id/ideas (GET, POST)
- /ideas/:id/vote (POST)
- /boards/:id/events (GET)
- Validate with Zod.

3) AI orchestration
- /boards/:id/ai/refresh → call Anthropic with PROMPTS.md → write clusters/overlaps/scores → emit events.
- Implement `ai/headless.ts` loop (strict JSON).

4) Web UI
- Left: ideas list + vote buttons + add idea input.
- Center: BlockNote digest block (render JSON into markdown).
- Right: AI panel (clusters, overlaps, Run AI Pass button).
- Poll events every 2s.

5) Polishing
- Rate-limits on /ai/refresh (30s per board).
- Error toasts and empty states.
- Seed script for demo board.

Stretch: SSE/WebSocket, MCP tools (Path B).
