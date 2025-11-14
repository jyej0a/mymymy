/**
 * @file lib/poizon/validate-transform.ts
 * @description Poizon API 응답 → PoizonProduct 변환 로직 검증 유틸리티
 *
 * API 응답을 PoizonProduct 타입으로 변환하는 로직을 검증합니다.
 * 변환 전후 데이터를 비교하고, 누락된 필드를 감지하며, 에러 케이스를 처리합니다.
 *
 * 주요 기능:
 * 1. API 응답 → PoizonProduct 변환 로직 테스트
 * 2. 변환 전후 데이터 비교
 * 3. 누락된 필드 감지
 * 4. 에러 케이스 처리 검증
 *
 * @dependencies
 * - types/poizon.ts: PoizonProduct, PoizonListingRecommendations
 * - lib/poizon/validate-response.ts: validateSkuResponse, validateListingRecommendationsResponse
 */

import type { PoizonProduct, PoizonListingRecommendations } from '@/types/poizon';
import {
  validateSkuResponse,
  validateProductDetailResponse,
  validateListingRecommendationsResponse,
  type ValidationResult,
} from './validate-response';

/**
 * 변환 검증 결과 타입
 */
export interface TransformValidationResult {
  /** 변환 성공 여부 */
  isValid: boolean;
  /** 원본 API 응답 검증 결과 */
  sourceValidation: ValidationResult;
  /** 변환된 데이터 검증 결과 */
  transformedValidation: ValidationResult;
  /** 변환 과정에서 손실된 필드 */
  lostFields: string[];
  /** 변환 과정에서 추가된 필드 */
  addedFields: string[];
  /** 필드 매핑 정보 */
  fieldMappings: Array<{
    sourceField: string;
    targetField: string;
    value: unknown;
  }>;
  /** 변환 메시지 */
  messages: string[];
}

/**
 * 기본 변환 검증 결과 생성
 */
function createTransformValidationResult(): TransformValidationResult {
  return {
    isValid: true,
    sourceValidation: {
      isValid: true,
      validatedFields: [],
      missingFields: [],
      typeMismatches: [],
      unknownFields: [],
      messages: [],
    },
    transformedValidation: {
      isValid: true,
      validatedFields: [],
      missingFields: [],
      typeMismatches: [],
      unknownFields: [],
      messages: [],
    },
    lostFields: [],
    addedFields: [],
    fieldMappings: [],
    messages: [],
  };
}

/**
 * Poizon API SKU 응답 → PoizonProduct 변환 검증
 *
 * @param apiResponse - 원본 API 응답 데이터
 * @param transformedProduct - 변환된 PoizonProduct 데이터
 * @returns 변환 검증 결과
 */
export function validateSkuToProductTransform(
  apiResponse: unknown,
  transformedProduct: PoizonProduct
): TransformValidationResult {
  const result = createTransformValidationResult();

  // 원본 응답 검증
  result.sourceValidation = validateSkuResponse(apiResponse, {
    requiredFields: ['articleNumber'],
    strict: false,
  });

  // 변환된 데이터 검증
  const requiredProductFields = ['sku', 'productName', 'lowestBidPrice', 'currency', 'salesVolume'];
  const missingInProduct: string[] = [];

  for (const field of requiredProductFields) {
    if (!(field in transformedProduct) || transformedProduct[field as keyof PoizonProduct] === undefined) {
      missingInProduct.push(field);
    }
  }

  if (missingInProduct.length > 0) {
    result.transformedValidation.isValid = false;
    result.transformedValidation.missingFields = missingInProduct;
    result.isValid = false;
    result.messages.push(
      `변환된 데이터에 필수 필드가 누락되었습니다: ${missingInProduct.join(', ')}`
    );
  } else {
    result.transformedValidation.validatedFields = requiredProductFields;
    result.transformedValidation.isValid = true;
  }

  // 필드 매핑 확인
  if (typeof apiResponse === 'object' && apiResponse !== null) {
    const source = apiResponse as Record<string, unknown>;
    const target = transformedProduct;

    // 주요 필드 매핑 확인
    const fieldMappings: Array<{ source: string; target: string }> = [
      { source: 'articleNumber', target: 'sku' },
      { source: 'globalSkuId', target: 'globalSkuId' },
      { source: 'productName', target: 'productName' },
      { source: 'productNameEn', target: 'productNameEn' },
      { source: 'brandName', target: 'brand' },
      { source: 'category', target: 'category' },
      { source: 'minPrice', target: 'lowestBidPrice' },
      { source: 'currency', target: 'currency' },
      { source: 'salesVolume', target: 'salesVolume' },
      { source: 'bidCount', target: 'bidCount' },
      { source: 'imageUrl', target: 'imageUrl' },
      { source: 'releaseDate', target: 'releaseDate' },
    ];

    for (const mapping of fieldMappings) {
      const sourceValue = source[mapping.source];
      const targetValue = target[mapping.target as keyof PoizonProduct];

      if (sourceValue !== undefined && sourceValue !== null) {
        result.fieldMappings.push({
          sourceField: mapping.source,
          targetField: mapping.target,
          value: sourceValue,
        });

        // 값이 제대로 변환되었는지 확인
        if (targetValue === undefined || targetValue === null) {
          result.lostFields.push(mapping.source);
          result.isValid = false;
          result.messages.push(
            `필드 '${mapping.source}'가 변환 과정에서 손실되었습니다.`
          );
        }
      }
    }

    // 변환된 데이터에 추가된 필드 확인 (lastUpdated 등)
    const targetFields = Object.keys(target);
    const mappedTargetFields = fieldMappings.map((m) => m.target);
    for (const field of targetFields) {
      if (!mappedTargetFields.includes(field) && field !== 'lastUpdated') {
        result.addedFields.push(field);
      }
    }
  }

  // 변환 성공 메시지
  if (result.isValid) {
    result.messages.push(
      `변환 성공: ${result.fieldMappings.length}개 필드가 매핑되었습니다.`
    );
  }

  return result;
}

