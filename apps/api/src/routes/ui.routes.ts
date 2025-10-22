import { Router } from 'express';
import { z } from 'zod';
import { 
  CreateBoardSchema, 
  BoardParamsSchema, 
  CreateIdeaSchema, 
  VoteSchema, 
  IdeaParamsSchema,
  EventQuerySchema,
  ErrorResponseSchema 
} from '../schemas/index.js';
import { 
  BoardsRepoImpl, 
  IdeasRepoImpl, 
  VotesRepoImpl, 
  ClustersRepoImpl, 
  OverlapsRepoImpl, 
  EventsRepoImpl,
  BoardSnapshotsRepoImpl 
} from '../data/repositories/index.js';
import { BoardsModule } from '../modules/boards/index.js';
import { IdeasModule } from '../modules/ideas/index.js';
import { VotesModule } from '../modules/votes/index.js';
import { ClustersModule } from '../modules/clusters/index.js';
import { OverlapsModule } from '../modules/overlaps/index.js';

const router = Router();

// Initialize repositories and modules
const boardsRepo = new BoardsRepoImpl();
const ideasRepo = new IdeasRepoImpl();
const votesRepo = new VotesRepoImpl();
const clustersRepo = new ClustersRepoImpl();
const overlapsRepo = new OverlapsRepoImpl();
const eventsRepo = new EventsRepoImpl();
const boardSnapshotsRepo = new BoardSnapshotsRepoImpl();

const boardsModule = new BoardsModule(boardsRepo);
const ideasModule = new IdeasModule(ideasRepo, eventsRepo);
const votesModule = new VotesModule(votesRepo, eventsRepo, ideasRepo);
const clustersModule = new ClustersModule(clustersRepo, eventsRepo);
const overlapsModule = new OverlapsModule(overlapsRepo, eventsRepo);

// GET /boards - List all boards
router.get('/boards', async (req, res) => {
  try {
    const result = await boardsModule.listBoards();
    res.json(result.items);
  } catch (error) {
    console.error('Failed to list boards:', error);
    res.status(500).json({ error: 'Failed to list boards' });
  }
});

// PUT /boards/:boardId - Update board
router.put('/boards/:boardId', async (req, res) => {
  try {
    const { boardId } = BoardParamsSchema.parse(req.params);
    const { name } = CreateBoardSchema.parse(req.body);
    
    const updatedBoard = await boardsModule.updateBoard(boardId, { name });
    res.json(updatedBoard);
  } catch (error) {
    handleError(res, error, 'Failed to update board');
  }
});

// DELETE /boards/:boardId - Delete board
router.delete('/boards/:boardId', async (req, res) => {
  try {
    const { boardId } = BoardParamsSchema.parse(req.params);
    
    await boardsModule.deleteBoard(boardId);
    res.json({ success: true });
  } catch (error) {
    handleError(res, error, 'Failed to delete board');
  }
});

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

// Boards routes
router.post('/boards', async (req, res) => {
  try {
    const input = CreateBoardSchema.parse(req.body);
    const board = await boardsModule.createBoard(input);
    res.json(board);
  } catch (error) {
    handleError(res, error, 'Failed to create board');
  }
});

router.get('/boards/:boardId', async (req, res) => {
  try {
    const { boardId } = BoardParamsSchema.parse(req.params);
    const board = await boardsModule.getBoard(boardId);
    if (!board) {
      return res.status(404).json({ error: 'Board not found' });
    }
    res.json(board);
  } catch (error) {
    handleError(res, error, 'Failed to get board');
  }
});

// Ideas routes
router.get('/boards/:boardId/ideas', async (req, res) => {
  try {
    const { boardId } = BoardParamsSchema.parse(req.params);
    
    // Add a small delay to ensure database connection is ready
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const ideas = await ideasModule.listIdeasByBoard(boardId, { includeVotes: true });
    const clusters = await clustersModule.listClustersByBoard(boardId);
    const overlaps = await overlapsModule.listOverlapsByBoard(boardId, { minScore: 0.7 });
    
    res.json({
      ideas: ideas.items,
      clusters,
      overlaps
    });
  } catch (error) {
    handleError(res, error, 'Failed to get ideas');
  }
});

router.post('/boards/:boardId/ideas', async (req, res) => {
  try {
    const { boardId } = BoardParamsSchema.parse(req.params);
    const input = CreateIdeaSchema.parse(req.body);
    const idea = await ideasModule.createIdea({
      board_id: boardId,
      content: input.content,
      tags: input.tags
    });
    res.json(idea);
  } catch (error) {
    handleError(res, error, 'Failed to create idea');
  }
});

// Vote route
router.post('/ideas/:id/vote', async (req, res) => {
  try {
    const { id } = IdeaParamsSchema.parse(req.params);
    const input = VoteSchema.parse(req.body);
    const result = await votesModule.castVote({
      idea_id: id,
      voter: input.voter,
      weight: input.weight
    });
    res.json({ ok: true, votes: result.total });
  } catch (error) {
    handleError(res, error, 'Failed to cast vote');
  }
});

// Events route
router.get('/boards/:boardId/events', async (req, res) => {
  try {
    const { boardId } = BoardParamsSchema.parse(req.params);
    const { afterId } = EventQuerySchema.parse(req.query);
    const result = await eventsRepo.listSince(boardId, afterId ? parseInt(afterId) : undefined);
    res.json({
      events: result.events,
      lastId: result.lastId
    });
  } catch (error) {
    handleError(res, error, 'Failed to get events');
  }
});

export default router;