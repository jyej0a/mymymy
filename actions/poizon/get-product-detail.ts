/**
 * @file actions/poizon/get-product-detail.ts
 * @description Poizon 상품 상세 조회 Server Action
 *
 * Poizon Open Platform API를 사용하여 특정 상품의 상세 정보를 조회합니다.
 *
 * 주요 기능:
 * - globalSkuId로 상품 상세 정보 조회
 * - 이미지 URL, 판매량, 입찰 수 등 상세 정보 제공
 *
 * 핵심 구현 로직:
 * - PoizonApiClient를 사용하여 /intl-commodity 엔드포인트 호출
 * - API 응답을 PoizonProduct 타입으로 변환
 * - 에러 발생 시 사용자 친화적 메시지 반환
 *
 * @dependencies
 * - lib/poizon/client.ts: PoizonApiClient
 * - types/poizon.ts: PoizonProduct, PoizonApiResult
 *
 * @see PRD.md 5.1 Poizon Product Object
 */

'use server';

import { getPoizonApiClient } from '@/lib/poizon/client';
import type { PoizonProduct, PoizonApiResult } from '@/types/poizon';
import { formatPoizonApiError } from '@/types/poizon';

/**
 * Poizon API 응답의 상품 상세 정보 타입 (실제 API 응답 구조에 맞게 조정 필요)
 */
interface PoizonApiProductDetailResponse {
  globalSkuId?: number;
  skuId?: number;
  articleNumber?: string; // 품번
  productName?: string;
  productNameEn?: string;
  brandName?: string;
  category?: string;
  minPrice?: number; // 최저가
  currency?: string;
  salesVolume?: number;
  bidCount?: number;
  imageUrl?: string;
  imageUrls?: string[]; // 이미지 URL 배열
  releaseDate?: string;
  description?: string;
  specifications?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * API 응답을 PoizonProduct 타입으로 변환
 *
 * @param apiResponse - API 응답 객체
 * @returns PoizonProduct 객체
 */
function transformApiResponseToProduct(
  apiResponse: PoizonApiProductDetailResponse
): PoizonProduct {
  // 이미지 URL 처리 (단일 URL 또는 배열)
  let imageUrl: string | undefined;
  if (apiResponse.imageUrl) {
    imageUrl = apiResponse.imageUrl;
  } else if (
    Array.isArray(apiResponse.imageUrls) &&
    apiResponse.imageUrls.length > 0
  ) {
    imageUrl = apiResponse.imageUrls[0];
  }

  return {
    sku: apiResponse.articleNumber || '',
    globalSkuId: apiResponse.globalSkuId,
    productName: apiResponse.productName || apiResponse.productNameEn || '',
    productNameEn: apiResponse.productNameEn,
    brand: apiResponse.brandName,
    category: apiResponse.category,
    lowestBidPrice: apiResponse.minPrice || 0,
    currency: apiResponse.currency || 'CNY',
    salesVolume: apiResponse.salesVolume || 0,
    bidCount: apiResponse.bidCount,
    imageUrl,
    releaseDate: apiResponse.releaseDate,
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Poizon 상품 상세 조회 Server Action
 *
 * globalSkuId를 사용하여 특정 상품의 상세 정보를 조회합니다.
 * 이미지 URL, 판매량, 입찰 수 등 상세 정보를 포함합니다.
 *
 * @param globalSkuId - Poizon 전역 SKU ID
 * @returns 상품 상세 정보 또는 에러 정보
 *
 * @example
 * ```typescript
 * const result = await getPoizonProductDetail(12000002020);
 * if (result.success) {
 *   console.log(result.data.productName); // 상품명
 *   console.log(result.data.lowestBidPrice); // 최저가
 *   console.log(result.data.imageUrl); // 이미지 URL
 * }
 * ```
 */
export async function getPoizonProductDetail(
  globalSkuId: number
): Promise<PoizonApiResult<PoizonProduct>> {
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

    // 주의: Poizon API에는 globalSkuId로 직접 조회하는 엔드포인트가 없습니다.
    // 대신 articleNumber나 globalSpuId를 사용해야 합니다.
    // 실제로는 articleNumber를 파라미터로 받아야 하지만, 
    // 기존 코드와의 호환성을 위해 globalSkuId를 받아서 에러를 반환하도록 합니다.
    
    return {
      success: false,
      error: {
        code: 400,
        message: 'globalSkuId로 직접 조회하는 API는 지원되지 않습니다. articleNumber를 사용해주세요.',
        userMessage: '상품 조회는 품번(articleNumber)을 사용해야 합니다. 검색 기능을 이용해주세요.',
      },
    };
  } catch (error) {
    return {
      success: false,
      error: formatPoizonApiError(error),
    };
  }
}

