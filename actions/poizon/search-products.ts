/**
 * @file actions/poizon/search-products.ts
 * @description Poizon 상품 검색 Server Action
 *
 * Poizon Open Platform API를 사용하여 상품을 검색합니다.
 * 품번(articleNumber) 또는 브랜드명으로 검색할 수 있습니다.
 *
 * 주요 기능:
 * 1. 품번으로 직접 검색 (Query SKU Information by Brand Official Item Number)
 * 2. 브랜드명으로 검색 (브랜드 ID → SPU → SKU 3단계 프로세스)
 *
 * 핵심 구현 로직:
 * - PoizonApiClient를 사용하여 API 호출
 * - API 응답을 PoizonProduct 타입으로 변환
 * - 에러 발생 시 사용자 친화적 메시지 반환
 *
 * @dependencies
 * - lib/poizon/client.ts: PoizonApiClient
 * - types/poizon.ts: PoizonProduct, PoizonSearchResult, PoizonApiResult
 */

'use server';

import { getPoizonApiClient } from '@/lib/poizon/client';
import type {
  PoizonProduct,
  PoizonSearchResult,
  PoizonApiResult,
  SearchType,
} from '@/types/poizon';
import { formatPoizonApiError } from '@/types/poizon';

/**
 * Poizon API 응답의 SKU 정보 타입 (실제 API 응답 구조에 맞게 조정 필요)
 */
interface PoizonApiSkuResponse {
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
  releaseDate?: string;
  [key: string]: unknown;
}

/**
 * API 응답을 PoizonProduct 타입으로 변환
 *
 * @param apiResponse - API 응답 객체
 * @returns PoizonProduct 객체
 */
