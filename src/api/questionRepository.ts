import {
  IQuestionRepository,
  QuestionSummary,
  QuestionDetail,
  Answer,
  SearchOptions,
} from "../core/types";
import { ApiClient } from "./apiClient";
import { NotFoundError } from "../utils/errors";

// SO API 원본 응답 타입 (내부 매핑용)
interface SOItem {
  question_id: number;
  title: string;
  score: number;
  is_answered: boolean;
  link: string;
  creation_date: number; // UNIX epoch (초 단위)
  body_markdown?: string;
}

interface SOAnswerItem {
  answer_id: number;
  body_markdown?: string;
  score: number;
  is_accepted: boolean;
  creation_date: number;
}

export class QuestionRepository implements IQuestionRepository {
  // body_markdown을 포함하여 가져오기 위한 Stack Exchange API의 Custom Filter
  // (제공해주신 레퍼런스를 참고하여 안정적인 필터 문자열을 사용합니다)
  private readonly QUESTION_FILTER = "!*MZqiDl8Y0c)yVzXS";
  private readonly ANSWER_FILTER = "!*MZqiDl8Y0c)yVzXS";

  constructor(private apiClient: ApiClient) {}

  async search(query: string, limit: number = 5, options: SearchOptions = {}): Promise<QuestionSummary[]> {
    const params: Record<string, string | number | boolean> = {
      q: query,
      pagesize: limit,
      order: options.order ?? "desc",
      sort: options.sort ?? "relevance",
    };

    if (options.tagged)                params.tagged    = options.tagged;
    if (options.nottagged)             params.nottagged = options.nottagged;
    if (options.title)                 params.title     = options.title;
    if (options.body)                  params.body      = options.body;
    if (options.accepted !== undefined) params.accepted = options.accepted;
    if (options.answers !== undefined)  params.answers  = options.answers;
    if (options.views !== undefined)    params.views    = options.views;
    if (options.user !== undefined)     params.user     = options.user;
    if (options.closed !== undefined)   params.closed   = options.closed;
    if (options.fromdate !== undefined) params.fromdate = options.fromdate;
    if (options.todate !== undefined)   params.todate   = options.todate;

    const data = await this.apiClient.get<{ items: SOItem[] }>("/search/advanced", params);

    if (!data.items) return [];
    return data.items.map(this.mapToQuestionSummary);
  }

  async getQuestionWithAnswers(
    id: number,
    maxAnswers: number = 3,
  ): Promise<QuestionDetail> {
    // [최적화] Promise.all을 사용하여 질문 본문과 답변 목록을 병렬로 가져옵니다.
    const [questionData, answersData] = await Promise.all([
      this.apiClient.get<{ items: SOItem[] }>(`/questions/${id}`, {
        filter: this.QUESTION_FILTER,
      }),
      this.apiClient.get<{ items: SOAnswerItem[] }>(
        `/questions/${id}/answers`,
        {
          order: "desc",
          sort: "votes",
          pagesize: maxAnswers,
          filter: this.ANSWER_FILTER,
        },
      ),
    ]);

    if (!questionData.items || questionData.items.length === 0) {
      throw new NotFoundError(`Question with ID ${id} not found.`);
    }

    const questionItem = questionData.items[0];
    const summary = this.mapToQuestionSummary(questionItem);

    const rawAnswers = answersData.items || [];
    const answers = rawAnswers.map(this.mapToAnswer);

    // 채택된 답변(isAccepted)이 항상 최상단에 오도록 정렬 (나머지는 score 순)
    answers.sort((a, b) => {
      if (a.isAccepted) return -1;
      if (b.isAccepted) return 1;
      return b.score - a.score;
    });

    return {
      ...summary,
      bodyMarkdown: questionItem.body_markdown || "",
      answers,
    };
  }

  // Helper 매핑 함수들 (UNIX Timestamp -> JS Date 변환 포함)
  private mapToQuestionSummary = (item: SOItem): QuestionSummary => ({
    id: item.question_id,
    title: item.title,
    score: item.score,
    isAnswered: item.is_answered,
    link: item.link,
    creationDate: new Date(item.creation_date * 1000), // 초 -> 밀리초 변환
  });

  private mapToAnswer = (item: SOAnswerItem): Answer => ({
    id: item.answer_id,
    bodyMarkdown: item.body_markdown || "",
    score: item.score,
    isAccepted: item.is_accepted,
    creationDate: new Date(item.creation_date * 1000),
  });
}
