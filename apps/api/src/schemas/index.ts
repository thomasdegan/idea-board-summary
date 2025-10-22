import { z } from 'zod';

// Board schemas
export const CreateBoardSchema = z.object({
  name: z.string().min(1).max(200)
});

export const BoardParamsSchema = z.object({
  boardId: z.string().uuid()
});

export const IdeaParamsSchema = z.object({
  id: z.string().uuid()
});

// Idea schemas
export const CreateIdeaSchema = z.object({
  content: z.string().min(1).max(1000),
  tags: z.array(z.string().max(50)).optional().default([])
});

export const VoteSchema = z.object({
  voter: z.string().min(1).max(100),
  weight: z.number().int().min(1).max(10).optional().default(1)
});

// AI schemas
export const AIRefreshSchema = z.object({
  force: z.boolean().optional().default(false)
});

// Event schemas
export const EventQuerySchema = z.object({
  afterId: z.string().optional()
});

// Response schemas
export const ErrorResponseSchema = z.object({
  error: z.string(),
  detail: z.string().optional(),
  code: z.string().optional()
});

export const SuccessResponseSchema = z.object({
  ok: z.boolean()
});

// AI Response schemas
export const ClusterSchema = z.object({
  title: z.string(),
  summary: z.string(),
  ideaIds: z.array(z.string().uuid())
});

export const IdeaScoreSchema = z.object({
  id: z.string().uuid(),
  novelty: z.number().min(0).max(1),
  feasibility: z.number().min(0).max(1)
});

export const OverlapSchema = z.object({
  a: z.string().uuid(),
  b: z.string().uuid(),
  score: z.number().min(0).max(1),
  rationale: z.string()
});

export const AIResponseSchema = z.object({
  clusters: z.array(ClusterSchema),
  idea_scores: z.array(IdeaScoreSchema),
  overlaps: z.array(OverlapSchema)
});
