/**
 * @file poizon.ts
 * @description Poizon Open Platform API 관련 타입 정의
 *
 * Poizon API 응답 데이터 구조를 정의합니다.
 * PRD.md의 5.1 Poizon Product Object와 poizon_schema.sql의 poizon_products 테이블을 참고합니다.
 */

/**
 * Poizon 상품 정보
 */
export interface PoizonProduct {
  /** 품번/SKU (예: "DM9652-100") */
  sku: string;
  /** Poizon 전역 SKU ID */
  globalSkuId?: number;
  /** 상품명 (한글/영문) */
  productName: string;
  /** 상품명 (영문) */
  productNameEn?: string;
  /** 브랜드명 */
  brand?: string;
  /** 카테고리 */
  category?: string;
  /** 최저 입찰가 (CNY) */
  lowestBidPrice: number;
  /** 통화 (기본값: "CNY") */
  currency: string;
  /** 판매량 */
  salesVolume: number;
  /** 입찰 수 */
  bidCount?: number;
  /** 상품 이미지 URL */
  imageUrl?: string;
  /** 출시일 */
  releaseDate?: string;
  /** 마지막 업데이트 시간 */
  lastUpdated?: string;
}

/**
 * Poizon 검색 결과
 */
export interface PoizonSearchResult {
  /** 검색된 상품 목록 */
  products: PoizonProduct[];
  /** 전체 결과 수 */
  totalCount?: number;
  /** 현재 페이지 */
  page?: number;
  /** 페이지당 항목 수 */
  pageSize?: number;
}

/**
 * Poizon Listing Recommendations 응답
 * PRD.md의 5.5 Listing Recommendations Response 참고
 */
export interface PoizonListingRecommendations {
  /** 전역 SKU ID */
  globalSkuId: number;
  /** 전역 최저가 */
  globalMinPrice: number;
  /** 지역 최저가 */
  localMinPrice: number;
  /** 다른 플랫폼 최저가 */
  otherPlatformMinPrice?: number;
  /** 미국 최저가 */
  usMinPrice?: number;
  /** 통화 */
  currency: string;
  /** 지역 */
  region: string;
}

/**
 * Poizon 입찰 정보
 * PRD.md의 5.4 Poizon Bidding Object 참고
 */
export interface PoizonBidding {
  /** 판매자 입찰 번호 */
  sellerBiddingNo: string;
  /** 전역 SKU ID */
  globalSkuId: number;
  /** SKU ID */
  skuId?: number;
  /** 입찰가 */
  price: number;
  /** 수량 */
  quantity: number;
  /** 통화 */
  currency: string;
  /** 국가 코드 */
  countryCode: string;
  /** 배송 국가 코드 */
  deliveryCountryCode: string;
  /** 입찰 타입 (20: Ship-to-verify, 30: Consignment, 40: Pre-sale) */
  biddingType: number;
  /** 거래 상태 (2: 진행 중, 3: 성공, 4: 취소 등) */
  tradeStatus?: number;
  /** 거래 상태 텍스트 */
  tradeStatusText?: string;
  /** 유효 시간 */
  effectiveTime?: string;
  /** 생성 시간 */
  createTime?: string;
}

/**
 * Poizon 브랜드 정보
 * docs/poizon-api-brand-search.md의 응답 구조 기반
 */
export interface PoizonBrand {
  /** 브랜드 ID */
  id: number;
  /** 브랜드명 */
  name: string;
  /** 브랜드 로고 URL */
  logoUrl?: string;
  /** 표시 여부 */
  isShow?: number;
  /** 스토리 표시 여부 */
  isShowStory?: number;
  /** 로고 표시 여부 */
  isShowLogo?: number;
  /** 품번 입력 안내 문구 */
  articleNumberTip?: string;
  /** 품번 길이 */
  articleNumberLen?: number;
  /** 정렬 순서 */
  sort?: number;
  /** 스토리 상세 정보 */
  storyDetail?: string;
  /** 다중 입찰 허용 여부 */
  allowMultiBidding?: number;
}

