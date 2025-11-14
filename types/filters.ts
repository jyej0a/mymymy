/**
 * @file filters.ts
 * @description 필터 관련 타입 정의
 *
 * 상품 검색 필터 옵션을 정의합니다.
 * PRD.md의 4.1 메인 화면 구성 - 필터 섹션을 참고합니다.
 */

/**
 * 필터 옵션
 */
export interface FilterOptions {
  /** 선택된 브랜드 목록 (빈 배열이면 전체) */
  brands: string[];
  /** 최소 가격 (KRW) */
  minPrice?: number;
  /** 최대 가격 (KRW) */
  maxPrice?: number;
}

/**
 * 기본 필터 옵션
 */
export const DEFAULT_FILTER_OPTIONS: FilterOptions = {
  brands: [],
  minPrice: undefined,
  maxPrice: undefined,
};

