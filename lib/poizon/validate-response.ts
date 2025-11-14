/**
 * @file lib/poizon/validate-response.ts
 * @description Poizon API 응답 데이터 타입 검증 유틸리티
 *
 * Poizon Open Platform API의 응답 데이터를 검증하는 유틸리티입니다.
 * 필수 필드 존재 여부, 타입 변환, 검증 결과 리포트를 제공합니다.
 *
 * 주요 기능:
 * 1. API 응답 데이터 타입 검증
 * 2. 필수 필드 존재 여부 확인
 * 3. 타입 변환 검증
 * 4. 검증 결과 리포트 생성
 *
 * @dependencies
 * - types/poizon.ts: PoizonProduct, PoizonListingRecommendations
 */

/**
 * 검증 결과 타입
 */
export interface ValidationResult {
  /** 검증 성공 여부 */
  isValid: boolean;
  /** 검증된 필드 목록 */
  validatedFields: string[];
  /** 누락된 필수 필드 목록 */
  missingFields: string[];
  /** 타입 불일치 필드 목록 */
  typeMismatches: Array<{
    field: string;
    expected: string;
    actual: string;
  }>;
  /** 알 수 없는 필드 목록 */
  unknownFields: string[];
  /** 검증 메시지 */
  messages: string[];
}

/**
 * 검증 옵션
 */
export interface ValidationOptions {
  /** 필수 필드 목록 */
  requiredFields?: string[];
  /** 선택 필드 목록 */
  optionalFields?: string[];
  /** 엄격한 타입 검증 여부 (기본값: false) */
  strict?: boolean;
}

/**
 * 기본 검증 결과 생성
 */
function createValidationResult(): ValidationResult {
  return {
    isValid: true,
    validatedFields: [],
    missingFields: [],
    typeMismatches: [],
    unknownFields: [],
    messages: [],
  };
}

/**
 * 필드가 존재하는지 확인
 */
function hasField(obj: unknown, field: string): boolean {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    field in obj &&
    obj[field as keyof typeof obj] !== undefined &&
    obj[field as keyof typeof obj] !== null
  );
}

/**
 * 필드의 타입 확인
 */
function getFieldType(value: unknown): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

/**
 * Poizon API SKU 응답 검증
 *
 * @param data - 검증할 데이터
 * @param options - 검증 옵션
 * @returns 검증 결과
 */
export function validateSkuResponse(
  data: unknown,
  options: ValidationOptions = {}
): ValidationResult {
  const result = createValidationResult();
  const { requiredFields = [], optionalFields = [], strict = false } = options;

  // 기본 필수 필드 (PoizonProduct로 변환 시 필요)
  const defaultRequiredFields = ['articleNumber', 'productName'];
  const allRequiredFields = [
    ...new Set([...defaultRequiredFields, ...requiredFields]),
  ];

  // 기본 선택 필드
  const defaultOptionalFields = [
    'globalSkuId',
    'skuId',
    'productNameEn',
    'brandName',
    'category',
    'minPrice',
    'currency',
    'salesVolume',
    'bidCount',
    'imageUrl',
    'releaseDate',
  ];
  const allOptionalFields = [
    ...new Set([...defaultOptionalFields, ...optionalFields]),
  ];

  // 객체인지 확인
  if (typeof data !== 'object' || data === null) {
    result.isValid = false;
    result.messages.push('응답 데이터가 객체가 아닙니다.');
    return result;
  }

  const obj = data as Record<string, unknown>;

  // 필수 필드 확인
  for (const field of allRequiredFields) {
    if (hasField(obj, field)) {
      result.validatedFields.push(field);
    } else {
      result.missingFields.push(field);
      result.isValid = false;
      result.messages.push(`필수 필드 '${field}'가 누락되었습니다.`);
    }
  }

  // 선택 필드 확인
  for (const field of allOptionalFields) {
    if (hasField(obj, field)) {
      result.validatedFields.push(field);
    }
  }

  // 타입 검증 (엄격 모드)
  if (strict) {
    const typeChecks: Record<string, string> = {
      articleNumber: 'string',
      globalSkuId: 'number',
      skuId: 'number',
      productName: 'string',
      productNameEn: 'string',
      brandName: 'string',
      category: 'string',
      minPrice: 'number',
      currency: 'string',
      salesVolume: 'number',
      bidCount: 'number',
      imageUrl: 'string',
      releaseDate: 'string',
    };

    for (const [field, expectedType] of Object.entries(typeChecks)) {
      if (hasField(obj, field)) {
        const actualType = getFieldType(obj[field]);
        if (actualType !== expectedType) {
          result.typeMismatches.push({
            field,
            expected: expectedType,
            actual: actualType,
          });
          result.isValid = false;
          result.messages.push(
            `필드 '${field}'의 타입이 일치하지 않습니다. 예상: ${expectedType}, 실제: ${actualType}`
          );
        }
      }
    }
  }

  // 알 수 없는 필드 확인
  const allKnownFields = [
    ...allRequiredFields,
    ...allOptionalFields,
    'imageUrls', // 배열 형태의 이미지 URL
    'description',
    'specifications',
  ];
  for (const field of Object.keys(obj)) {
    if (!allKnownFields.includes(field)) {
      result.unknownFields.push(field);
    }
  }

  if (result.isValid && result.validatedFields.length > 0) {
    result.messages.push(
      `검증 성공: ${result.validatedFields.length}개 필드 확인됨`
    );
  }

  return result;
}