/**
 * Poizon SPU 정보
 * docs/poizon-api-brand-search.md의 응답 구조 기반
 */
export interface PoizonSpuInfo {
  /** 지역 SPU ID */
  regionSpuId?: number;
  /** 전역 SPU ID */
  globalSpuId?: number;
  /** DW SPU ID */
  dwSpuId?: number;
  /** 1단계 카테고리 ID */
  level1CategoryId?: number;
  /** 1단계 카테고리명 */
  level1CategoryName?: string;
  /** 2단계 카테고리 ID */
  level2CategoryId?: number;
  /** 2단계 카테고리명 */
  level2CategoryName?: string;
  /** 카테고리 ID */
  categoryId?: number;
  /** 카테고리명 */
  categoryName?: string;
  /** 브랜드 ID */
  brandId?: number;
  /** 브랜드명 */
  brandName?: string;
  /** Fit ID */
  fitId?: number;
  /** Fit 정보 */
  fit?: string;
  /** 상품명 */
  title?: string;
  /** 상품 이미지 URL */
  logoUrl?: string;
  /** 품번 */
  articleNumber?: string;
  /** 기타 번호 */
  otherNumbers?: string;
  /** 화물 번호 */
  cargoNumbers?: string;
  /** 상태 */
  status?: number;
  /** 구매 상태 */
  buyStatus?: number;
  /** 생성 시간 */
  createTime?: string;
  /** 수정 시간 */
  modifyTime?: string;
  /** 사용자 입찰 가능 여부 */
  userCanBidding?: boolean;
  /** 사용자 적용 소스 목록 */
  userApplySource?: unknown[];
  /** 파일링 정보 목록 */
  forFilingInfoDTOList?: unknown[];
}

/**
 * Poizon 사이즈 정보
 * docs/poizon-api-brand-search.md의 응답 구조 기반
 */
export interface PoizonSizeInfo {
  /** 사이즈 키 (US, EU, UK, CHN 등) */
  sizeKey: string;
  /** 사이즈 값 */
  value: string;
}

/**
 * Poizon 판매 속성 정보 (사이즈/컬러)
 * docs/poizon-api-brand-search.md의 응답 구조 기반
 */
export interface PoizonRegionSalePvInfo {
  /** 레벨 (1: 컬러, 2: 사이즈, 3: 기타) */
  level: number;
  /** 지역 SKU ID */
  regionSkuId?: number;
  /** 속성값 ID */
  propertyValueId?: number;
  /** 속성명 ("Color", "Size-lizza" 등) */
  name?: string;
  /** 언어 */
  language?: string;
  /** 정렬 순서 */
  sort?: number;
  /** 속성값 (컬러명 또는 사이즈값) */
  value?: string;
  /** 정의 ID */
  definitionId?: number;
  /** 사이즈 정보 (level 2일 때만) */
  sizeInfos?: PoizonSizeInfo[];
}

/**
 * Poizon SKU 정보
 * docs/poizon-api-brand-search.md의 응답 구조 기반
 */
export interface PoizonSkuInfo {
  /** 지역 SKU ID */
  regionSkuId?: number;
  /** DW SKU ID */
  dwSkuId?: number;
  /** 정렬 순서 */
  sort?: number;
  /** SKU 이미지 URL */
  logoUrl?: string;
  /** 바코드 */
  barCode?: string;
  /** 확장 코드 */
  extCode?: string;
  /** 판매 속성 정보 목록 (사이즈/컬러 정보 포함) */
  regionSalePvInfoList?: PoizonRegionSalePvInfo[];
  /** 최저가 정보 */
  minPrice?: Record<string, unknown>;
  /** 구매 상태 */
  buyStatus?: number;
  /** 사용자 입찰 여부 */
  userHasBid?: boolean;
  /** SKU ID */
  skuId?: number;
  /** 전역 SKU ID */
  globalSkuId?: number;
  /** 상태 */
  status?: number;
}

