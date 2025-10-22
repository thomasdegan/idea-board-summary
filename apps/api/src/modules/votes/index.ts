import { CastVoteInput, UUID } from "../../../../packages/types/src/domain.js";
import { VotesRepo } from "../../data/repositories/votes.repo.js";
import { EventsRepo } from "../../data/repositories/events.repo.js";
import { IdeasRepo } from "../../data/repositories/ideas.repo.js";

export class VotesModule {
  constructor(
    private votesRepo: VotesRepo,
    private eventsRepo: EventsRepo,
    private ideasRepo: IdeasRepo
  ) {}

  async castVote(input: CastVoteInput): Promise<{ idea_id: UUID; total: number }> {
    const result = await this.votesRepo.cast(input);
    
    // Get the idea to find board_id for event
    const idea = await this.ideasRepo.getById(input.idea_id);
    if (idea) {
      // Emit event
      await this.eventsRepo.append(idea.board_id, "vote_cast", {
        idea_id: input.idea_id,
        voter: input.voter,
        weight: input.weight || 1,
        total: result.total
      });
    }

    return result;
  }

  async getVoteCount(idea_id: UUID): Promise<number> {
    return this.votesRepo.countForIdea(idea_id);
  }
}
