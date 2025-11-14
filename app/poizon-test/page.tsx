/**
 * @file app/poizon-test/page.tsx
 * @description Poizon API 테스트 페이지
 *
 * Poizon Open Platform API의 실제 호출을 테스트하고 검증하는 페이지입니다.
 * 개발 환경에서만 사용하며, 실제 API 응답 구조를 확인하고 검증합니다.
 *
 * 주요 기능:
 * 1. 상품 검색 API 테스트 (품번/브랜드명)
 * 2. 최저가 추천 API 테스트
 * 3. 상품 상세 조회 API 테스트
 * 4. 응답 데이터 표시 및 검증
 * 5. 에러 케이스 테스트
 *
 * @dependencies
 * - actions/poizon/search-products.ts
 * - actions/poizon/get-listing-recommendations.ts
 * - actions/poizon/get-product-detail.ts
 * - lib/poizon/validate-response.ts
 * - lib/poizon/validate-transform.ts
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// Tabs 컴포넌트는 shadcn/ui에서 설치 필요: pnpx shadcn@latest add tabs
import { Badge } from '@/components/ui/badge';
import { searchPoizonProducts } from '@/actions/poizon/search-products';
import { getListingRecommendations } from '@/actions/poizon/get-listing-recommendations';
import { getPoizonProductDetail } from '@/actions/poizon/get-product-detail';
import { validateSkuResponse, validateListingRecommendationsResponse, validateProductDetailResponse, formatValidationResult } from '@/lib/poizon/validate-response';
import { validateSkuToProductTransform, validateRecommendationsTransform, formatTransformValidationResult, validateErrorHandling } from '@/lib/poizon/validate-transform';
import type { PoizonProduct, PoizonListingRecommendations, SearchType } from '@/types/poizon';

type TestResult<T> = {
  success: boolean;
  data?: T;
  error?: unknown;
  rawResponse?: unknown;
  validation?: string;
  transformValidation?: string;
};

export default function PoizonTestPage() {
  // 검색 테스트
  const [searchQuery, setSearchQuery] = useState('DM9652-100');
  const [searchType, setSearchType] = useState<SearchType>('sku');
  const [searchResult, setSearchResult] = useState<TestResult<{ products: PoizonProduct[] }>>();

  // 최저가 추천 테스트
  const [globalSkuId, setGlobalSkuId] = useState('12000002020');
  const [recommendationsResult, setRecommendationsResult] = useState<TestResult<PoizonListingRecommendations>>();

  // 상품 상세 테스트
  const [detailGlobalSkuId, setDetailGlobalSkuId] = useState('12000002020');
  const [detailResult, setDetailResult] = useState<TestResult<PoizonProduct>>();

  // 로딩 상태
  const [isLoading, setIsLoading] = useState(false);
  
  // 활성 탭
  const [activeTab, setActiveTab] = useState<'search' | 'recommendations' | 'detail'>('search');

  // 상품 검색 테스트
  const handleSearchTest = async () => {
    setIsLoading(true);
    try {
      const result = await searchPoizonProducts(searchQuery, searchType);
      
      if (result.success) {
        // 원본 응답은 직접 확인 불가 (Server Action 내부에서 처리)
        // 변환된 데이터 검증
        const validation = validateSkuResponse(result.data.products[0] || {}, {
          requiredFields: ['sku', 'productName'],
          strict: false,
        });

        // 변환 검증 (원본 응답이 없으므로 변환된 데이터만 검증)
        let transformValidation = '';
        if (result.data.products.length > 0) {
          // 실제로는 원본 API 응답이 필요하지만, 여기서는 변환된 데이터만 검증
          transformValidation = '원본 API 응답이 없어 변환 검증을 수행할 수 없습니다.';
        }

        setSearchResult({
          success: true,
          data: result.data,
          validation: formatValidationResult(validation),
          transformValidation,
        });
      } else {
        const errorValidation = validateErrorHandling(result.error);
        setSearchResult({
          success: false,
          error: result.error,
          validation: `에러 처리 검증: ${errorValidation.isValid ? '✅' : '❌'}\n${errorValidation.messages.join('\n')}`,
        });
      }
    } catch (error) {
      setSearchResult({
        success: false,
        error,
        validation: `예외 발생: ${error instanceof Error ? error.message : String(error)}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 최저가 추천 테스트
  const handleRecommendationsTest = async () => {
    setIsLoading(true);
    try {
      const skuId = Number.parseInt(globalSkuId);
      if (Number.isNaN(skuId)) {
        setRecommendationsResult({
          success: false,
          error: { message: '유효하지 않은 globalSkuId입니다.' },
        });
        return;
      }

      const result = await getListingRecommendations(skuId);

      if (result.success) {
        const validation = validateListingRecommendationsResponse(result.data, {
          requiredFields: ['globalSkuId', 'globalMinPrice', 'localMinPrice'],
          strict: false,
        });

        setRecommendationsResult({
          success: true,
          data: result.data,
          validation: formatValidationResult(validation),
        });
      } else {
        const errorValidation = validateErrorHandling(result.error);
        setRecommendationsResult({
          success: false,
          error: result.error,
          validation: `에러 처리 검증: ${errorValidation.isValid ? '✅' : '❌'}\n${errorValidation.messages.join('\n')}`,
        });
      }
    } catch (error) {
      setRecommendationsResult({
        success: false,
        error,
        validation: `예외 발생: ${error instanceof Error ? error.message : String(error)}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 상품 상세 조회 테스트
  const handleDetailTest = async () => {
    setIsLoading(true);
    try {
      const skuId = Number.parseInt(detailGlobalSkuId);
      if (Number.isNaN(skuId)) {
        setDetailResult({
          success: false,
          error: { message: '유효하지 않은 globalSkuId입니다.' },
        });
        return;
      }

      const result = await getPoizonProductDetail(skuId);

      if (result.success) {
        const validation = validateProductDetailResponse(result.data, {
          requiredFields: ['sku', 'productName'],
          strict: false,
        });

        setDetailResult({
          success: true,
          data: result.data,
          validation: formatValidationResult(validation),
        });
      } else {
        const errorValidation = validateErrorHandling(result.error);
        setDetailResult({
          success: false,
          error: result.error,
          validation: `에러 처리 검증: ${errorValidation.isValid ? '✅' : '❌'}\n${errorValidation.messages.join('\n')}`,
        });
      }
    } catch (error) {
      setDetailResult({
        success: false,
        error,
        validation: `예외 발생: ${error instanceof Error ? error.message : String(error)}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Poizon API 테스트</h1>
        <p className="text-muted-foreground">
          Poizon Open Platform API의 실제 호출을 테스트하고 검증합니다.
        </p>
      </div>

      <div className="space-y-4">
        {/* 탭 버튼 */}
        <div className="flex gap-2 border-b">
          <Button
            variant={activeTab === 'search' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('search')}
          >
            상품 검색
          </Button>
          <Button
            variant={activeTab === 'recommendations' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('recommendations')}
          >
            최저가 추천
          </Button>
          <Button
            variant={activeTab === 'detail' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('detail')}
          >
            상품 상세
          </Button>
        </div>

        {/* 상품 검색 테스트 */}
        {activeTab === 'search' && (
          <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>상품 검색 API 테스트</CardTitle>
              <CardDescription>
                품번 또는 브랜드명으로 상품을 검색합니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="search-query">검색어</Label>
                <Input
                  id="search-query"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="예: DM9652-100 또는 Nike"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="search-type">검색 타입</Label>
                <select
                  id="search-type"
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value as SearchType)}
                  className="w-full px-3 py-2 border rounded-md"
                >
                  <option value="sku">품번</option>
                  <option value="brand">브랜드명</option>
                </select>
              </div>
              <Button onClick={handleSearchTest} disabled={isLoading}>
                {isLoading ? '테스트 중...' : '검색 테스트'}
              </Button>

              {searchResult && (
                <div className="space-y-4 mt-4">
                  <div className="flex items-center gap-2">
                    <Badge variant={searchResult.success ? 'default' : 'destructive'}>
                      {searchResult.success ? '성공' : '실패'}
                    </Badge>
                  </div>

                  {searchResult.success && searchResult.data && (
                    <div className="space-y-2">
                      <h3 className="font-semibold">검색 결과:</h3>
                      <pre className="p-4 bg-muted rounded-md overflow-auto text-sm">
                        {JSON.stringify(searchResult.data, null, 2)}
                      </pre>
                    </div>
                  )}

                  {!searchResult.success && searchResult.error && (
                    <div className="space-y-2">
                      <h3 className="font-semibold text-destructive">에러:</h3>
                      <pre className="p-4 bg-muted rounded-md overflow-auto text-sm">
                        {JSON.stringify(searchResult.error, null, 2)}
                      </pre>
                    </div>
                  )}

                  {searchResult.validation && (
                    <div className="space-y-2">
                      <h3 className="font-semibold">검증 결과:</h3>
                      <pre className="p-4 bg-muted rounded-md overflow-auto text-sm whitespace-pre-wrap">
                        {searchResult.validation}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
          </div>
        )}

        {/* 최저가 추천 테스트 */}
        {activeTab === 'recommendations' && (
          <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>최저가 추천 API 테스트</CardTitle>
              <CardDescription>
                globalSkuId로 최저가 정보를 조회합니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="recommendations-sku-id">Global SKU ID</Label>
                <Input
                  id="recommendations-sku-id"
                  value={globalSkuId}
                  onChange={(e) => setGlobalSkuId(e.target.value)}
                  placeholder="예: 12000002020"
                />
              </div>
              <Button onClick={handleRecommendationsTest} disabled={isLoading}>
                {isLoading ? '테스트 중...' : '최저가 추천 테스트'}
              </Button>

              {recommendationsResult && (
                <div className="space-y-4 mt-4">
                  <div className="flex items-center gap-2">
                    <Badge variant={recommendationsResult.success ? 'default' : 'destructive'}>
                      {recommendationsResult.success ? '성공' : '실패'}
                    </Badge>
                  </div>

                  {recommendationsResult.success && recommendationsResult.data && (
                    <div className="space-y-2">
                      <h3 className="font-semibold">최저가 추천 결과:</h3>
                      <pre className="p-4 bg-muted rounded-md overflow-auto text-sm">
                        {JSON.stringify(recommendationsResult.data, null, 2)}
                      </pre>
                    </div>
                  )}

                  {!recommendationsResult.success && recommendationsResult.error && (
                    <div className="space-y-2">
                      <h3 className="font-semibold text-destructive">에러:</h3>
                      <pre className="p-4 bg-muted rounded-md overflow-auto text-sm">
                        {JSON.stringify(recommendationsResult.error, null, 2)}
                      </pre>
                    </div>
                  )}

                  {recommendationsResult.validation && (
                    <div className="space-y-2">
                      <h3 className="font-semibold">검증 결과:</h3>
                      <pre className="p-4 bg-muted rounded-md overflow-auto text-sm whitespace-pre-wrap">
                        {recommendationsResult.validation}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
          </div>
        )}

        {/* 상품 상세 조회 테스트 */}
        {activeTab === 'detail' && (
          <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>상품 상세 조회 API 테스트</CardTitle>
              <CardDescription>
                globalSkuId로 상품 상세 정보를 조회합니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="detail-sku-id">Global SKU ID</Label>
                <Input
                  id="detail-sku-id"
                  value={detailGlobalSkuId}
                  onChange={(e) => setDetailGlobalSkuId(e.target.value)}
                  placeholder="예: 12000002020"
                />
              </div>
              <Button onClick={handleDetailTest} disabled={isLoading}>
                {isLoading ? '테스트 중...' : '상세 조회 테스트'}
              </Button>

              {detailResult && (
                <div className="space-y-4 mt-4">
                  <div className="flex items-center gap-2">
                    <Badge variant={detailResult.success ? 'default' : 'destructive'}>
                      {detailResult.success ? '성공' : '실패'}
                    </Badge>
                  </div>

                  {detailResult.success && detailResult.data && (
                    <div className="space-y-2">
                      <h3 className="font-semibold">상품 상세 정보:</h3>
                      <pre className="p-4 bg-muted rounded-md overflow-auto text-sm">
                        {JSON.stringify(detailResult.data, null, 2)}
                      </pre>
                    </div>
                  )}

                  {!detailResult.success && detailResult.error && (
                    <div className="space-y-2">
                      <h3 className="font-semibold text-destructive">에러:</h3>
                      <pre className="p-4 bg-muted rounded-md overflow-auto text-sm">
                        {JSON.stringify(detailResult.error, null, 2)}
                      </pre>
                    </div>
                  )}

                  {detailResult.validation && (
                    <div className="space-y-2">
                      <h3 className="font-semibold">검증 결과:</h3>
                      <pre className="p-4 bg-muted rounded-md overflow-auto text-sm whitespace-pre-wrap">
                        {detailResult.validation}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
          </div>
        )}
      </div>
    </div>
  );
}

