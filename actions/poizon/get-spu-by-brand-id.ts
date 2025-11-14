/**
 * @file actions/poizon/get-spu-by-brand-id.ts
 * @description Poizon SPU 정보 조회 Server Action (브랜드 ID로)
 *
 * Poizon Open Platform API를 사용하여 브랜드 ID로 SPU 정보를 조회합니다.
 *
 * 주요 기능:
 * - 브랜드 ID 배열로 SPU 정보 조회 (최대 20개 브랜드)
 * - 페이지네이션 지원 (pageNum, pageSize)
 * - SPU 기본 정보 제공 (품번, 상품명, 브랜드명, 카테고리 등)
 *
 * 핵심 구현 로직:
 * - PoizonApiClient를 사용하여 /dop/api/v1/pop/api/v1/intl-commodity/intl/spu/spu-basic-info/by-brandId 엔드포인트 호출
 * - API 응답을 PoizonSpuInfo 타입으로 변환
 * - 페이지네이션 정보 포함
 * - 에러 발생 시 사용자 친화적 메시지 반환
 *
 * @dependencies
 * - lib/poizon/client.ts: PoizonApiClient
 * - types/poizon.ts: PoizonSpuInfo, PoizonApiResult
 *
 * @see docs/poizon-api-brand-search.md - API 명세서
 */

'use server';

import { getPoizonApiClient } from '@/lib/poizon/client';
import type { PoizonSpuInfo, PoizonApiResult } from '@/types/poizon';
import { formatPoizonApiError } from '@/types/poizon';

/**
 * Poizon API 응답의 SPU 정보 타입
 * docs/poizon-api-brand-search.md의 응답 구조 기반
 */
interface PoizonApiSpuResponse {
  regionSpuId?: number;
  globalSpuId?: number;
  dwSpuId?: number;
  level1CategoryId?: number;
  level1CategoryName?: string;
  level2CategoryId?: number;
  level2CategoryName?: string;
  categoryId?: number;
  categoryName?: string;
  brandId?: number;
  brandName?: string;
  fitId?: number;
  fit?: string;
  title?: string;
  logoUrl?: string;
  articleNumber?: string;
  otherNumbers?: string;
  cargoNumbers?: string;
  status?: number;
  buyStatus?: number;
  createTime?: string;
  modifyTime?: string;
  userCanBidding?: boolean;
  userApplySource?: unknown[];
  forFilingInfoDTOList?: unknown[];
  [key: string]: unknown;
}

/**
 * Poizon API 응답의 페이지네이션 정보 포함 SPU 목록
 */
interface PoizonApiSpuListResponse {
  pageNum: number;
  pageSize: number;
  total: number;
  pages: number;
  contents: PoizonApiSpuResponse[];
}

/**
 * API 응답을 PoizonSpuInfo 타입으로 변환
 *
 * @param apiResponse - API 응답 객체
 * @returns PoizonSpuInfo 객체
 */
function transformApiResponseToSpu(
  apiResponse: PoizonApiSpuResponse
): PoizonSpuInfo {
  return {
    regionSpuId: apiResponse.regionSpuId,
    globalSpuId: apiResponse.globalSpuId,
    dwSpuId: apiResponse.dwSpuId,
    level1CategoryId: apiResponse.level1CategoryId,
    level1CategoryName: apiResponse.level1CategoryName,
    level2CategoryId: apiResponse.level2CategoryId,
    level2CategoryName: apiResponse.level2CategoryName,
    categoryId: apiResponse.categoryId,
    categoryName: apiResponse.categoryName,
    brandId: apiResponse.brandId,
    brandName: apiResponse.brandName,
    fitId: apiResponse.fitId,
    fit: apiResponse.fit,
    title: apiResponse.title,
    logoUrl: apiResponse.logoUrl,
    articleNumber: apiResponse.articleNumber,
    otherNumbers: apiResponse.otherNumbers,
    cargoNumbers: apiResponse.cargoNumbers,
    status: apiResponse.status,
    buyStatus: apiResponse.buyStatus,
    createTime: apiResponse.createTime,
    modifyTime: apiResponse.modifyTime,
    userCanBidding: apiResponse.userCanBidding,
    userApplySource: apiResponse.userApplySource,
    forFilingInfoDTOList: apiResponse.forFilingInfoDTOList,
  };
}

