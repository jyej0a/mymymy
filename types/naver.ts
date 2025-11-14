/**
 * @file naver.ts
 * @description 네이버 쇼핑 API 관련 타입 정의
 *
 * 네이버 쇼핑 API 응답 데이터 구조를 정의합니다.
 * PRD.md의 5.2 Naver Shopping Object를 참고합니다.
 */

/**
 * 네이버 쇼핑 상품 정보
 */
export interface NaverProduct {
  /** 상품 제목 */
  title: string;
  /** 가격 (KRW) */
  price: number;
  /** 판매처명 */
  shopName: string;
  /** 상품 URL */
  productUrl: string;
  /** 상품 이미지 URL */
  imageUrl?: string;
  /** 순위 (1-5) */
  rank: number;
}

/**
 * 네이버 쇼핑 검색 결과
 * PRD.md의 5.2 Naver Shopping Object 참고
 */
export interface NaverSearchResult {
  /** 품번/SKU */
  sku: string;
  /** 검색된 상품 목록 */
  products: NaverProduct[];
  /** 최저가 (KRW) */
  lowestPrice: number;
  /** 마지막 업데이트 시간 */
  lastUpdated?: string;
}

