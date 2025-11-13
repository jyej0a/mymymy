/**
 * @file lib/poizon/client.ts
 * @description Poizon Open Platform API 클라이언트 래퍼
 *
 * Poizon Open Platform API 호출을 위한 클라이언트 래퍼입니다.
 * Rate Limit 관리, 에러 핸들링, 자동 재시도 등의 기능을 제공합니다.
 *
 * Rate Limit:
 * - 초당: 5 requests
 * - 분당: 300 requests
 * - 시간당: 10,000 requests
 * - 일당: 20,000 requests
 *
 * 참고 문서:
 * - API Introduction: https://open.poizon.com/doc/list/documentationDetail/15
 * - Authentication: https://open.poizon.com/doc/list/documentationDetail/9
 *
 * @dependencies
 * - lib/poizon/auth.ts: 인증 파라미터 생성
 * - lib/poizon/rate-limit.ts: Rate Limit 관리
 */

import { createAuthParams } from "./auth";
import { checkRateLimit, recordRequest } from "./rate-limit";

/**
 * Poizon API 응답 타입
 */
export interface PoizonApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
  success: boolean;
}

/**
 * Poizon API 에러 타입
 */
export class PoizonApiError extends Error {
  constructor(
    public code: number,
    public message: string,
    public originalError?: unknown
  ) {
    super(message);
    this.name = "PoizonApiError";
  }
}

/**
 * Poizon API 요청 옵션
 */
export interface PoizonApiRequestOptions {
  method?: "GET" | "POST";
  body?: Record<string, unknown>;
  retry?: boolean;
  retryCount?: number;
}

/**
 * Poizon API 클라이언트
 */
export class PoizonApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl =
      process.env.POIZON_API_BASE_URL || "https://open.poizon.com";
  }

  /**
   * Poizon API 요청 실행
   *
   * @param endpoint - API 엔드포인트 (예: /intl-commodity)
   * @param options - 요청 옵션
   * @returns API 응답 데이터
   * @throws PoizonApiError
   */
  async request<T = unknown>(
    endpoint: string,
    options: PoizonApiRequestOptions = {}
  ): Promise<T> {
    const {
      method = "POST",
      body = {},
      retry = true,
      retryCount = 3,
    } = options;

    // Rate Limit 확인
    await checkRateLimit();

    // 인증 파라미터 생성
    const authParams = createAuthParams();

    // 요청 URL 구성
    const url = `${this.baseUrl}${endpoint}`;

    // 요청 본문 구성 (인증 파라미터 + 본문)
    const requestBody = {
      ...authParams,
      ...body,
    };

    let lastError: Error | null = null;

    // 재시도 로직
    for (let attempt = 0; attempt <= retryCount; attempt++) {
      try {
        // Rate Limit 기록
        recordRequest();

        // API 요청
        const response = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
          },
          body: method === "POST" ? JSON.stringify(requestBody) : undefined,
        });

        // 응답 파싱
        const result: PoizonApiResponse<T> = await response.json();

        // 에러 처리
        if (!result.success || result.code !== 200) {
          throw new PoizonApiError(
            result.code,
            result.message || "API request failed"
          );
        }

        return result.data;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Rate Limit 에러인 경우 재시도하지 않음
        if (
          error instanceof PoizonApiError &&
          (error.code === 429 || error.message.includes("rate limit"))
        ) {
          throw error;
        }

        // 마지막 시도가 아니고 재시도 옵션이 활성화된 경우
        if (attempt < retryCount && retry) {
          // 지수 백오프: 1초, 2초, 4초
          const delay = Math.pow(2, attempt) * 1000;
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }

        throw error;
      }
    }

    throw lastError || new Error("Request failed");
  }

  /**
   * GET 요청
   */
  async get<T = unknown>(
    endpoint: string,
    params?: Record<string, unknown>
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "GET",
      body: params,
    });
  }

  /**
   * POST 요청
   */
  async post<T = unknown>(
    endpoint: string,
    body?: Record<string, unknown>
  ): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body,
    });
  }
}

/**
 * Poizon API 클라이언트 싱글톤 인스턴스
 */
let clientInstance: PoizonApiClient | null = null;

/**
 * Poizon API 클라이언트 인스턴스 가져오기
 */
export function getPoizonApiClient(): PoizonApiClient {
  if (!clientInstance) {
    clientInstance = new PoizonApiClient();
  }
  return clientInstance;
}

