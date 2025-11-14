/**
 * @file actions/poizon/get-test-data.ts
 * @description Poizon 테스트용 데이터 조회 Server Action
 *
 * Supabase의 poizon_products 테이블에서 브랜드 목록과 품번 목록을 조회합니다.
 * 테스트 페이지에서 드롭다운으로 사용할 데이터를 제공합니다.
 *
 * 주요 기능:
 * - 브랜드명 목록 조회 (중복 제거)
 * - 품번 목록 조회 (선택적으로 브랜드별 필터링)
 *
 * @dependencies
 * - lib/supabase/server.ts: Supabase 서버 클라이언트
 */

'use server';

import { createClerkSupabaseClient } from '@/lib/supabase/server';

/**
 * 브랜드명 목록 조회
 * @returns 브랜드명 배열
 */
export async function getBrandNames(): Promise<{ success: boolean; data?: string[]; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    const { data, error } = await supabase
      .from('poizon_products')
      .select('brand')
      .not('brand', 'is', null)
      .order('brand', { ascending: true });

    if (error) {
      console.error('브랜드 목록 조회 오류:', error);
      return {
        success: false,
        error: error.message,
      };
    }

    // 중복 제거 및 정렬
    const uniqueBrands = Array.from(new Set(data.map((item) => item.brand).filter(Boolean))).sort();

    return {
      success: true,
      data: uniqueBrands,
    };
  } catch (error) {
    console.error('브랜드 목록 조회 예외:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
    };
  }
}

/**
 * 품번 목록 조회
 * @param brand - 브랜드명 (선택, 필터링용)
 * @param limit - 최대 개수 (기본값: 100)
 * @returns 품번 배열
 */
export async function getArticleNumbers(
  brand?: string,
  limit: number = 100
): Promise<{ success: boolean; data?: Array<{ sku: string; productName: string; brand: string | null }>; error?: string }> {
  try {
    const supabase = await createClerkSupabaseClient();

    let query = supabase
      .from('poizon_products')
      .select('sku, product_name, brand')
      .not('sku', 'is', null)
      .order('sku', { ascending: true })
      .limit(limit);

    if (brand) {
      query = query.eq('brand', brand);
    }

    const { data, error } = await query;

    if (error) {
      console.error('품번 목록 조회 오류:', error);
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      data: data.map((item) => ({
        sku: item.sku,
        productName: item.product_name || '',
        brand: item.brand,
      })),
    };
  } catch (error) {
    console.error('품번 목록 조회 예외:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
    };
  }
}

