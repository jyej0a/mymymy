/**
 * @file lib/poizon/generate-validation-report.ts
 * @description Poizon API 검증 결과 리포트 생성 유틸리티
 *
 * 모든 검증 결과를 종합하여 리포트를 생성합니다.
 * 문제점 및 개선 사항을 정리하고, 타입 정의 수정 제안을 제공합니다.
 *
 * 주요 기능:
 * 1. 모든 검증 결과 종합
 * 2. 문제점 및 개선 사항 정리
 * 3. 타입 정의 수정 제안
 * 4. 마크다운 형식 리포트 생성
 *
 * @dependencies
 * - lib/poizon/validate-response.ts: ValidationResult
 * - lib/poizon/validate-transform.ts: TransformValidationResult
 */

import type { ValidationResult } from './validate-response';
import type { TransformValidationResult } from './validate-transform';
import { formatValidationResult } from './validate-response';
import { formatTransformValidationResult } from './validate-transform';

/**
 * 검증 리포트 타입
 */
export interface ValidationReport {
  /** 리포트 생성 일시 */
  generatedAt: string;
  /** 전체 검증 성공 여부 */
  overallSuccess: boolean;
  /** API 엔드포인트별 검증 결과 */
  endpointResults: Array<{
    endpoint: string;
    success: boolean;
    validation: ValidationResult;
    transformValidation?: TransformValidationResult;
  }>;
  /** 발견된 문제점 */
  issues: Array<{
    severity: 'error' | 'warning' | 'info';
    category: string;
    message: string;
    suggestion?: string;
  }>;
  /** 개선 사항 */
  improvements: string[];
  /** 타입 정의 수정 제안 */
  typeDefinitionSuggestions: Array<{
    file: string;
    interface: string;
    changes: string[];
  }>;
  /** 요약 */
  summary: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    warnings: number;
  };
}

/**
 * 검증 리포트 생성
 *
 * @param results - 검증 결과 목록
 * @returns 검증 리포트
 */
