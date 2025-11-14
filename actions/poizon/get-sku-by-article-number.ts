/**
 * @file actions/poizon/get-sku-by-article-number.ts
 * @description Poizon 품번으로 SKU/SPU 정보 조회 Server Action (테스트용)
 *
 * Poizon Open Platform API를 사용하여 품번으로 SKU/SPU 정보를 조회합니다.
 * 테스트 목적으로 원본 API 응답을 그대로 반환합니다.
 *
 * 주요 기능:
 * - 품번으로 SKU/SPU 정보 조회
 * - 원본 API 응답 구조 반환 (검증용)
 * - 사이즈/컬러 정보 포함
 *
 * 핵심 구현 로직:
 * - PoizonApiClient를 사용하여 /dop/api/v1/pop/api/v1/intl-commodity/intl/sku/sku-basic-info/by-article-number 엔드포인트 호출
 * - 원본 API 응답을 그대로 반환하여 검증 가능하도록 함
 * - 에러 발생 시 사용자 친화적 메시지 반환
 *
 * @dependencies
 * - lib/poizon/client.ts: PoizonApiClient
 * - types/poizon.ts: PoizonSkuByArticleNumberResponse, PoizonApiResult
 *
 * @see docs/poizon-api-brand-search.md - API 명세서
 */

'use server';

import { getPoizonApiClient } from '@/lib/poizon/client';
import type { PoizonSkuByArticleNumberResponse, PoizonApiResult } from '@/types/poizon';
import { formatPoizonApiError } from '@/types/poizon';

/**
 * Poizon 품번으로 SKU/SPU 정보 조회 Server Action (테스트용)
 *
 * 품번을 사용하여 SKU/SPU 정보를 조회합니다.
 * 원본 API 응답을 그대로 반환하여 검증 가능하도록 합니다.
 *
 * @param articleNumber - 브랜드 공식 품번 (예: "363663-02")
 * @param region - 판매자 배송 지역 (필수, US, CN, HK, TW, MO, JP, KR, FR, IT, GB, ES, DE)
 * @param options - 선택 파라미터
 * @param options.sellerStatusEnable - 판매자 비즈니스 라인 상품 상태
 * @param options.buyStatusEnable - 구매자 비즈니스 라인 상품 상태
 * @param options.language - 언어 (zh, zh-TW, en, ja, ko, fr)
 * @param options.sellerId - 판매자 ID
 * @returns SKU/SPU 정보 배열 또는 에러 정보
 *
 * @example
 * ```typescript
 * const result = await getSkuByArticleNumber('363663-02', 'US');
 * if (result.success) {
 *   console.log(result.data[0].spuInfo.title); // 상품명
 *   console.log(result.data[0].skuInfoList[0].regionSalePvInfoList); // 사이즈/컬러 정보
 * }
 * ```
 */
export async function getSkuByArticleNumber(
  articleNumber: string,
  region: string,
  options?: {
    sellerStatusEnable?: boolean;
    buyStatusEnable?: boolean;
    language?: string;
    sellerId?: number;
  }
): Promise<PoizonApiResult<PoizonSkuByArticleNumberResponse[]>> {
  // 입력 검증
  if (!articleNumber || articleNumber.trim().length === 0) {
    return {
      success: false,
      error: {
        code: 400,
        message: 'articleNumber가 유효하지 않습니다.',
        userMessage: '품번을 입력해주세요.',
      },
    };
  }

  if (!region || region.trim().length === 0) {
    return {
      success: false,
      error: {
        code: 400,
        message: 'region이 유효하지 않습니다.',
        userMessage: '지역을 입력해주세요.',
      },
    };
  }

  try {
    const client = getPoizonApiClient();

    // API 호출: Query Sku&Spu Information by Brand Official Item Number
    // 엔드포인트: /dop/api/v1/pop/api/v1/intl-commodity/intl/sku/sku-basic-info/by-article-number
    const requestBody: Record<string, unknown> = {
      articleNumber: articleNumber.trim(),
      region: region.trim(),
    };

    if (options?.sellerStatusEnable !== undefined) {
      requestBody.sellerStatusEnable = options.sellerStatusEnable;
    }
    if (options?.buyStatusEnable !== undefined) {
      requestBody.buyStatusEnable = options.buyStatusEnable;
    }
    if (options?.language) {
      requestBody.language = options.language;
    }
    if (options?.sellerId) {
      requestBody.sellerId = options.sellerId;
    }

    const response = await client.post<PoizonSkuByArticleNumberResponse[]>(
      '/dop/api/v1/pop/api/v1/intl-commodity/intl/sku/sku-basic-info/by-article-number',
      requestBody
    );

    // 응답 배열 확인
    const responseArray = Array.isArray(response) ? response : [response];

    return {
      success: true,
      data: responseArray,
    };
  } catch (error) {
    return {
      success: false,
      error: formatPoizonApiError(error),
    };
  }
}

