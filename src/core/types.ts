export interface AppConfig {
  appKey?: string;
}

export interface QuestionSummary {
  id: number;
  title: string;
  score: number;
  isAnswered: boolean;
  link: string;
  creationDate: Date; // Timestamp 대신 파싱된 Date 객체 사용
}

export interface Answer {
  id: number;
  bodyMarkdown: string; // 마크다운 본문
  score: number;
  isAccepted: boolean;
  creationDate: Date;
}

export interface QuestionDetail extends QuestionSummary {
  bodyMarkdown: string; // 질문 본문 마크다운
  answers: Answer[]; // 정렬 및 제한된 답변 목록
}

export interface SearchOptions {
  sort?: "activity" | "creation" | "votes" | "relevance";
  order?: "asc" | "desc";
  tagged?: string;
  nottagged?: string;
  title?: string;
  body?: string;
  accepted?: boolean;
  answers?: number;
  views?: number;
  user?: number;
  closed?: boolean;
  fromdate?: number;
  todate?: number;
}

export interface IQuestionRepository {
  /**
   * SO API의 /search/advanced 엔드포인트를 호출하여 질문 목록을 가져옵니다.
   */
  search(query: string, limit?: number, options?: SearchOptions): Promise<QuestionSummary[]>;

  /**
   * 특정 질문의 상세 내용과 답변을 가져옵니다.
   */
  getQuestionWithAnswers(
    id: number,
    maxAnswers?: number,
  ): Promise<QuestionDetail>;
}
