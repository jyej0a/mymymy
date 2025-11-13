/**
 * @file lib/exchange-rate/client.ts
 * @description 환율 API 클라이언트
 *
 * exchangerate-api.com을 사용하여 환율 정보를 조회합니다.
 * CNY(중국 위안화) → KRW(한국 원화) 환율 조회를 주로 사용합니다.
 *
 * 무료 플랜:
 * - API 키 없이도 사용 가능 (제한적)
 * - 월 1,500 requests
 * - 유료 플랜: 월 10,000+ requests
 *
 * 참고 문서:
 * - exchangerate-api.com: https://www.exchangerate-api.com/
 * - API 문서: https://www.exchangerate-api.com/docs
 *
 * @dependencies
 * - 없음 (순수 TypeScript)
 */

/**
 * 환율 API 응답 타입 (exchangerate-api.com)
 */
export interface ExchangeRateResponse {
  result: string; // "success" 또는 "error"
  documentation: string;
  terms_of_use: string;
  time_last_update_unix: number;
  time_last_update_utc: string;
  time_next_update_unix: number;
  time_next_update_utc: string;
  base_code: string; // 기준 통화 (예: "CNY")
  conversion_rates: Record<string, number>; // 통화별 환율
}

/**
 * 환율 조회 결과 타입
 */
export interface ExchangeRateResult {
  from: string; // 기준 통화
  to: string; // 대상 통화
  rate: number; // 환율
  lastUpdated: Date; // 마지막 업데이트 시간
}

/**
 * 환율 API 에러 타입
 */
export class ExchangeRateError extends Error {
  constructor(
    public code: string,
    public message: string,
    public originalError?: unknown
  ) {
    super(message);
    this.name = "ExchangeRateError";
  }
}

/**
 * 환율 캐시 타입
 */
interface ExchangeRateCache {
  rate: number;
  lastUpdated: number;
  from: string;
  to: string;
}

/**
 * 환율 캐시 (메모리 기반)
 * 캐시 유효 시간: 5분
 */
const CACHE_DURATION = 5 * 60 * 1000; // 5분
const cache: Map<string, ExchangeRateCache> = new Map();

/**
 * 캐시 키 생성
 */
function getCacheKey(from: string, to: string): string {
  return `${from}_${to}`;
}

/**
 * 환율 조회 (캐싱 포함)
 *
 * @param from - 기준 통화 코드 (예: "CNY")
 * @param to - 대상 통화 코드 (예: "KRW")
 * @param useCache - 캐시 사용 여부 (기본값: true)
 * @returns 환율 정보
 * @throws ExchangeRateError
 */
export async function getExchangeRate(
  from: string = "CNY",
  to: string = "KRW",
  useCache: boolean = true
): Promise<ExchangeRateResult> {
  const cacheKey = getCacheKey(from, to);

  // 캐시 확인
  if (useCache) {
    const cached = cache.get(cacheKey);
    if (cached) {
      const now = Date.now();
      if (now - cached.lastUpdated < CACHE_DURATION) {
        return {
          from: cached.from,
          to: cached.to,
          rate: cached.rate,
          lastUpdated: new Date(cached.lastUpdated),
        };
      }
    }
  }

  // API 키 확인 (선택사항)
  const apiKey = process.env.EXCHANGE_RATE_API_KEY;

  // API URL 구성
  // 무료 플랜: https://open.er-api.com/v6/latest/{base_code}
  // 유료 플랜: https://v6.exchangerate-api.com/v6/{api_key}/latest/{base_code}
  let url: string;
  if (apiKey) {
    url = `https://v6.exchangerate-api.com/v6/${apiKey}/latest/${from}`;
  } else {
    url = `https://open.er-api.com/v6/latest/${from}`;
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      throw new ExchangeRateError(
        response.status.toString(),
        `API request failed: ${response.statusText}`
      );
    }

    const data: ExchangeRateResponse = await response.json();

    if (data.result !== "success") {
      throw new ExchangeRateError(
        "API_ERROR",
        "Failed to fetch exchange rate"
      );
    }

    // 환율 추출
    const rate = data.conversion_rates[to];
    if (!rate) {
      throw new ExchangeRateError(
        "INVALID_CURRENCY",
        `Currency ${to} not found in response`
      );
    }

    // 결과 생성
    const result: ExchangeRateResult = {
      from,
      to,
      rate,
      lastUpdated: new Date(data.time_last_update_unix * 1000),
    };

    // 캐시 저장
    cache.set(cacheKey, {
      rate,
      lastUpdated: Date.now(),
      from,
      to,
    });

    return result;
  } catch (error) {
    if (error instanceof ExchangeRateError) {
      throw error;
    }

    throw new ExchangeRateError(
      "UNKNOWN",
      error instanceof Error ? error.message : String(error),
      error
    );
  }
}

/**
 * CNY → KRW 환율 조회 (편의 함수)
 *
 * @param useCache - 캐시 사용 여부 (기본값: true)
 * @returns CNY → KRW 환율
 */
export async function getCNYToKRWRate(
  useCache: boolean = true
): Promise<number> {
  const result = await getExchangeRate("CNY", "KRW", useCache);
  return result.rate;
}

/**
 * 환율 변환
 *
 * @param amount - 변환할 금액
 * @param from - 기준 통화 코드
 * @param to - 대상 통화 코드
 * @param useCache - 캐시 사용 여부 (기본값: true)
 * @returns 변환된 금액
 */
export async function convertCurrency(
  amount: number,
  from: string = "CNY",
  to: string = "KRW",
  useCache: boolean = true
): Promise<number> {
  const rate = await getExchangeRate(from, to, useCache);
  return amount * rate.rate;
}

/**
 * 캐시 초기화 (테스트용)
 */
export function clearExchangeRateCache(): void {
  cache.clear();
}

/**
 * 캐시 상태 조회
 */
export function getCacheStatus(): {
  size: number;
  entries: Array<{
    key: string;
    from: string;
    to: string;
    rate: number;
    age: number; // 밀리초
  }>;
} {
  const now = Date.now();
  return {
    size: cache.size,
    entries: Array.from(cache.entries()).map(([key, value]) => ({
      key,
      from: value.from,
      to: value.to,
      rate: value.rate,
      age: now - value.lastUpdated,
    })),
  };
}