export function generateValidationReport(
  results: Array<{
    endpoint: string;
    validation: ValidationResult;
    transformValidation?: TransformValidationResult;
  }>
): ValidationReport {
  const report: ValidationReport = {
    generatedAt: new Date().toISOString(),
    overallSuccess: true,
    endpointResults: [],
    issues: [],
    improvements: [],
    typeDefinitionSuggestions: [],
    summary: {
      totalTests: results.length,
      passedTests: 0,
      failedTests: 0,
      warnings: 0,
    },
  };

  // 각 엔드포인트별 결과 처리
  for (const result of results) {
    const endpointResult = {
      endpoint: result.endpoint,
      success: result.validation.isValid,
      validation: result.validation,
      transformValidation: result.transformValidation,
    };

    report.endpointResults.push(endpointResult);

    // 성공/실패 카운트
    if (result.validation.isValid) {
      report.summary.passedTests++;
    } else {
      report.summary.failedTests++;
      report.overallSuccess = false;
    }

    // 문제점 수집
    if (result.validation.missingFields.length > 0) {
      report.issues.push({
        severity: 'error',
        category: 'Missing Fields',
        message: `${result.endpoint}: 필수 필드 누락 - ${result.validation.missingFields.join(', ')}`,
        suggestion: `API 응답에 다음 필드가 포함되어야 합니다: ${result.validation.missingFields.join(', ')}`,
      });
      report.summary.warnings++;
    }

    if (result.validation.typeMismatches.length > 0) {
      report.issues.push({
        severity: 'warning',
        category: 'Type Mismatch',
        message: `${result.endpoint}: 타입 불일치 - ${result.validation.typeMismatches.map(m => m.field).join(', ')}`,
        suggestion: '타입 정의를 실제 API 응답에 맞게 수정해야 합니다.',
      });
      report.summary.warnings++;
    }

    if (result.validation.unknownFields.length > 0) {
      report.issues.push({
        severity: 'info',
        category: 'Unknown Fields',
        message: `${result.endpoint}: 알 수 없는 필드 발견 - ${result.validation.unknownFields.join(', ')}`,
        suggestion: '이 필드들이 유용하다면 타입 정의에 추가를 고려하세요.',
      });
    }

    // 변환 검증 결과 처리
    if (result.transformValidation) {
      if (!result.transformValidation.isValid) {
        report.issues.push({
          severity: 'error',
          category: 'Transform Error',
          message: `${result.endpoint}: 데이터 변환 실패`,
          suggestion: '변환 로직을 검토하고 수정해야 합니다.',
        });
        report.summary.failedTests++;
        report.overallSuccess = false;
      }

      if (result.transformValidation.lostFields.length > 0) {
        report.issues.push({
          severity: 'warning',
          category: 'Lost Fields',
          message: `${result.endpoint}: 변환 과정에서 손실된 필드 - ${result.transformValidation.lostFields.join(', ')}`,
          suggestion: '변환 로직에서 이 필드들을 처리하도록 수정하세요.',
        });
        report.summary.warnings++;
      }
    }
  }

  // 개선 사항 제안
  if (report.summary.failedTests > 0) {
    report.improvements.push('API 응답 구조를 확인하고 타입 정의를 업데이트하세요.');
    report.improvements.push('필수 필드가 누락되지 않도록 변환 로직을 수정하세요.');
  }

  if (report.summary.warnings > 0) {
    report.improvements.push('타입 불일치 문제를 해결하기 위해 실제 API 응답을 확인하세요.');
    report.improvements.push('알 수 없는 필드가 유용하다면 타입 정의에 추가하세요.');
  }

  // 타입 정의 수정 제안
  const missingFieldsByInterface: Record<string, string[]> = {};
  const typeMismatchesByInterface: Record<string, Array<{ field: string; expected: string; actual: string }>> = {};

  for (const result of results) {
    if (result.validation.missingFields.length > 0) {
      const interfaceName = getInterfaceName(result.endpoint);
      if (!missingFieldsByInterface[interfaceName]) {
        missingFieldsByInterface[interfaceName] = [];
      }
      missingFieldsByInterface[interfaceName].push(...result.validation.missingFields);
    }

    if (result.validation.typeMismatches.length > 0) {
      const interfaceName = getInterfaceName(result.endpoint);
      if (!typeMismatchesByInterface[interfaceName]) {
        typeMismatchesByInterface[interfaceName] = [];
      }
      typeMismatchesByInterface[interfaceName].push(...result.validation.typeMismatches);
    }
  }

  // 타입 정의 수정 제안 생성
  for (const [interfaceName, fields] of Object.entries(missingFieldsByInterface)) {
    const uniqueFields = [...new Set(fields)];
    // 인터페이스 이름으로 파일 이름 추정
    const fileName = getFileNameFromInterface(interfaceName);
    report.typeDefinitionSuggestions.push({
      file: fileName,
      interface: interfaceName,
      changes: uniqueFields.map(field => `필드 '${field}' 추가 필요`),
    });
  }

  for (const [interfaceName, mismatches] of Object.entries(typeMismatchesByInterface)) {
    const changes = mismatches.map(m => 
      `필드 '${m.field}'의 타입을 ${m.expected}에서 ${m.actual}로 수정 필요`
    );
    // 인터페이스 이름으로 파일 이름 추정
    const fileName = getFileNameFromInterface(interfaceName);
    report.typeDefinitionSuggestions.push({
      file: fileName,
      interface: interfaceName,
      changes,
    });
  }

  return report;
}

/**
 * 엔드포인트에서 인터페이스 이름 추출
 */
function getInterfaceName(endpoint: string): string {
  if (endpoint.includes('search') || endpoint.includes('commodity')) {
    return 'PoizonApiSkuResponse';
  }
  if (endpoint.includes('recommend') || endpoint.includes('price')) {
    return 'PoizonApiListingRecommendationsResponse';
  }
  if (endpoint.includes('detail')) {
    return 'PoizonApiProductDetailResponse';
  }
  return 'PoizonApiResponse';
}

/**
 * 인터페이스 이름에서 파일 이름 추출
 */
