/**
 * @file actions/poizon/get-brand-by-id.ts
 * @description Poizon 브랜드 정보 조회 Server Action
 *
 * Poizon Open Platform API를 사용하여 브랜드 ID로 브랜드 정보를 조회합니다.
 *
 * 주요 기능:
 * - 브랜드 ID 배열로 브랜드 정보 조회 (최대 50개)
 * - 브랜드명, 로고 URL 등 브랜드 정보 제공
 *
 * 핵심 구현 로직:
 * - PoizonApiClient를 사용하여 /dop/api/v1/pop/api/v1/intl-commodity/intl/brand/query/by-id 엔드포인트 호출
 * - API 응답을 PoizonBrand 타입으로 변환
 * - 에러 발생 시 사용자 친화적 메시지 반환
 *
 * @dependencies
 * - lib/poizon/client.ts: PoizonApiClient
 * - types/poizon.ts: PoizonBrand, PoizonApiResult
 *
 * @see docs/poizon-api-brand-search.md - API 명세서
 */

'use server';

import { getPoizonApiClient } from '@/lib/poizon/client';
import type { PoizonBrand, PoizonApiResult } from '@/types/poizon';
import { formatPoizonApiError } from '@/types/poizon';

/**
 * Poizon API 응답의 브랜드 정보 타입
 * docs/poizon-api-brand-search.md의 응답 구조 기반
 */
interface PoizonApiBrandResponse {
  id: number;
  name: string;
  logoUrl?: string;
  isShow?: number;
  isShowStory?: number;
  isShowLogo?: number;
  articleNumberTip?: string;
  articleNumberLen?: number;
  sort?: number;
  storyDetail?: string;
  allowMultiBidding?: number;
  [key: string]: unknown;
}

/**
 * API 응답을 PoizonBrand 타입으로 변환
 *
 * @param apiResponse - API 응답 객체
 * @returns PoizonBrand 객체
 */
function transformApiResponseToBrand(
  apiResponse: PoizonApiBrandResponse
): PoizonBrand {
  return {
    id: apiResponse.id,
    name: apiResponse.name,
    logoUrl: apiResponse.logoUrl,
    isShow: apiResponse.isShow,
    isShowStory: apiResponse.isShowStory,
    isShowLogo: apiResponse.isShowLogo,
    articleNumberTip: apiResponse.articleNumberTip,
    articleNumberLen: apiResponse.articleNumberLen,
    sort: apiResponse.sort,
    storyDetail: apiResponse.storyDetail,
    allowMultiBidding: apiResponse.allowMultiBidding,
  };
}

/**
 * Poizon 브랜드 정보 조회 Server Action
 *
 * 브랜드 ID 배열을 사용하여 브랜드 정보를 조회합니다.
 * 최대 50개의 브랜드 ID를 한 번에 조회할 수 있습니다.
 *
 * @param brandIds - 브랜드 ID 배열 (최대 50개)
 * @param language - 언어 (선택, 기본값: 'en')
 * @returns 브랜드 정보 배열 또는 에러 정보
 *
 * @example
 * ```typescript
 * const result = await getBrandById([2, 3]);
 * if (result.success) {
 *   console.log(result.data[0].name); // "Puma"
 *   console.log(result.data[0].id); // 2
 * }
 * ```
 */
export async function getBrandById(
  brandIds: number[],
  language?: string
): Promise<PoizonApiResult<PoizonBrand[]>> {
  // 입력 검증
  if (!brandIds || !Array.isArray(brandIds) || brandIds.length === 0) {
    return {
      success: false,
      error: {
        code: 400,
        message: 'brandIds가 유효하지 않습니다.',
        userMessage: '브랜드 ID를 입력해주세요.',
      },
    };
  }

  // 최대 50개 제한 확인
  if (brandIds.length > 50) {
    return {
      success: false,
      error: {
        code: 400,
        message: 'brandIds는 최대 50개까지 조회할 수 있습니다.',
        userMessage: '브랜드 ID는 최대 50개까지 조회할 수 있습니다.',
      },
    };
  }

  try {
    const client = getPoizonApiClient();

    // API 호출: Query by Brand ID and Language
    // 엔드포인트: /dop/api/v1/pop/api/v1/intl-commodity/intl/brand/query/by-id
    const response = await client.post<PoizonApiBrandResponse[]>(
      '/dop/api/v1/pop/api/v1/intl-commodity/intl/brand/query/by-id',
      {
        brandIds,
        ...(language && { language }),
      }
    );

    // 응답 배열 확인
    const responseArray = Array.isArray(response) ? response : [response];

    // 각 브랜드 정보 변환
    const brands = responseArray.map(transformApiResponseToBrand);

    return {
      success: true,
      data: brands,
    };
  } catch (error) {
    return {
      success: false,
      error: formatPoizonApiError(error),
    };
  }
}

