/**
 * @file price-comparison.ts
 * @description 가격 비교 결과 관련 타입 정의
 *
 * 포이즌과 네이버 쇼핑의 가격 비교 결과를 정의합니다.
 * PRD.md의 5.3 Price Comparison Result를 참고합니다.
 */

/**
 * 가격 비교 결과
 * PRD.md의 5.3 Price Comparison Result 참고
 */
export interface PriceComparison {
  /** 품번/SKU */
  sku: string;
  /** 포이즌 가격 (CNY) */
  poizonPrice: number;
  /** 포이즌 가격 (KRW로 변환) */
  poizonPriceKRW: number;
  /** 네이버 최저가 (KRW) */
  naverLowestPrice: number;
  /** 예상 마진 (KRW) */
  profitMargin: number;
  /** 마진율 (%) */
  profitRate: number;
  /** 환율 (CNY → KRW) */
  exchangeRate: number;
  /** 추천 여부 (마진율이 충분한 경우 true) */
  recommended: boolean;
}

/**
 * 마진율 등급
 * PRD.md의 7.2 컬러 팔레트 참고
 */
export type MarginGrade = 'low' | 'medium' | 'high';

/**
 * 마진율에 따른 등급 반환
 * @param profitRate 마진율 (%)
 * @returns 마진율 등급
 */
export function getMarginGrade(profitRate: number): MarginGrade {
  if (profitRate < 10) return 'low';
  if (profitRate < 20) return 'medium';
  return 'high';
}

/**
 * 마진율 등급에 따른 색상 클래스 반환
 * @param profitRate 마진율 (%)
 * @returns Tailwind CSS 색상 클래스
 */
export function getMarginColorClass(profitRate: number): string {
  const grade = getMarginGrade(profitRate);
  switch (grade) {
    case 'low':
      return 'text-red-600 dark:text-red-400'; // 빨강 < 10%
    case 'medium':
      return 'text-yellow-600 dark:text-yellow-400'; // 노랑 10-20%
    case 'high':
      return 'text-green-600 dark:text-green-400'; // 초록 > 20%
  }
}