function getFileNameFromInterface(interfaceName: string): string {
  if (interfaceName.includes('Sku') || interfaceName.includes('Product')) {
    return 'actions/poizon/search-products.ts 또는 actions/poizon/get-product-detail.ts';
  }
  if (interfaceName.includes('Recommendations')) {
    return 'actions/poizon/get-listing-recommendations.ts';
  }
  return 'actions/poizon/*.ts';
}

/**
 * 검증 리포트를 마크다운 형식으로 포맷팅
 *
 * @param report - 검증 리포트
 * @returns 마크다운 형식 리포트
 */
export function formatValidationReportAsMarkdown(
  report: ValidationReport
): string {
  const lines: string[] = [];

  lines.push('# Poizon API 검증 리포트');
  lines.push('');
  lines.push(`**생성 일시**: ${new Date(report.generatedAt).toLocaleString('ko-KR')}`);
  lines.push('');

  // 요약
  lines.push('## 📊 요약');
  lines.push('');
  lines.push(`- **전체 성공 여부**: ${report.overallSuccess ? '✅ 성공' : '❌ 실패'}`);
  lines.push(`- **전체 테스트 수**: ${report.summary.totalTests}`);
  lines.push(`- **성공한 테스트**: ${report.summary.passedTests}`);
  lines.push(`- **실패한 테스트**: ${report.summary.failedTests}`);
  lines.push(`- **경고 수**: ${report.summary.warnings}`);
  lines.push('');

  // 엔드포인트별 결과
  lines.push('## 🔍 엔드포인트별 검증 결과');
  lines.push('');
  for (const result of report.endpointResults) {
    lines.push(`### ${result.endpoint}`);
    lines.push('');
    lines.push(`**상태**: ${result.success ? '✅ 성공' : '❌ 실패'}`);
    lines.push('');
    lines.push('**검증 결과**:');
    lines.push('```');
    lines.push(formatValidationResult(result.validation));
    lines.push('```');
    lines.push('');

    if (result.transformValidation) {
      lines.push('**변환 검증 결과**:');
      lines.push('```');
      lines.push(formatTransformValidationResult(result.transformValidation));
      lines.push('```');
      lines.push('');
    }
  }

  // 문제점
  if (report.issues.length > 0) {
    lines.push('## ⚠️ 발견된 문제점');
    lines.push('');
    for (const issue of report.issues) {
      const icon = issue.severity === 'error' ? '❌' : issue.severity === 'warning' ? '⚠️' : 'ℹ️';
      lines.push(`### ${icon} ${issue.category}`);
      lines.push('');
      lines.push(`**메시지**: ${issue.message}`);
      if (issue.suggestion) {
        lines.push(`**제안**: ${issue.suggestion}`);
      }
      lines.push('');
    }
  }

  // 개선 사항
  if (report.improvements.length > 0) {
    lines.push('## 💡 개선 사항');
    lines.push('');
    for (const improvement of report.improvements) {
      lines.push(`- ${improvement}`);
    }
    lines.push('');
  }

  // 타입 정의 수정 제안
  if (report.typeDefinitionSuggestions.length > 0) {
    lines.push('## 📝 타입 정의 수정 제안');
    lines.push('');
    for (const suggestion of report.typeDefinitionSuggestions) {
      lines.push(`### ${suggestion.file}`);
      lines.push('');
      lines.push(`**인터페이스**: \`${suggestion.interface}\``);
      lines.push('');
      lines.push('**수정 사항**:');
      for (const change of suggestion.changes) {
        lines.push(`- ${change}`);
      }
      lines.push('');
    }
  }

  // 다음 단계
  lines.push('## 🚀 다음 단계');
  lines.push('');
  if (report.overallSuccess) {
    lines.push('1. ✅ 모든 검증이 통과했습니다.');
    lines.push('2. 실제 API 응답 구조를 문서화하세요.');
    lines.push('3. 프로덕션 환경에서 추가 테스트를 수행하세요.');
  } else {
    lines.push('1. ❌ 발견된 문제점을 해결하세요.');
    lines.push('2. 타입 정의를 실제 API 응답에 맞게 수정하세요.');
    lines.push('3. 변환 로직을 검토하고 수정하세요.');
    lines.push('4. 수정 후 다시 검증을 수행하세요.');
  }
  lines.push('');

  return lines.join('\n');
}