/**
 * Poizon SPU 정보 조회 Server Action (브랜드 ID로)
 *
 * 브랜드 ID 배열과 페이지 번호를 사용하여 SPU 정보를 조회합니다.
 * 최대 20개의 브랜드 ID를 한 번에 조회할 수 있습니다.
 *
 * @param brandIdList - 브랜드 ID 배열 (최대 20개)
 * @param pageNum - 페이지 번호 (필수, 1부터 시작)
 * @param options - 선택 파라미터
 * @param options.region - 판매자 배송 지역 (US, CN, HK, TW, MO, JP, KR, FR, IT, GB, ES, DE)
 * @param options.language - 언어 (zh, zh-TW, en, ja, ko, fr)
 * @param options.pageSize - 페이지당 항목 수 (기본값: 20, 최대: 100)
 * @param options.sellerId - 판매자 ID
 * @returns SPU 정보 목록 및 페이지네이션 정보 또는 에러 정보
 *
 * @example
 * ```typescript
 * const result = await getSpuByBrandId([2], 1, { region: 'US', pageSize: 10 });
 * if (result.success) {
 *   console.log(result.data.spus[0].title); // "Puma Suede Platform..."
 *   console.log(result.data.total); // 전체 SPU 개수
 *   console.log(result.data.pages); // 전체 페이지 수
 * }
 * ```
 */
export async function getSpuByBrandId(
  brandIdList: number[],
  pageNum: number,
  options?: {
    region?: string;
    language?: string;
    pageSize?: number;
    sellerId?: number;
  }
): Promise<PoizonApiResult<{ spus: PoizonSpuInfo[]; pageNum: number; pageSize: number; total: number; pages: number }>> {
  // 입력 검증
  if (!brandIdList || !Array.isArray(brandIdList) || brandIdList.length === 0) {
    return {
      success: false,
      error: {
        code: 400,
        message: 'brandIdList가 유효하지 않습니다.',
        userMessage: '브랜드 ID를 입력해주세요.',
      },
    };
  }

  // 최대 20개 제한 확인
  if (brandIdList.length > 20) {
    return {
      success: false,
      error: {
        code: 400,
        message: 'brandIdList는 최대 20개까지 조회할 수 있습니다.',
        userMessage: '브랜드 ID는 최대 20개까지 조회할 수 있습니다.',
      },
    };
  }

  // pageNum 검증
  if (!pageNum || pageNum < 1) {
    return {
      success: false,
      error: {
        code: 400,
        message: 'pageNum은 1 이상이어야 합니다.',
        userMessage: '페이지 번호는 1 이상이어야 합니다.',
      },
    };
  }

  // pageSize 검증
  const pageSize = options?.pageSize || 20;
  if (pageSize < 1 || pageSize > 100) {
    return {
      success: false,
      error: {
        code: 400,
        message: 'pageSize는 1 이상 100 이하여야 합니다.',
        userMessage: '페이지당 항목 수는 1 이상 100 이하여야 합니다.',
      },
    };
  }

  try {
    const client = getPoizonApiClient();

    // API 호출: Query Spu Information by Brand ID - Batch
    // 엔드포인트: /dop/api/v1/pop/api/v1/intl-commodity/intl/spu/spu-basic-info/by-brandId
    const requestBody: Record<string, unknown> = {
      brandIdList,
      pageNum,
      pageSize,
    };

    if (options?.region) {
      requestBody.region = options.region;
    }
    if (options?.language) {
      requestBody.language = options.language;
    }
    if (options?.sellerId) {
      requestBody.sellerId = options.sellerId;
    }

    const response = await client.post<PoizonApiSpuListResponse>(
      '/dop/api/v1/pop/api/v1/intl-commodity/intl/spu/spu-basic-info/by-brandId',
      requestBody
    );

    // 응답 구조 확인
    const responseData = response || { contents: [], pageNum: 1, pageSize: 0, total: 0, pages: 0 };
    const contents = responseData.contents || [];

    // 각 SPU 정보 변환
    const spus = contents.map(transformApiResponseToSpu);

    return {
      success: true,
      data: {
        spus,
        pageNum: responseData.pageNum || pageNum,
        pageSize: responseData.pageSize || pageSize,
        total: responseData.total || 0,
        pages: responseData.pages || 0,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: formatPoizonApiError(error),
    };
  }
}

