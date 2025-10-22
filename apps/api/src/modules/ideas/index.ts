import { 
  Idea, 
  IdeaWithVotes, 
  CreateIdeaInput, 
  UpdateIdeaAIFieldsInput, 
  UUID, 
  Paginated 
} from "../../../../packages/types/src/domain.js";
import { IdeasRepo } from "../../data/repositories/ideas.repo.js";
import { EventsRepo } from "../../data/repositories/events.repo.js";

export class IdeasModule {
  constructor(
    private ideasRepo: IdeasRepo,
    private eventsRepo: EventsRepo
  ) {}

  async createIdea(input: CreateIdeaInput): Promise<Idea> {
    const idea = await this.ideasRepo.create(input);
    
    // Emit event
    await this.eventsRepo.append(input.board_id, "idea_created", {
      idea_id: idea.id,
      content: idea.content.substring(0, 512), // Truncate for event payload
      tags: idea.tags
    });

    return idea;
  }

  async getIdea(id: UUID): Promise<Idea | null> {
    return this.ideasRepo.getById(id);
  }

  async listIdeasByBoard(
    board_id: UUID,
    opts?: { limit?: number; cursor?: string; includeVotes?: boolean }
  ): Promise<Paginated<Idea | IdeaWithVotes>> {
    return this.ideasRepo.listByBoard(board_id, opts);
  }

  async updateIdeaAIFields(id: UUID, fields: UpdateIdeaAIFieldsInput): Promise<Idea> {
    return this.ideasRepo.updateAIFields(id, fields);
  }

  async bulkUpdateIdeaAIFields(
    updates: Array<{ id: UUID; fields: UpdateIdeaAIFieldsInput }>
  ): Promise<number> {
    return this.ideasRepo.bulkUpdateAIFields(updates);
  }

  async bulkAssignCluster(ideaIds: UUID[], cluster_id: UUID | null): Promise<number> {
    return this.ideasRepo.bulkAssignCluster(ideaIds, cluster_id);
  }

  async mergeIdeas(params: { winnerId: UUID; loserId: UUID }): Promise<Idea> {
    return this.ideasRepo.mergeIdeas(params);
  }
}
