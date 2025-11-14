/**
 * @file table.ts
 * @description 테이블 관련 타입 정의
 *
 * 테이블 정렬 및 페이지네이션 관련 타입을 정의합니다.
 */

/**
 * 정렬 방향
 */
export type SortDirection = "asc" | "desc";

/**
 * 정렬 필드
 */
export type SortField = "price" | "salesVolume";

/**
 * 정렬 옵션
 */
export interface SortOptions {
  field: SortField;
  direction: SortDirection;
}

/**
 * 페이지네이션 옵션
 */
export interface PaginationOptions {
  /** 현재 페이지 (1부터 시작) */
  currentPage: number;
  /** 페이지당 항목 수 */
  pageSize: number;
  /** 전체 항목 수 */
  totalItems: number;
}

