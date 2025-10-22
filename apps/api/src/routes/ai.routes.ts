import { Router } from 'express';
import { z } from 'zod';
import { BoardParamsSchema, AIRefreshSchema, ErrorResponseSchema } from '../schemas/index.js';
import { runAIPass } from '../ai/headless.js';
import { 
  IdeasRepoImpl, 
  ClustersRepoImpl, 
  OverlapsRepoImpl, 
  EventsRepoImpl,
  BoardsRepoImpl 
} from '../data/repositories/index.js';
import { IdeasModule } from '../modules/ideas/index.js';
import { ClustersModule } from '../modules/clusters/index.js';
import { OverlapsModule } from '../modules/overlaps/index.js';

const router = Router();

// Simple in-memory rate limiting (30s per board)
const rateLimitMap = new Map<string, number>();

const isRateLimited = (boardId: string): boolean => {
  const now = Date.now();
  const lastRun = rateLimitMap.get(boardId);
  
  if (!lastRun) {
    rateLimitMap.set(boardId, now);
    return false;
  }
  
  const timeSinceLastRun = now - lastRun;
  const thirtySeconds = 30 * 1000;
  
  if (timeSinceLastRun < thirtySeconds) {
    return true;
  }
  
  rateLimitMap.set(boardId, now);
  return false;
};

// Initialize repositories and modules
const boardsRepo = new BoardsRepoImpl();
const ideasRepo = new IdeasRepoImpl();
const clustersRepo = new ClustersRepoImpl();
const overlapsRepo = new OverlapsRepoImpl();
const eventsRepo = new EventsRepoImpl();

const ideasModule = new IdeasModule(ideasRepo, eventsRepo);
const clustersModule = new ClustersModule(clustersRepo, eventsRepo);
const overlapsModule = new OverlapsModule(overlapsRepo, eventsRepo);

// Helper function to handle errors
const handleError = (res: any, error: any, message: string) => {
  console.error(message, error);
  const errorResponse = ErrorResponseSchema.parse({
    error: message,
    detail: error.message,
    code: error.code || 'INTERNAL_ERROR'
  });
  res.status(400).json(errorResponse);
};

router.post('/boards/:boardId/ai/refresh', async (req, res) => {
  try {
    const { boardId } = BoardParamsSchema.parse(req.params);
    const { force } = AIRefreshSchema.parse(req.body);
    
    // Check rate limiting unless forced
    if (!force && isRateLimited(boardId)) {
      return res.status(429).json({
        error: 'Rate limited',
        detail: 'AI refresh is limited to once every 30 seconds per board',
        code: 'RATE_LIMITED'
      });
    }

    // Get all ideas for the board
    const ideasResult = await ideasRepo.listByBoard(boardId, { limit: 200 });
    const ideas = ideasResult.items.map(idea => ({
      id: idea.id,
      content: idea.content,
      tags: idea.tags
    }));

    if (ideas.length === 0) {
      return res.json({
        clusters: [],
        idea_scores: [],
        overlaps: []
      });
    }

    // Get board name for context
    const board = await boardsRepo.getById(boardId);
    const boardName = board?.name || 'Untitled Board';
    
    console.log(`Running AI analysis for board ${boardId} with ${ideas.length} ideas`);

    // Run AI pass with timeout
    const aiResult = await Promise.race([
      runAIPass(boardName, ideas),
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error('AI request timeout')), 30000)
      )
    ]);

    // Clear existing clusters and overlaps for this board
    const existingClusters = await clustersRepo.listByBoard(boardId);
    for (const cluster of existingClusters) {
      await clustersRepo.delete(cluster.id);
    }

    // Create new clusters
    const clusterInputs = aiResult.clusters.map(cluster => ({
      board_id: boardId,
      title: cluster.title,
      summary: cluster.summary
    }));
    const newClusters = await clustersModule.bulkCreateClusters(clusterInputs);

    // Update ideas with AI scores and cluster assignments
    const ideaUpdates = aiResult.idea_scores.map(score => ({
      id: score.id,
      fields: {
        novelty: score.novelty,
        feasibility: score.feasibility,
        cluster_id: newClusters.find(c => c.title === aiResult.clusters.find(cl => cl.ideaIds.includes(score.id))?.title)?.id || null
      }
    }));
    await ideasModule.bulkUpdateIdeaAIFields(ideaUpdates);

    // Create overlaps
    const overlapInputs = aiResult.overlaps.map(overlap => ({
      board_id: boardId,
      idea_a: overlap.a,
      idea_b: overlap.b,
      score: overlap.score,
      rationale: overlap.rationale
    }));
    await overlapsModule.bulkCreateOverlaps(overlapInputs);

    // Emit digest updated event
    await eventsRepo.append(boardId, "digest_updated", {
      clusters: newClusters.length,
      overlaps: overlapInputs.length,
      ideas_scored: ideaUpdates.length
    });

    res.json(aiResult);
  } catch (error) {
    handleError(res, error, 'Failed to run AI refresh');
  }
});

router.post('/ai/recommend', async (_req, res) => {
  // TODO: Implement recommendation endpoint
  res.json({ recommendations: [] });
});

export default router;