/**
 * Poizon API Listing Recommendations 응답 → PoizonListingRecommendations 변환 검증
 *
 * @param apiResponse - 원본 API 응답 데이터
 * @param transformedRecommendations - 변환된 PoizonListingRecommendations 데이터
 * @returns 변환 검증 결과
 */
export function validateRecommendationsTransform(
  apiResponse: unknown,
  transformedRecommendations: PoizonListingRecommendations
): TransformValidationResult {
  const result = createTransformValidationResult();

  // 원본 응답 검증
  result.sourceValidation = validateListingRecommendationsResponse(apiResponse, {
    requiredFields: ['globalSkuId', 'globalMinPrice', 'localMinPrice'],
    strict: false,
  });

  // 변환된 데이터 검증
  const requiredFields = ['globalSkuId', 'globalMinPrice', 'localMinPrice', 'currency', 'region'];
  const missingInTransformed: string[] = [];

  for (const field of requiredFields) {
    if (
      !(field in transformedRecommendations) ||
      transformedRecommendations[field as keyof PoizonListingRecommendations] === undefined
    ) {
      missingInTransformed.push(field);
    }
  }

  if (missingInTransformed.length > 0) {
    result.transformedValidation.isValid = false;
    result.transformedValidation.missingFields = missingInTransformed;
    result.isValid = false;
    result.messages.push(
      `변환된 데이터에 필수 필드가 누락되었습니다: ${missingInTransformed.join(', ')}`
    );
  } else {
    result.transformedValidation.validatedFields = requiredFields;
    result.transformedValidation.isValid = true;
  }

  // 필드 매핑 확인
  if (typeof apiResponse === 'object' && apiResponse !== null) {
    const source = apiResponse as Record<string, unknown>;
    const target = transformedRecommendations;

    const fieldMappings: Array<{ source: string; target: string }> = [
      { source: 'globalSkuId', target: 'globalSkuId' },
      { source: 'globalMinPrice', target: 'globalMinPrice' },
      { source: 'localMinPrice', target: 'localMinPrice' },
      { source: 'otherPlatformMinPrice', target: 'otherPlatformMinPrice' },
      { source: 'usMinPrice', target: 'usMinPrice' },
      { source: 'currency', target: 'currency' },
      { source: 'region', target: 'region' },
    ];

    for (const mapping of fieldMappings) {
      const sourceValue = source[mapping.source];
      const targetValue = target[mapping.target as keyof PoizonListingRecommendations];

      if (sourceValue !== undefined && sourceValue !== null) {
        result.fieldMappings.push({
          sourceField: mapping.source,
          targetField: mapping.target,
          value: sourceValue,
        });

        if (targetValue === undefined || targetValue === null) {
          result.lostFields.push(mapping.source);
          result.isValid = false;
          result.messages.push(
            `필드 '${mapping.source}'가 변환 과정에서 손실되었습니다.`
          );
        }
      }
    }
  }

  if (result.isValid) {
    result.messages.push(
      `변환 성공: ${result.fieldMappings.length}개 필드가 매핑되었습니다.`
    );
  }

  return result;
}