function transformApiResponseToProduct(
  apiResponse: PoizonApiSkuResponse
): PoizonProduct {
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
    imageUrl: apiResponse.imageUrl,
    releaseDate: apiResponse.releaseDate,
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * 품번으로 상품 검색
 *
 * @param articleNumber - 브랜드 공식 품번 (예: "DM9652-100")
 * @returns 검색 결과
 */
async function searchBySku(
  articleNumber: string
): Promise<PoizonApiResult<PoizonSearchResult>> {
  try {
    const client = getPoizonApiClient();

    // API 호출: Query SKU Information by Brand Official Item Number
    // 실제 엔드포인트: /dop/api/v1/pop/api/v1/intl-commodity/intl/sku/sku-basic-info/by-article-number
    // 실제 응답 구조: { spuInfo: {...}, skuInfoList: [...] }[]
    interface PoizonApiResponseItem {
      spuInfo?: {
        articleNumber?: string;
        brandName?: string;
        categoryName?: string;
        title?: string;
        [key: string]: unknown;
      };
      skuInfoList?: Array<{
        globalSkuId?: number;
        skuId?: number;
        logoUrl?: string;
        minPrice?: Record<string, unknown>;
        [key: string]: unknown;
      }>;
      [key: string]: unknown;
    }
    
    const response = await client.post<PoizonApiResponseItem[]>(
      '/dop/api/v1/pop/api/v1/intl-commodity/intl/sku/sku-basic-info/by-article-number',
      {
        articleNumber,
        region: 'US', // 필수 파라미터: 판매자 배송 지역 (US, CN, HK, TW, MO, JP, KR, FR, IT, GB, ES, DE)
        // sellerStatusEnable, buyStatusEnable 등은 선택 사항
      }
    );

    // 응답 구조 파싱: 각 항목의 skuInfoList에서 SKU 추출
    const products: PoizonProduct[] = [];
    const responseArray = Array.isArray(response) ? response : [response];
    
    for (const item of responseArray) {
      const spuInfo = item.spuInfo || {};
      const skuInfoList = item.skuInfoList || [];
      
      for (const skuInfo of skuInfoList) {
        // SKU 정보와 SPU 정보를 결합하여 PoizonProduct 생성
        const product: PoizonProduct = {
          sku: spuInfo.articleNumber || articleNumber || '',
          globalSkuId: skuInfo.globalSkuId,
          productName: spuInfo.title || spuInfo.productName || '',
          productNameEn: spuInfo.productNameEn,
          brand: spuInfo.brandName,
          category: spuInfo.categoryName,
          lowestBidPrice: 0, // minPrice는 객체 형태일 수 있으므로 나중에 처리
          currency: 'CNY',
          salesVolume: 0,
          imageUrl: skuInfo.logoUrl,
          lastUpdated: new Date().toISOString(),
        };
        products.push(product);
      }
    }

    return {
      success: true,
      data: {
        products,
        totalCount: products.length,
        page: 1,
        pageSize: products.length,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: formatPoizonApiError(error),
    };
  }
}

/**
 * 브랜드명으로 상품 검색 (3단계 프로세스)
 *
 * 1. 브랜드명 → 브랜드 ID 조회
 * 2. 브랜드 ID → SPU 목록 조회
 * 3. SPU → SKU 목록 조회
 *
 * @param brandName - 브랜드명 (예: "Nike", "Jordan")
 * @param page - 페이지 번호 (기본값: 1)
 * @param pageSize - 페이지당 항목 수 (기본값: 20)
 * @returns 검색 결과
 */
async function searchByBrand(
  brandName: string,
  page: number = 1,
  pageSize: number = 20
): Promise<PoizonApiResult<PoizonSearchResult>> {
  try {
    const client = getPoizonApiClient();
    const allProducts: PoizonProduct[] = [];

    // 1단계: 브랜드명으로 브랜드 ID 조회
    // 실제 API 엔드포인트는 API 문서 확인 필요
    const brandResponse = await client.post<{ brandId?: number }>(
      '/intl-commodity',
      {
        brandName,
        // 실제 API 파라미터 확인 필요
      }
    );

    const brandId = (brandResponse as { brandId?: number }).brandId;
    if (!brandId) {
      return {
        success: false,
        error: {
          code: 404,
          message: '브랜드를 찾을 수 없습니다.',
          userMessage: '해당 브랜드를 찾을 수 없습니다. 브랜드명을 확인해주세요.',
        },
      };
    }

    // 2단계: 브랜드 ID로 SPU 목록 조회
    // 실제 API 엔드포인트는 API 문서 확인 필요
    const spuResponse = await client.post<
      { globalSpuId?: number; [key: string]: unknown }[]
    >('/intl-commodity', {
      brandId,
      // 실제 API 파라미터 확인 필요
    });

    const spuList = Array.isArray(spuResponse) ? spuResponse : [spuResponse];
    const globalSpuIds = spuList
      .map((spu) => spu.globalSpuId)
      .filter((id): id is number => typeof id === 'number');

    if (globalSpuIds.length === 0) {
      return {
        success: true,
        data: {
          products: [],
          totalCount: 0,
          page,
          pageSize,
        },
      };
    }

    // 3단계: 각 SPU로 SKU 목록 조회
    // 페이지네이션을 위해 필요한 SPU만 처리
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const targetSpuIds = globalSpuIds.slice(startIndex, endIndex);

    for (const globalSpuId of targetSpuIds) {
      try {
        const skuResponse = await client.post<
          PoizonApiSkuResponse | PoizonApiSkuResponse[]
        >('/intl-commodity', {
          globalSpuId,
          // 실제 API 파라미터 확인 필요
        });

        const skuProducts = Array.isArray(skuResponse)
          ? skuResponse.map(transformApiResponseToProduct)
          : [transformApiResponseToProduct(skuResponse)];

        allProducts.push(...skuProducts);
      } catch (error) {
        // 개별 SPU 조회 실패 시 로그만 남기고 계속 진행
        console.error(`SPU ${globalSpuId} 조회 실패:`, error);
      }
    }

    return {
      success: true,
      data: {
        products: allProducts,
        totalCount: globalSpuIds.length, // SPU 개수를 전체 개수로 사용
        page,
        pageSize,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: formatPoizonApiError(error),
    };
  }
}

/**
 * Poizon 상품 검색 Server Action
 *
 * @param query - 검색어 (품번 또는 브랜드명)
 * @param searchType - 검색 타입 ('sku' 또는 'brand')
 * @param page - 페이지 번호 (기본값: 1)
 * @param pageSize - 페이지당 항목 수 (기본값: 20)
 * @returns 검색 결과 또는 에러 정보
 */
export async function searchPoizonProducts(
  query: string,
  searchType: SearchType = 'sku',
  page: number = 1,
  pageSize: number = 20
): Promise<PoizonApiResult<PoizonSearchResult>> {
  // 입력 검증
  if (!query || query.trim().length === 0) {
    return {
      success: false,
      error: {
        code: 400,
        message: '검색어가 비어있습니다.',
        userMessage: '검색어를 입력해주세요.',
      },
    };
  }

  // 검색 타입에 따라 분기
  if (searchType === 'sku') {
    return searchBySku(query.trim());
  } else {
    return searchByBrand(query.trim(), page, pageSize);
  }
}

