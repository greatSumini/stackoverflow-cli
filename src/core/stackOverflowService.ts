import { IQuestionRepository, QuestionSummary, QuestionDetail } from "./types";

export class StackOverflowService {
  constructor(private repository: IQuestionRepository) {}

  async searchQuestions(
    query: string,
    limit: number = 5,
  ): Promise<QuestionSummary[]> {
    if (!query || query.trim().length === 0) {
      throw new Error("Search query cannot be empty.");
    }
    return await this.repository.search(query, limit);
  }

  async getQuestionDetails(
    id: number,
    maxAnswers: number = 3,
  ): Promise<QuestionDetail> {
    if (id <= 0) {
      throw new Error("Invalid Question ID.");
    }
    return await this.repository.getQuestionWithAnswers(id, maxAnswers);
  }
}
