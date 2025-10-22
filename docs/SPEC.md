# Product Spec — AI-Moderated Brainstorm Board (MVP)

## User stories
- As a user, I can create a board and add short text ideas with optional tags.
- I can vote on ideas (one vote per user).
- I can run an "AI pass" to see clusters, overlaps, and idea scores.
- I can view a summary digest (BlockNote block) by cluster with top ideas.
- I get real-time-ish updates (polling).

## Acceptance criteria
- Adding an idea returns it with `id`, `content`, `tags`, `created_at`.
- Voting updates a visible count instantly.
- AI pass returns JSON `{ clusters[], idea_scores[], overlaps[] }` and persists to DB.
- Overlaps display where applicable (score ≥ 0.7).
- Digest block re-renders after AI pass with cluster titles + 2–3 line summaries.

## Non-goals (MVP)
- Multi-user auth, SSO, RBAC.
- True real-time (WebSockets/SSE) — polling is sufficient.
- Vector search; pure Claude-based overlap is fine.

## Performance constraints
- Max 200 ideas per AI pass (older items can be summarized or excluded).
- 10s timeout for AI request; safe fallback if exceeded.