/**
 * 변환 검증 결과를 텍스트로 포맷팅
 *
 * @param result - 변환 검증 결과
 * @returns 포맷된 텍스트
 */
export function formatTransformValidationResult(
  result: TransformValidationResult
): string {
  const lines: string[] = [];

  lines.push(
    `변환 검증 결과: ${result.isValid ? '✅ 성공' : '❌ 실패'}`
  );
  lines.push('');

  // 원본 응답 검증 결과
  lines.push('📥 원본 API 응답 검증:');
  lines.push(
    `  ${result.sourceValidation.isValid ? '✅' : '❌'} ${
      result.sourceValidation.isValid ? '유효함' : '유효하지 않음'
    }`
  );
  if (result.sourceValidation.missingFields.length > 0) {
    lines.push(
      `  누락된 필드: ${result.sourceValidation.missingFields.join(', ')}`
    );
  }
  lines.push('');

  // 변환된 데이터 검증 결과
  lines.push('📤 변환된 데이터 검증:');
  lines.push(
    `  ${result.transformedValidation.isValid ? '✅' : '❌'} ${
      result.transformedValidation.isValid ? '유효함' : '유효하지 않음'
    }`
  );
  if (result.transformedValidation.missingFields.length > 0) {
    lines.push(
      `  누락된 필드: ${result.transformedValidation.missingFields.join(', ')}`
    );
  }
  lines.push('');

  // 필드 매핑 정보
  if (result.fieldMappings.length > 0) {
    lines.push(`🔗 필드 매핑 (${result.fieldMappings.length}개):`);
    result.fieldMappings.forEach((mapping) => {
      lines.push(
        `  ${mapping.sourceField} → ${mapping.targetField}: ${JSON.stringify(mapping.value)}`
      );
    });
    lines.push('');
  }

  // 손실된 필드
  if (result.lostFields.length > 0) {
    lines.push(`⚠️ 손실된 필드 (${result.lostFields.length}개):`);
    result.lostFields.forEach((field) => {
      lines.push(`  - ${field}`);
    });
    lines.push('');
  }

  // 추가된 필드
  if (result.addedFields.length > 0) {
    lines.push(`ℹ️ 추가된 필드 (${result.addedFields.length}개):`);
    result.addedFields.forEach((field) => {
      lines.push(`  - ${field}`);
    });
    lines.push('');
  }

  // 메시지
  if (result.messages.length > 0) {
    lines.push('💬 메시지:');
    result.messages.forEach((message) => {
      lines.push(`  - ${message}`);
    });
  }

  return lines.join('\n');
}

/**
 * 에러 케이스 처리 검증
 *
 * @param error - 에러 객체
 * @returns 에러 처리 검증 결과
 */
export function validateErrorHandling(error: unknown): {
  isValid: boolean;
  hasErrorCode: boolean;
  hasErrorMessage: boolean;
  hasUserMessage: boolean;
  errorType: string;
  messages: string[];
} {
  const result = {
    isValid: false,
    hasErrorCode: false,
    hasErrorMessage: false,
    hasUserMessage: false,
    errorType: typeof error,
    messages: [] as string[],
  };

  if (error && typeof error === 'object') {
    const err = error as Record<string, unknown>;

    // 에러 코드 확인
    if ('code' in err && typeof err.code === 'number') {
      result.hasErrorCode = true;
    } else {
      result.messages.push('에러 코드가 없거나 숫자가 아닙니다.');
    }

    // 에러 메시지 확인
    if ('message' in err && typeof err.message === 'string') {
      result.hasErrorMessage = true;
    } else {
      result.messages.push('에러 메시지가 없거나 문자열이 아닙니다.');
    }

    // 사용자 친화적 메시지 확인
    if ('userMessage' in err && typeof err.userMessage === 'string') {
      result.hasUserMessage = true;
    } else {
      result.messages.push('사용자 친화적 메시지가 없습니다.');
    }
  } else {
    result.messages.push('에러 객체가 유효하지 않습니다.');
  }

  result.isValid =
    result.hasErrorCode && result.hasErrorMessage && result.hasUserMessage;

  if (result.isValid) {
    result.messages.push('에러 처리가 올바르게 구현되었습니다.');
  }

  return result;
}

