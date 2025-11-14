/**
 * @file actions/poizon/get-listing-recommendations.ts
 * @description Poizon 최저가 추천 Server Action
 *
 * Poizon Open Platform API의 Listing Recommendations API를 사용하여
 * 특정 상품의 최저가 정보를 조회합니다.
 *
 * 주요 기능:
 * - globalSkuId로 최저가 정보 조회
 * - 전역 최저가, 지역 최저가, 다른 플랫폼 최저가 등 제공
 *
 * 핵심 구현 로직:
 * - PoizonApiClient를 사용하여 /recommend-bid/price 엔드포인트 호출
 * - API 응답을 PoizonListingRecommendations 타입으로 변환
 * - 에러 발생 시 사용자 친화적 메시지 반환
 *
 * @dependencies
 * - lib/poizon/client.ts: PoizonApiClient
 * - types/poizon.ts: PoizonListingRecommendations, PoizonApiResult
 *
 * @see PRD.md 5.5 Listing Recommendations Response
 */

'use server';

import { getPoizonApiClient } from '@/lib/poizon/client';
import type {
  PoizonListingRecommendations,
  PoizonApiResult,
} from '@/types/poizon';
import { formatPoizonApiError } from '@/types/poizon';

/**
 * Poizon API 응답의 Listing Recommendations 타입 (실제 API 응답 구조에 맞게 조정 필요)
 */
interface PoizonApiListingRecommendationsResponse {
  globalSkuId?: number;
  globalMinPrice?: number;
  localMinPrice?: number;
  otherPlatformMinPrice?: number;
  usMinPrice?: number;
  currency?: string;
  region?: string;
  [key: string]: unknown;
}

/**
 * API 응답을 PoizonListingRecommendations 타입으로 변환
 *
 * @param apiResponse - API 응답 객체
 * @returns PoizonListingRecommendations 객체
 */
function transformApiResponseToRecommendations(
  apiResponse: PoizonApiListingRecommendationsResponse
): PoizonListingRecommendations {
  return {
    globalSkuId: apiResponse.globalSkuId || 0,
    globalMinPrice: apiResponse.globalMinPrice || 0,
    localMinPrice: apiResponse.localMinPrice || 0,
    otherPlatformMinPrice: apiResponse.otherPlatformMinPrice,
    usMinPrice: apiResponse.usMinPrice,
    currency: apiResponse.currency || 'CNY',
    region: apiResponse.region || 'CN',
  };
}

/**
 * Poizon 최저가 추천 조회 Server Action
 *
 * Listing Recommendations API를 사용하여 특정 상품의 최저가 정보를 조회합니다.
 * 이 정보는 가격 비교에 사용됩니다.
 *
 * @param globalSkuId - Poizon 전역 SKU ID
 * @returns 최저가 추천 정보 또는 에러 정보
 *
 * @example
 * ```typescript
 * const result = await getListingRecommendations(12000001925);
 * if (result.success) {
 *   console.log(result.data.globalMinPrice); // 전역 최저가
 *   console.log(result.data.localMinPrice); // 지역 최저가
 * }
 * ```
 */
export async function getListingRecommendations(
  globalSkuId: number
): Promise<PoizonApiResult<PoizonListingRecommendations>> {
  // 입력 검증
  if (!globalSkuId || globalSkuId <= 0) {
    return {
      success: false,
      error: {
        code: 400,
        message: 'globalSkuId가 유효하지 않습니다.',
        userMessage: '상품 ID가 올바르지 않습니다. 다시 시도해주세요.',
      },
    };
  }

  try {
    const client = getPoizonApiClient();

    // API 호출: Listing Recommendations
    const response = await client.post<PoizonApiListingRecommendationsResponse>(
      '/recommend-bid/price',
      {
        globalSkuId,
        // 실제 API 문서에 따라 추가 파라미터 필요할 수 있음
        // 예: countryCode, currency 등
      }
    );

    // 응답 변환
    const recommendations = transformApiResponseToRecommendations(response);

    // globalSkuId가 0인 경우 에러 처리
    if (recommendations.globalSkuId === 0) {
      return {
        success: false,
        error: {
          code: 404,
          message: '최저가 정보를 찾을 수 없습니다.',
          userMessage: '해당 상품의 최저가 정보를 찾을 수 없습니다.',
        },
      };
    }

    return {
      success: true,
      data: recommendations,
    };
  } catch (error) {
    return {
      success: false,
      error: formatPoizonApiError(error),
    };
  }
}

