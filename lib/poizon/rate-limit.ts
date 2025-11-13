/**
 * @file lib/poizon/rate-limit.ts
 * @description Poizon Open Platform API Rate Limit 관리 유틸리티
 *
 * Poizon API의 Rate Limit을 관리하는 유틸리티입니다.
 * 메모리 기반으로 요청 횟수를 추적하고, Rate Limit을 초과하지 않도록 제어합니다.
 *
 * Rate Limit:
 * - 초당: 5 requests
 * - 분당: 300 requests
 * - 시간당: 10,000 requests
 * - 일당: 20,000 requests
 *
 * 참고: 프로덕션 환경에서는 Redis 등 외부 저장소를 사용하는 것을 권장합니다.
 *
 * @dependencies
 * - 없음 (순수 TypeScript)
 */

/**
 * Rate Limit 설정
 */
const RATE_LIMITS = {
  perSecond: 5,
  perMinute: 300,
  perHour: 10000,
  perDay: 20000,
} as const;

/**
 * 요청 기록 타입
 */
interface RequestRecord {
  timestamp: number;
}

/**
 * 요청 기록 저장소 (메모리 기반)
 * 프로덕션에서는 Redis 등을 사용하는 것을 권장합니다.
 */
class RateLimitStore {
  private requests: RequestRecord[] = [];
  private readonly maxRecords = RATE_LIMITS.perDay; // 일일 최대 요청 수만큼만 저장

  /**
   * 요청 기록 추가
   */
  addRequest(): void {
    const now = Date.now();
    this.requests.push({ timestamp: now });

    // 오래된 기록 제거 (24시간 이상)
    const oneDayAgo = now - 24 * 60 * 60 * 1000;
    this.requests = this.requests.filter(
      (record) => record.timestamp > oneDayAgo
    );

    // 최대 기록 수 제한
    if (this.requests.length > this.maxRecords) {
      this.requests = this.requests.slice(-this.maxRecords);
    }
  }

  /**
   * 특정 시간 범위 내의 요청 수 조회
   */
  getRequestCount(timeWindowMs: number): number {
    const now = Date.now();
    const cutoff = now - timeWindowMs;
    return this.requests.filter((record) => record.timestamp > cutoff).length;
  }

  /**
   * 모든 기록 초기화 (테스트용)
   */
  clear(): void {
    this.requests = [];
  }
}

// 싱글톤 인스턴스
const store = new RateLimitStore();

/**
 * Rate Limit 확인 및 대기
 *
 * Rate Limit을 초과한 경우 적절한 시간만큼 대기합니다.
 *
 * @throws Error - Rate Limit을 초과한 경우
 */
export async function checkRateLimit(): Promise<void> {
  const now = Date.now();

  // 초당 요청 수 확인
  const requestsPerSecond = store.getRequestCount(1000);
  if (requestsPerSecond >= RATE_LIMITS.perSecond) {
    // 1초 대기
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  // 분당 요청 수 확인
  const requestsPerMinute = store.getRequestCount(60 * 1000);
  if (requestsPerMinute >= RATE_LIMITS.perMinute) {
    // 남은 시간 계산 (최대 60초)
    const oldestRequest = store.getRequestCount(60 * 1000);
    const waitTime = Math.min(60 * 1000, 1000); // 최소 1초 대기
    await new Promise((resolve) => setTimeout(resolve, waitTime));
  }

  // 시간당 요청 수 확인
  const requestsPerHour = store.getRequestCount(60 * 60 * 1000);
  if (requestsPerHour >= RATE_LIMITS.perHour) {
    throw new Error(
      `Rate limit exceeded: ${requestsPerHour} requests per hour (limit: ${RATE_LIMITS.perHour})`
    );
  }

  // 일당 요청 수 확인
  const requestsPerDay = store.getRequestCount(24 * 60 * 60 * 1000);
  if (requestsPerDay >= RATE_LIMITS.perDay) {
    throw new Error(
      `Rate limit exceeded: ${requestsPerDay} requests per day (limit: ${RATE_LIMITS.perDay})`
    );
  }
}

/**
 * 요청 기록
 *
 * API 요청이 실행될 때 호출하여 요청을 기록합니다.
 */
export function recordRequest(): void {
  store.addRequest();
}

/**
 * 현재 Rate Limit 상태 조회
 *
 * @returns Rate Limit 상태 정보
 */
export function getRateLimitStatus() {
  return {
    perSecond: {
      current: store.getRequestCount(1000),
      limit: RATE_LIMITS.perSecond,
    },
    perMinute: {
      current: store.getRequestCount(60 * 1000),
      limit: RATE_LIMITS.perMinute,
    },
    perHour: {
      current: store.getRequestCount(60 * 60 * 1000),
      limit: RATE_LIMITS.perHour,
    },
    perDay: {
      current: store.getRequestCount(24 * 60 * 60 * 1000),
      limit: RATE_LIMITS.perDay,
    },
  };
}

/**
 * Rate Limit 저장소 초기화 (테스트용)
 */
export function clearRateLimitStore(): void {
  store.clear();
}

