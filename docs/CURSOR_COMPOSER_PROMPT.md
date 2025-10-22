You are Cursor. Use the repo’s .cursorrules, ARCHITECTURE.md, SPEC.md, API_REFERENCE.md, PROMPTS.md, and DB_SCHEMA.sql.

Goal: Implement the MVP AI-Moderated Brainstorm Board.

Scope:
1) API (apps/api)
  - Implement routes per API_REFERENCE.md with Zod validation.
  - Data layer: db.ts + repositories for boards, ideas, votes, clusters, overlaps, events using SQL from DB_SCHEMA.sql.
  - AI: ai/headless.ts that calls Anthropic Messages API with PROMPTS.md, returns strict JSON.
  - /boards/:boardId/ai/refresh writes outputs to tables and emits events.
  - Basic rate-limit on /ai/refresh (per board, 30s).
  - Return structured errors.
  - Implement repository classes conforming to interfaces in apps/api/src/data/repositories/*.ts.

2) Web (apps/web)
  - Left rail: ideas list for current board, add idea input, vote buttons.
  - Center: BlockNote digest block; re-render after AI pass using strict JSON to markdown.
  - Right: AI panel (clusters list + overlaps list + Run AI Pass button).
  - Poll /boards/:id/events?afterId=... every 2s to update UI.

Constraints:
- No secrets in the client.
- TS strict, minimal deps, 10s timeouts for outbound calls.
- Truncate persisted previews to 512 chars.
- Keep outputs deterministic: AI endpoints must return strict JSON.

Deliverable:
- Running `pnpm dev` spins up API:8787 and Web:5173.
- I can create a board, add ideas, vote, run AI, and see clusters + overlaps render.

Begin by scaffolding repositories and routes, then AI orchestration, then UI features.