/**
 * Poizon API Listing Recommendations 응답 검증
 *
 * @param data - 검증할 데이터
 * @param options - 검증 옵션
 * @returns 검증 결과
 */
export function validateListingRecommendationsResponse(
  data: unknown,
  options: ValidationOptions = {}
): ValidationResult {
  const result = createValidationResult();
  const { requiredFields = [], optionalFields = [], strict = false } = options;

  // 기본 필수 필드
  const defaultRequiredFields = ['globalSkuId', 'globalMinPrice', 'localMinPrice'];
  const allRequiredFields = [
    ...new Set([...defaultRequiredFields, ...requiredFields]),
  ];

  // 기본 선택 필드
  const defaultOptionalFields = [
    'otherPlatformMinPrice',
    'usMinPrice',
    'currency',
    'region',
  ];
  const allOptionalFields = [
    ...new Set([...defaultOptionalFields, ...optionalFields]),
  ];

  // 객체인지 확인
  if (typeof data !== 'object' || data === null) {
    result.isValid = false;
    result.messages.push('응답 데이터가 객체가 아닙니다.');
    return result;
  }

  const obj = data as Record<string, unknown>;

  // 필수 필드 확인
  for (const field of allRequiredFields) {
    if (hasField(obj, field)) {
      result.validatedFields.push(field);
    } else {
      result.missingFields.push(field);
      result.isValid = false;
      result.messages.push(`필수 필드 '${field}'가 누락되었습니다.`);
    }
  }

  // 선택 필드 확인
  for (const field of allOptionalFields) {
    if (hasField(obj, field)) {
      result.validatedFields.push(field);
    }
  }

  // 타입 검증 (엄격 모드)
  if (strict) {
    const typeChecks: Record<string, string> = {
      globalSkuId: 'number',
      globalMinPrice: 'number',
      localMinPrice: 'number',
      otherPlatformMinPrice: 'number',
      usMinPrice: 'number',
      currency: 'string',
      region: 'string',
    };

    for (const [field, expectedType] of Object.entries(typeChecks)) {
      if (hasField(obj, field)) {
        const actualType = getFieldType(obj[field]);
        if (actualType !== expectedType) {
          result.typeMismatches.push({
            field,
            expected: expectedType,
            actual: actualType,
          });
          result.isValid = false;
          result.messages.push(
            `필드 '${field}'의 타입이 일치하지 않습니다. 예상: ${expectedType}, 실제: ${actualType}`
          );
        }
      }
    }
  }

  // 알 수 없는 필드 확인
  const allKnownFields = [...allRequiredFields, ...allOptionalFields];
  for (const field of Object.keys(obj)) {
    if (!allKnownFields.includes(field)) {
      result.unknownFields.push(field);
    }
  }

  if (result.isValid && result.validatedFields.length > 0) {
    result.messages.push(
      `검증 성공: ${result.validatedFields.length}개 필드 확인됨`
    );
  }

  return result;
}

/**
 * Poizon API Product Detail 응답 검증
 *
 * @param data - 검증할 데이터
 * @param options - 검증 옵션
 * @returns 검증 결과
 */
export function validateProductDetailResponse(
  data: unknown,
  options: ValidationOptions = {}
): ValidationResult {
  // Product Detail은 SKU 응답과 유사하므로 재사용
  return validateSkuResponse(data, options);
}

/**
 * 검증 결과를 텍스트로 포맷팅
 *
 * @param result - 검증 결과
 * @returns 포맷된 텍스트
 */
export function formatValidationResult(result: ValidationResult): string {
  const lines: string[] = [];

  lines.push(`검증 결과: ${result.isValid ? '✅ 성공' : '❌ 실패'}`);
  lines.push('');

  if (result.validatedFields.length > 0) {
    lines.push(`✅ 검증된 필드 (${result.validatedFields.length}개):`);
    result.validatedFields.forEach((field) => {
      lines.push(`  - ${field}`);
    });
    lines.push('');
  }

  if (result.missingFields.length > 0) {
    lines.push(`❌ 누락된 필수 필드 (${result.missingFields.length}개):`);
    result.missingFields.forEach((field) => {
      lines.push(`  - ${field}`);
    });
    lines.push('');
  }

  if (result.typeMismatches.length > 0) {
    lines.push(`⚠️ 타입 불일치 (${result.typeMismatches.length}개):`);
    result.typeMismatches.forEach((mismatch) => {
      lines.push(
        `  - ${mismatch.field}: 예상 ${mismatch.expected}, 실제 ${mismatch.actual}`
      );
    });
    lines.push('');
  }

  if (result.unknownFields.length > 0) {
    lines.push(`ℹ️ 알 수 없는 필드 (${result.unknownFields.length}개):`);
    result.unknownFields.forEach((field) => {
      lines.push(`  - ${field}`);
    });
    lines.push('');
  }

  if (result.messages.length > 0) {
    lines.push('메시지:');
    result.messages.forEach((message) => {
      lines.push(`  - ${message}`);
    });
  }

  return lines.join('\n');
}

