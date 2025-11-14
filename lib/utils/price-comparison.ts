/**
 * @file lib/utils/price-comparison.ts
 * @description 가격 비교 계산 유틸리티 함수
 *
 * 포이즌 가격과 네이버 최저가를 비교하여 마진을 계산합니다.
 * PRD.md의 5.3 Price Comparison Result를 참고합니다.
 *
 * @dependencies
 * - @/types/price-comparison: PriceComparison 타입
 */

import { PriceComparison } from "@/types/price-comparison";

/**
 * 가격 비교 결과 계산
 *
 * @param poizonPrice - 포이즌 가격 (CNY)
 * @param naverPrice - 네이버 최저가 (KRW)
 * @param exchangeRate - 환율 (CNY → KRW, 기본값: 200)
 * @param sku - 품번/SKU
 * @returns 가격 비교 결과
 */
export function calculatePriceComparison(
  poizonPrice: number,
  naverPrice: number,
  exchangeRate: number = 200,
  sku: string
): PriceComparison {
  // 포이즌 가격을 KRW로 변환
  const poizonPriceKRW = poizonPrice * exchangeRate;

  // 예상 마진 계산
  const profitMargin = naverPrice - poizonPriceKRW;

  // 마진율 계산 (%)
  const profitRate = naverPrice > 0 ? (profitMargin / naverPrice) * 100 : 0;

  // 추천 여부 (마진율이 20% 이상인 경우 추천)
  const recommended = profitRate >= 20;

  return {
    sku,
    poizonPrice,
    poizonPriceKRW: Math.round(poizonPriceKRW),
    naverLowestPrice: naverPrice,
    profitMargin: Math.round(profitMargin),
    profitRate: Math.round(profitRate * 10) / 10, // 소수점 첫째 자리까지
    exchangeRate,
    recommended,
  };
}

