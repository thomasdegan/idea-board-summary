# Architecture

## Overview
- **web**: React + BlockNote. Calls `/api` routes and `/ui/act` for headless Claude tasks.
- **api**: Express app with Zod validation, `pg` pool, Anthropic SDK. Exposes REST + (optional) MCP stdio tools.
- **db**: Postgres schema for boards, ideas, votes, clusters, overlaps, events.

## Modules
- routes/: thin HTTP controllers (no business logic)
- modules/ideas|boards|votes|clusters|overlaps: domain logic
- data/db.ts: pg Pool; repositories: parameterized SQL
- ai/headless.ts: Messages API loop w/ tool calls (if any), strict JSON return
- mcp/entry.ts + mcp/tools.ts: stdio JSON-RPC, mirrors modules (optional)

## Data Layer
1. Repositories implement contracts defined in data/repositories/*.ts. They are consumed by modules, never routes directly.

## Data flow
1. User adds idea → POST /boards/:id/ideas → insert + emit event.
2. User votes → POST /ideas/:id/vote → upsert + emit event.
3. Run AI pass → POST /boards/:id/ai/refresh → fetch ideas → Claude → write clusters/scores/overlaps → emit events.
4. UI polls `/boards/:id/events` to update chips, digest, overlaps.

## Headless Claude
- Server sends concise prompts + data (truncate).
- Claude returns strict JSON: `{ clusters, idea_scores, overlaps }`.
- Back-end writes results, not the client.

## Optional Path B (MCP)
- Tools: `list_ideas`, `cluster_board`, `suggest_merge`, etc.
- Used by Claude to call back into your API in other contexts (invisible to UI).
