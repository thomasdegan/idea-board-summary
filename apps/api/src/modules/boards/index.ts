import { Board, CreateBoardInput, UUID } from "../../../../packages/types/src/domain.js";
import { BoardsRepo } from "../../data/repositories/boards.repo.js";

export class BoardsModule {
  constructor(private boardsRepo: BoardsRepo) {}

  async createBoard(input: CreateBoardInput): Promise<Board> {
    return this.boardsRepo.create(input);
  }

  async getBoard(id: UUID): Promise<Board | null> {
    return this.boardsRepo.getById(id);
  }

  async listBoards(opts?: { search?: string; limit?: number; cursor?: string }): Promise<{ items: Board[]; nextCursor?: string }> {
    return this.boardsRepo.list(opts);
  }

  async updateBoard(id: UUID, input: { name: string }): Promise<Board> {
    return this.boardsRepo.update(id, input);
  }

  async deleteBoard(id: UUID): Promise<void> {
    return this.boardsRepo.delete(id);
  }
}
