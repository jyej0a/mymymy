/**
 * @file lib/naver/client.ts
 * @description 네이버 쇼핑 API 클라이언트 래퍼
 *
 * 네이버 쇼핑 API를 호출하기 위한 클라이언트 래퍼입니다.
 * 상품 검색, 최저가 조회 등의 기능을 제공합니다.
 *
 * Rate Limit:
 * - 일당: 25,000 requests
 *
 * 참고 문서:
 * - Naver Developers: https://developers.naver.com
 * - 네이버 쇼핑 API: https://developers.naver.com/docs/serviceapi/search/shopping/shopping.md
 *
 * @dependencies
 * - 없음 (순수 TypeScript)
 */

/**
 * 네이버 쇼핑 API 응답 타입
 */
export interface NaverShoppingResponse {
  lastBuildDate: string;
  total: number;
  start: number;
  display: number;
  items: NaverShoppingItem[];
}

/**
 * 네이버 쇼핑 상품 아이템 타입
 */
export interface NaverShoppingItem {
  title: string; // 상품명 (HTML 태그 제거 필요)
  link: string; // 상품 링크
  image: string; // 상품 이미지 URL
  lprice: string; // 최저가 (숫자 문자열)
  hprice: string; // 최고가 (숫자 문자열, 없으면 빈 문자열)
  mallName: string; // 판매처 이름
  productId: string; // 상품 ID
  productType: string; // 상품 타입
  brand: string; // 브랜드명
  maker: string; // 제조사
  category1: string; // 카테고리1
  category2: string; // 카테고리2
  category3: string; // 카테고리3
  category4: string; // 카테고리4
}

/**
 * 네이버 쇼핑 검색 옵션
 */
export interface NaverShoppingSearchOptions {
  query: string; // 검색어 (필수)
  display?: number; // 검색 결과 출력 건수 (1-100, 기본값: 10)
  start?: number; // 검색 시작 위치 (1-1000, 기본값: 1)
  sort?: "sim" | "date" | "asc" | "dsc"; // 정렬 옵션 (기본값: "sim")
}

/**
 * 네이버 쇼핑 API 에러 타입
 */
export class NaverApiError extends Error {
  constructor(
    public code: string,
    public message: string,
    public originalError?: unknown
  ) {
    super(message);
    this.name = "NaverApiError";
  }
}

/**
 * 네이버 쇼핑 API 클라이언트
 */
export class NaverShoppingClient {
  private baseUrl = "https://openapi.naver.com/v1/search/shop.json";
  private clientId: string;
  private clientSecret: string;

  constructor() {
    this.clientId = process.env.NAVER_CLIENT_ID || "";
    this.clientSecret = process.env.NAVER_CLIENT_SECRET || "";

    if (!this.clientId || !this.clientSecret) {
      throw new Error(
        "NAVER_CLIENT_ID and NAVER_CLIENT_SECRET must be set in environment variables"
      );
    }
  }

  /**
   * 네이버 쇼핑 상품 검색
   *
   * @param options - 검색 옵션
   * @returns 검색 결과
   * @throws NaverApiError
   */
  async searchProducts(
    options: NaverShoppingSearchOptions
  ): Promise<NaverShoppingResponse> {
    const { query, display = 10, start = 1, sort = "sim" } = options;

    // 검색 파라미터 구성
    const params = new URLSearchParams({
      query,
      display: display.toString(),
      start: start.toString(),
      sort,
    });

    const url = `${this.baseUrl}?${params.toString()}`;

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "X-Naver-Client-Id": this.clientId,
          "X-Naver-Client-Secret": this.clientSecret,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new NaverApiError(
          response.status.toString(),
          `API request failed: ${errorText}`
        );
      }

      const data: NaverShoppingResponse = await response.json();

      return data;
    } catch (error) {
      if (error instanceof NaverApiError) {
        throw error;
      }

      throw new NaverApiError(
        "UNKNOWN",
        error instanceof Error ? error.message : String(error),
        error
      );
    }
  }

  /**
   * 품번으로 상품 검색 (최저가 Top 5 조회)
   *
   * @param articleNumber - 품번 (예: "DM9652-100")
   * @returns 최저가 Top 5 상품 목록
   */
  async searchByArticleNumber(
    articleNumber: string
  ): Promise<NaverShoppingItem[]> {
    const result = await this.searchProducts({
      query: articleNumber,
      display: 5,
      sort: "asc", // 가격 오름차순 (최저가 우선)
    });

    return result.items;
  }

  /**
   * HTML 태그 제거 헬퍼 함수
   *
   * 네이버 쇼핑 API는 상품명에 HTML 태그를 포함할 수 있습니다.
   *
   * @param html - HTML 문자열
   * @returns 태그가 제거된 문자열
   */
  static removeHtmlTags(html: string): string {
    return html.replace(/<[^>]*>/g, "");
  }

  /**
   * 가격을 숫자로 변환
   *
   * @param priceString - 가격 문자열
   * @returns 가격 숫자
   */
  static parsePrice(priceString: string): number {
    return parseInt(priceString.replace(/,/g, ""), 10) || 0;
  }
}

/**
 * 네이버 쇼핑 API 클라이언트 싱글톤 인스턴스
 */
let clientInstance: NaverShoppingClient | null = null;

/**
 * 네이버 쇼핑 API 클라이언트 인스턴스 가져오기
 */
export function getNaverShoppingClient(): NaverShoppingClient {
  if (!clientInstance) {
    clientInstance = new NaverShoppingClient();
  }
  return clientInstance;
}

