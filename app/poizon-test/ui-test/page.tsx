/**
 * @file app/poizon-test/ui-test/page.tsx
 * @description Poizon UI 통합 테스트 페이지
 *
 * Poizon 상품 데이터가 UI에 올바르게 표시되는지 테스트하는 페이지입니다.
 * 검색 결과 테이블, 이미지 로딩, 페이지네이션 동작을 확인합니다.
 *
 * 주요 기능:
 * 1. 검색 결과 테이블에 데이터 표시 확인
 * 2. 이미지 로딩 확인
 * 3. 페이지네이션 동작 확인
 * 4. 체크박스 선택 동작 확인
 * 5. 정렬 기능 확인
 *
 * @dependencies
 * - components/poizon-product-table.tsx
 * - actions/poizon/search-products.ts
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PoizonProductTable } from '@/components/poizon-product-table';
import { searchPoizonProducts } from '@/actions/poizon/search-products';
import type { PoizonProduct, SearchType } from '@/types/poizon';

export default function PoizonUITestPage() {
  const [searchQuery, setSearchQuery] = useState('DM9652-100');
  const [searchType, setSearchType] = useState<SearchType>('sku');
  const [products, setProducts] = useState<PoizonProduct[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<PoizonProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<{
    tableDisplay: boolean;
    imageLoading: { total: number; loaded: number; failed: number };
    pagination: boolean;
    checkboxSelection: boolean;
    sorting: boolean;
  }>({
    tableDisplay: false,
    imageLoading: { total: 0, loaded: 0, failed: 0 },
    pagination: false,
    checkboxSelection: false,
    sorting: false,
  });

  // 검색 실행
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError('검색어를 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setError(null);
    
    console.group('🔍 Poizon 검색 테스트');
    console.log('검색어:', searchQuery);
    console.log('검색 타입:', searchType);
    console.log('검색 시작 시간:', new Date().toISOString());
    
    try {
      const result = await searchPoizonProducts(searchQuery.trim(), searchType);
      
      console.log('검색 결과:', result);
      
      if (result.success) {
        console.log('✅ 검색 성공');
        console.log('검색된 상품 수:', result.data.products.length);
        console.log('상품 목록:', result.data.products);
        
        setProducts(result.data.products);
        setSelectedProducts([]);
        
        // 테스트 결과 초기화
        setTestResults({
          tableDisplay: result.data.products.length > 0,
          imageLoading: {
            total: result.data.products.filter(p => p.imageUrl).length,
            loaded: 0,
            failed: 0,
          },
          pagination: result.data.products.length > 20, // 페이지네이션 필요 여부
          checkboxSelection: false,
          sorting: false,
        });

        if (result.data.products.length === 0) {
          setError('검색 결과가 없습니다. 다른 검색어를 시도해보세요.');
        }
      } else {
        console.error('❌ 검색 실패:', result.error);
        setError(result.error.userMessage || result.error.message || '검색 중 오류가 발생했습니다.');
      }
    } catch (error) {
      console.error('❌ 예외 발생:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      setError(`검색 중 오류가 발생했습니다: ${errorMessage}`);
    } finally {
      setIsLoading(false);
      console.log('검색 완료 시간:', new Date().toISOString());
      console.groupEnd();
    }
  };

  // 선택 변경 핸들러
  const handleSelectionChange = (selected: PoizonProduct[]) => {
    setSelectedProducts(selected);
    setTestResults(prev => ({
      ...prev,
      checkboxSelection: selected.length > 0,
    }));
  };

  // 이미지 로딩 성공 핸들러
  const handleImageLoad = () => {
    setTestResults(prev => ({
      ...prev,
      imageLoading: {
        ...prev.imageLoading,
        loaded: prev.imageLoading.loaded + 1,
      },
    }));
  };

  // 이미지 로딩 실패 핸들러
  const handleImageError = () => {
    setTestResults(prev => ({
      ...prev,
      imageLoading: {
        ...prev.imageLoading,
        failed: prev.imageLoading.failed + 1,
      },
    }));
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Poizon UI 통합 테스트</h1>
        <p className="text-muted-foreground">
          검색 결과 테이블, 이미지 로딩, 페이지네이션 동작을 확인합니다.
        </p>
      </div>

      {/* 검색 폼 */}
      <Card>
        <CardHeader>
          <CardTitle>검색 테스트</CardTitle>
          <CardDescription>
            상품을 검색하여 UI에 표시되는지 확인합니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ui-search-query">검색어</Label>
            <Input
              id="ui-search-query"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isLoading) {
                  handleSearch();
                }
              }}
              placeholder="예: DM9652-100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ui-search-type">검색 타입</Label>
            <select
              id="ui-search-type"
              value={searchType}
              onChange={(e) => setSearchType(e.target.value as SearchType)}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="sku">품번</option>
              <option value="brand">브랜드명</option>
            </select>
          </div>
          <Button onClick={handleSearch} disabled={isLoading}>
            {isLoading ? '검색 중...' : '검색'}
          </Button>

          {/* 에러 메시지 표시 */}
          {error && (
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive font-medium">⚠️ 오류</p>
              <p className="text-sm text-destructive/80 mt-1">{error}</p>
            </div>
          )}

          {/* 검색 결과 없음 메시지 */}
          {!isLoading && products.length === 0 && !error && (
            <div className="p-4 bg-muted rounded-md">
              <p className="text-sm text-muted-foreground">
                검색 결과가 없습니다. 검색어를 입력하고 검색 버튼을 클릭하세요.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 테스트 결과 요약 */}
      {products.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>테스트 결과 요약</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant={testResults.tableDisplay ? 'default' : 'destructive'}>
                {testResults.tableDisplay ? '✅' : '❌'}
              </Badge>
              <span>테이블 데이터 표시: {testResults.tableDisplay ? '성공' : '실패'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={
                testResults.imageLoading.total > 0 && 
                testResults.imageLoading.loaded + testResults.imageLoading.failed === testResults.imageLoading.total
                  ? 'default' 
                  : 'secondary'
              }>
                {testResults.imageLoading.total > 0 ? '⏳' : 'ℹ️'}
              </Badge>
              <span>
                이미지 로딩: {testResults.imageLoading.loaded}/{testResults.imageLoading.total} 성공, 
                {testResults.imageLoading.failed} 실패
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={testResults.pagination ? 'default' : 'secondary'}>
                {testResults.pagination ? '✅' : 'ℹ️'}
              </Badge>
              <span>
                페이지네이션: {testResults.pagination ? '필요함' : '불필요함'} ({products.length}개 항목)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={testResults.checkboxSelection ? 'default' : 'secondary'}>
                {testResults.checkboxSelection ? '✅' : '⏳'}
              </Badge>
              <span>
                체크박스 선택: {testResults.checkboxSelection ? '동작 확인됨' : '테스트 필요'} ({selectedProducts.length}개 선택됨)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={testResults.sorting ? 'default' : 'secondary'}>
                {testResults.sorting ? '✅' : '⏳'}
              </Badge>
              <span>
                정렬 기능: {testResults.sorting ? '동작 확인됨' : '테스트 필요'}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 상품 테이블 */}
      {products.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>검색 결과 테이블</CardTitle>
            <CardDescription>
              {products.length}개 상품이 검색되었습니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PoizonProductTable
              products={products}
              selectedProducts={selectedProducts}
              onSelectionChange={handleSelectionChange}
              isLoading={isLoading}
              onViewDetail={(product) => {
                console.log('상세보기:', product);
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* 테스트 가이드 */}
      <Card>
        <CardHeader>
          <CardTitle>테스트 가이드</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <h3 className="font-semibold mb-2">1. 검색 결과 테이블 확인:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>상품 목록이 테이블에 표시되는지 확인</li>
              <li>품번, 상품명, 가격, 판매량이 올바르게 표시되는지 확인</li>
              <li>이미지 썸네일이 표시되는지 확인</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">2. 이미지 로딩 확인:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>이미지 URL이 유효한지 확인</li>
              <li>이미지 로딩 실패 시 대체 UI가 표시되는지 확인</li>
              <li>이미지 로딩 성공/실패 카운트 확인</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">3. 페이지네이션 동작 확인:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>20개 이상의 결과가 있을 때 페이지네이션 표시 확인</li>
              <li>페이지 전환 동작 확인</li>
              <li>페이지당 항목 수가 올바른지 확인</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">4. 체크박스 선택 확인:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>개별 상품 선택/해제 동작 확인</li>
              <li>전체 선택/해제 동작 확인</li>
              <li>선택된 상품이 하이라이트되는지 확인</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">5. 정렬 기능 확인:</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              <li>가격 기준 정렬 동작 확인</li>
              <li>판매량 기준 정렬 동작 확인</li>
              <li>정렬 방향(오름차순/내림차순) 전환 확인</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