/**
 * Poizon 품번 조회 API 응답 (SKU/SPU 정보)
 * docs/poizon-api-brand-search.md의 응답 구조 기반
 */
export interface PoizonSkuByArticleNumberResponse {
  /** SPU 정보 */
  spuInfo?: PoizonSpuInfo;
  /** SPU ID */
  spuId?: number;
  /** 지역 */
  region?: string;
  /** 전역 SPU ID */
  globalSpuId?: number;
  /** SKU 정보 목록 */
  skuInfoList?: PoizonSkuInfo[];
}

/**
 * 검색 타입
 */
export type SearchType = 'sku' | 'brand';

/**
 * Poizon API 에러 코드와 사용자 친화적 메시지 매핑
 */
export const POIZON_ERROR_MESSAGES: Record<number, string> = {
  200: '요청이 성공적으로 처리되었습니다.',
  400: '잘못된 요청입니다. 입력값을 확인해주세요.',
  401: '인증에 실패했습니다. API 키를 확인해주세요.',
  403: '접근이 거부되었습니다. 권한을 확인해주세요.',
  404: '요청한 리소스를 찾을 수 없습니다.',
  429: '요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.',
  500: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
  503: '서비스를 일시적으로 사용할 수 없습니다. 잠시 후 다시 시도해주세요.',
};

/**
 * Poizon API 에러 정보
 */
export interface PoizonApiErrorInfo {
  /** 에러 코드 */
  code: number;
  /** 에러 메시지 (원본) */
  message: string;
  /** 사용자 친화적 에러 메시지 */
  userMessage: string;
  /** 원본 에러 객체 */
  originalError?: unknown;
}

/**
 * Poizon API 에러 결과 타입
 * Server Action에서 에러를 반환할 때 사용
 */
export interface PoizonApiErrorResult {
  success: false;
  error: PoizonApiErrorInfo;
}

/**
 * Poizon API 성공 결과 타입
 */
export interface PoizonApiSuccessResult<T> {
  success: true;
  data: T;
}

/**
 * Poizon API 결과 타입 (성공 또는 실패)
 */
export type PoizonApiResult<T> = PoizonApiSuccessResult<T> | PoizonApiErrorResult;

/**
 * 사용자 친화적 에러 메시지 가져오기
 * 
 * @param code - 에러 코드
 * @param defaultMessage - 기본 메시지 (코드에 해당하는 메시지가 없을 때)
 * @returns 사용자 친화적 에러 메시지
 */
export function getUserFriendlyErrorMessage(
  code: number,
  defaultMessage?: string
): string {
  return POIZON_ERROR_MESSAGES[code] || defaultMessage || '알 수 없는 오류가 발생했습니다.';
}

/**
 * Poizon API 에러를 사용자 친화적 형식으로 변환
 * 
 * @param error - 에러 객체 (PoizonApiError 또는 일반 Error)
 * @returns PoizonApiErrorInfo
 */
export function formatPoizonApiError(error: unknown): PoizonApiErrorInfo {
  // PoizonApiError인 경우
  if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
    const apiError = error as { code: number; message: string };
    return {
      code: apiError.code,
      message: apiError.message,
      userMessage: getUserFriendlyErrorMessage(apiError.code, apiError.message),
      originalError: error,
    };
  }

  // 일반 Error인 경우
  if (error instanceof Error) {
    return {
      code: 500,
      message: error.message,
      userMessage: getUserFriendlyErrorMessage(500, error.message),
      originalError: error,
    };
  }

  // 알 수 없는 에러
  return {
    code: 500,
    message: String(error),
    userMessage: getUserFriendlyErrorMessage(500),
    originalError: error,
  };
}

