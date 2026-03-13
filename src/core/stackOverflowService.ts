import { IQuestionRepository, QuestionSummary, QuestionDetail, SearchOptions } from "./types";

export class StackOverflowService {
  constructor(private repository: IQuestionRepository) {}

  async searchQuestions(
    query: string,
    limit: number = 5,
    options: SearchOptions = {},
  ): Promise<QuestionSummary[]> {
    if (!query || query.trim().length === 0) {
      throw new Error("Search query cannot be empty.");
    }
    return await this.repository.search(query, limit, options);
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
