import { AppConfig } from "../core/types";
import { APIError, RateLimitError } from "../utils/errors";

const STACKOVERFLOW_API_BASE = "https://api.stackexchange.com/2.3";

export class ApiClient {
  constructor(private config: AppConfig) {}

  /**
   * 범용 GET 메서드. site 파라미터와 key 파라미터를 자동으로 주입합니다.
   */
  async get<T>(
    endpoint: string,
    params: Record<string, string | number | boolean> = {},
  ): Promise<T> {
    const urlParams = new URLSearchParams({
      site: "stackoverflow",
    });

    for (const [key, value] of Object.entries(params)) {
      urlParams.append(key, String(value));
    }

    // App Key가 존재하면 추가하여 일일 제한을 10,000회로 상향
    if (this.config.appKey) {
      urlParams.append("key", this.config.appKey);
    }

    const url = `${STACKOVERFLOW_API_BASE}${endpoint}?${urlParams.toString()}`;

    try {
      const response = await fetch(url);
      const data = (await response.json()) as any;

      if (!response.ok || data.error_id) {
        this.handleError(response.status, data);
      }

      return data as T;
    } catch (error) {
      if (error instanceof RateLimitError || error instanceof APIError) {
        throw error;
      }
      throw new Error(
        `Network request failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private handleError(statusCode: number, data: any) {
    const errorId = data.error_id;
    const errorMessage = data.error_message || "Unknown API Error";

    // Stack Exchange API에서 502 error_id는 Throttle Violation(Rate Limit)을 의미합니다.
    // HTTP 상태 코드 429 또는 400으로 내려올 때도 있습니다.
    if (errorId === 502 || statusCode === 429) {
      throw new RateLimitError(
        `[Error] API Rate Limit Exceeded (or Throttle Violation).\n${errorMessage}`,
      );
    }

    throw new APIError(
      statusCode,
      `StackOverflow API Error (${errorId}): ${errorMessage}`,
    );
  }
}
