import { Overlap, CreateOverlapInput, UUID } from "../../../../packages/types/src/domain.js";
import { OverlapsRepo } from "../../data/repositories/overlaps.repo.js";
import { EventsRepo } from "../../data/repositories/events.repo.js";

export class OverlapsModule {
  constructor(
    private overlapsRepo: OverlapsRepo,
    private eventsRepo: EventsRepo
  ) {}

  async createOverlap(input: CreateOverlapInput): Promise<Overlap> {
    const overlap = await this.overlapsRepo.create(input);
    
    // Emit event
    await this.eventsRepo.append(input.board_id, "overlap_detected", {
      overlap_id: overlap.id,
      idea_a: overlap.idea_a,
      idea_b: overlap.idea_b,
      score: overlap.score,
      rationale: overlap.rationale.substring(0, 512) // Truncate for event payload
    });

    return overlap;
  }

  async bulkCreateOverlaps(inputs: CreateOverlapInput[]): Promise<Overlap[]> {
    const overlaps = await this.overlapsRepo.bulkCreate(inputs);
    
    // Emit events for each overlap
    for (const overlap of overlaps) {
      await this.eventsRepo.append(overlap.board_id, "overlap_detected", {
        overlap_id: overlap.id,
        idea_a: overlap.idea_a,
        idea_b: overlap.idea_b,
        score: overlap.score,
        rationale: overlap.rationale.substring(0, 512) // Truncate for event payload
      });
    }

    return overlaps;
  }

  async listOverlapsByBoard(
    board_id: UUID,
    opts?: { limit?: number; minScore?: number }
  ): Promise<Overlap[]> {
    return this.overlapsRepo.listByBoard(board_id, opts);
  }

  async deleteOverlapsForIdeas(board_id: UUID, ideaIds: UUID[]): Promise<number> {
    return this.overlapsRepo.deleteForIdeas(board_id, ideaIds);
  }
}
