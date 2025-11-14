/**
 * @file app/poizon-test/api-validation/page.tsx
 * @description Poizon API 실제 호출 테스트 페이지
 *
 * TODO.md의 2.3 Poizon 데이터 검증 중 "실제 API 호출 테스트" 섹션을 구현합니다.
 * 각 API를 실제로 호출하고 응답 구조를 검증할 수 있는 UI를 제공합니다.
 *
 * 주요 기능:
 * 1. 품번으로 SKU/SPU 정보 조회 API 테스트
 * 2. 브랜드 ID로 SPU 정보 조회 API 테스트
 * 3. 브랜드 ID로 브랜드 정보 조회 API 테스트
 * 4. 최저가 추천 API 테스트
 * 5. 응답 데이터 구조 검증
 * 6. 에러 케이스 테스트
 *
 * @dependencies
 * - actions/poizon/search-products.ts
 * - actions/poizon/get-brand-by-id.ts
 * - actions/poizon/get-spu-by-brand-id.ts
 * - actions/poizon/get-listing-recommendations.ts
 * - types/poizon.ts
 */

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getBrandById } from '@/actions/poizon/get-brand-by-id';
import { getSpuByBrandId } from '@/actions/poizon/get-spu-by-brand-id';
import { getSkuByArticleNumber } from '@/actions/poizon/get-sku-by-article-number';
import { getListingRecommendations } from '@/actions/poizon/get-listing-recommendations';
import { getBrandNames, getArticleNumbers } from '@/actions/poizon/get-test-data';
import type { PoizonBrand, PoizonSpuInfo, PoizonSkuByArticleNumberResponse, PoizonSkuInfo } from '@/types/poizon';

type TestResult<T> = {
  success: boolean;
  data?: T;
  error?: unknown;
  rawResponse?: unknown;
};

export default function ApiValidationPage() {
  // 테스트 데이터 (Supabase에서 가져온 브랜드명, 품번 목록)
  const [brandNames, setBrandNames] = useState<string[]>([]);
  const [articleNumbers, setArticleNumbers] = useState<Array<{ sku: string; productName: string; brand: string | null }>>([]);
  const [selectedBrandName, setSelectedBrandName] = useState<string>('');
  const [selectedArticleNumber, setSelectedArticleNumber] = useState<string>('');

  // 브랜드 ID로 브랜드 정보 조회 테스트
  const [brandIds, setBrandIds] = useState('2');
  const [brandLanguage, setBrandLanguage] = useState('en');
  const [brandResult, setBrandResult] = useState<TestResult<PoizonBrand[]>>();

  // 브랜드 ID로 SPU 정보 조회 테스트
  const [spuBrandIds, setSpuBrandIds] = useState('2');
  const [spuPageNum, setSpuPageNum] = useState('1');
  const [spuRegion, setSpuRegion] = useState('US');
  const [spuLanguage, setSpuLanguage] = useState('en');
  const [spuPageSize, setSpuPageSize] = useState('20');
  const [spuResult, setSpuResult] = useState<TestResult<{ spus: PoizonSpuInfo[]; pageNum: number; pageSize: number; total: number; pages: number }>>();

  // 품번으로 SKU/SPU 정보 조회 테스트
  const [articleNumber, setArticleNumber] = useState('363663-02');
  const [skuRegion, setSkuRegion] = useState('US');
  const [skuSellerStatusEnable, setSkuSellerStatusEnable] = useState('');
  const [skuBuyStatusEnable, setSkuBuyStatusEnable] = useState('');
  const [skuLanguage, setSkuLanguage] = useState('en');
  const [skuSellerId, setSkuSellerId] = useState('');
  const [skuResult, setSkuResult] = useState<TestResult<PoizonSkuByArticleNumberResponse[]>>();

  // 최저가 추천 테스트
  const [globalSkuId, setGlobalSkuId] = useState('12000002020');
  const [recommendationsResult, setRecommendationsResult] = useState<TestResult<unknown>>();

  // 로딩 상태
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});

  // 컴포넌트 마운트 시 테스트 데이터 로드
  useEffect(() => {
    const loadTestData = async () => {
      // 브랜드명 목록 로드
      const brandsResult = await getBrandNames();
      if (brandsResult.success && brandsResult.data) {
        setBrandNames(brandsResult.data);
      }

      // 품번 목록 로드
      const skusResult = await getArticleNumbers(undefined, 200);
      if (skusResult.success && skusResult.data) {
        setArticleNumbers(skusResult.data);
      }
    };

    loadTestData();
  }, []);

  // 브랜드명 선택 시 브랜드 ID 자동 조회
  const handleBrandNameSelect = async (brandName: string) => {
    setSelectedBrandName(brandName);
    if (!brandName) {
      return;
    }

    // 브랜드명으로 브랜드 ID를 찾기 위해 모든 브랜드를 조회
    // 실제로는 브랜드명으로 직접 조회하는 API가 없으므로,
    // 일반적인 브랜드 ID 범위를 시도하거나 사용자에게 안내
    // 여기서는 브랜드명만 표시하고, 브랜드 ID는 수동 입력하도록 안내
  };

  // 브랜드명으로 브랜드 ID 찾기 (일반적인 ID 범위 시도)
  const findBrandIdByName = async (brandName: string) => {
    // 일반적인 브랜드 ID 범위를 시도 (1-100)
    // 실제로는 브랜드명으로 조회하는 API가 필요
    const commonBrandIds = Array.from({ length: 100 }, (_, i) => i + 1);
    
    try {
      const result = await getBrandById(commonBrandIds, 'en');
      if (result.success && result.data) {
        const matchedBrand = result.data.find((brand) => 
          brand.name.toLowerCase() === brandName.toLowerCase()
        );
        if (matchedBrand) {
          return matchedBrand.id;
        }
      }
    } catch (error) {
      console.error('브랜드 ID 조회 실패:', error);
    }
    return null;
  };

  // 브랜드명 선택 시 해당 브랜드의 품번만 필터링
  useEffect(() => {
    if (selectedBrandName) {
      const loadFilteredSkus = async () => {
        const result = await getArticleNumbers(selectedBrandName, 200);
        if (result.success && result.data) {
          setArticleNumbers(result.data);
        }
      };
      loadFilteredSkus();
    } else {
      // 브랜드 선택 해제 시 전체 품번 로드
      const loadAllSkus = async () => {
        const result = await getArticleNumbers(undefined, 200);
        if (result.success && result.data) {
          setArticleNumbers(result.data);
        }
      };
      loadAllSkus();
    }
  }, [selectedBrandName]);

  // 브랜드 ID로 브랜드 정보 조회 테스트
  const handleBrandTest = async () => {
    setIsLoading((prev) => ({ ...prev, brand: true }));
    try {
      const ids = brandIds.split(',').map((id) => parseInt(id.trim())).filter((id) => !isNaN(id));
      const result = await getBrandById(ids, brandLanguage || undefined);
      
      if (result.success) {
        setBrandResult({
          success: true,
          data: result.data,
        });
      } else {
        setBrandResult({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      setBrandResult({
        success: false,
        error,
      });
    } finally {
      setIsLoading((prev) => ({ ...prev, brand: false }));
    }
  };

  // 브랜드 ID로 SPU 정보 조회 테스트
  const handleSpuTest = async () => {
    setIsLoading((prev) => ({ ...prev, spu: true }));
    try {
      const ids = spuBrandIds.split(',').map((id) => parseInt(id.trim())).filter((id) => !isNaN(id));
      const pageNum = parseInt(spuPageNum) || 1;
      const pageSize = parseInt(spuPageSize) || 20;
      
      const result = await getSpuByBrandId(ids, pageNum, {
        region: spuRegion || undefined,
        language: spuLanguage || undefined,
        pageSize: pageSize || undefined,
      });
      
      if (result.success) {
        setSpuResult({
          success: true,
          data: result.data,
        });
      } else {
        setSpuResult({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      setSpuResult({
        success: false,
        error,
      });
    } finally {
      setIsLoading((prev) => ({ ...prev, spu: false }));
    }
  };

  // 품번으로 SKU/SPU 정보 조회 테스트
  const handleSkuTest = async () => {
    setIsLoading((prev) => ({ ...prev, sku: true }));
    try {
      const result = await getSkuByArticleNumber(
        articleNumber,
        skuRegion,
        {
          sellerStatusEnable: skuSellerStatusEnable === 'true' ? true : skuSellerStatusEnable === 'false' ? false : undefined,
          buyStatusEnable: skuBuyStatusEnable === 'true' ? true : skuBuyStatusEnable === 'false' ? false : undefined,
          language: skuLanguage || undefined,
          sellerId: skuSellerId ? parseInt(skuSellerId) : undefined,
        }
      );
      
      if (result.success) {
        setSkuResult({
          success: true,
          data: result.data,
        });
      } else {
        setSkuResult({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      setSkuResult({
        success: false,
        error,
      });
    } finally {
      setIsLoading((prev) => ({ ...prev, sku: false }));
    }
  };

  // 사이즈/컬러 정보 추출 헬퍼 함수
  const extractColorAndSize = (skuInfo: PoizonSkuInfo) => {
    const colorInfo = skuInfo.regionSalePvInfoList?.find(
      (item) => item.level === 1 && item.name === 'Color'
    );
    const sizeInfo = skuInfo.regionSalePvInfoList?.find(
      (item) => item.level === 2 && item.name?.includes('Size')
    );
    
    return {
      color: colorInfo?.value || 'N/A',
      size: sizeInfo?.value || 'N/A',
      sizeInfos: sizeInfo?.sizeInfos || [],
    };
  };

  // 최저가 추천 테스트
  const handleRecommendationsTest = async () => {
    setIsLoading((prev) => ({ ...prev, recommendations: true }));
    try {
      const skuId = parseInt(globalSkuId) || 0;
      const result = await getListingRecommendations(skuId);
      
      if (result.success) {
        setRecommendationsResult({
          success: true,
          data: result.data,
        });
      } else {
        setRecommendationsResult({
          success: false,
          error: result.error,
        });
      }
    } catch (error) {
      setRecommendationsResult({
        success: false,
        error,
      });
    } finally {
      setIsLoading((prev) => ({ ...prev, recommendations: false }));
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Poizon API 실제 호출 테스트</h1>
        <p className="text-muted-foreground">
          각 API를 실제로 호출하고 응답 구조를 검증합니다.
        </p>
      </div>

      {/* 브랜드 ID로 브랜드 정보 조회 테스트 */}
      <Card>
        <CardHeader>
          <CardTitle>1. 브랜드 ID로 브랜드 정보 조회</CardTitle>
          <CardDescription>
            엔드포인트: /dop/api/v1/pop/api/v1/intl-commodity/intl/brand/query/by-id
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="brandIds">브랜드 ID (쉼표로 구분, 최대 50개)</Label>
              <div className="flex gap-2">
                <Input
                  id="brandIds"
                  value={brandIds}
                  onChange={(e) => setBrandIds(e.target.value)}
                  placeholder="2, 3, 4"
                  className="flex-1"
                />
                {brandNames.length > 0 && (
                  <Select
                    value={selectedBrandName}
                    onValueChange={async (value) => {
                      setSelectedBrandName(value);
                      if (value) {
                        // 브랜드 ID 자동 조회 시도
                        setIsLoading((prev) => ({ ...prev, brandIdLookup: true }));
                        const brandId = await findBrandIdByName(value);
                        if (brandId) {
                          setBrandIds(brandId.toString());
                        }
                        setIsLoading((prev) => ({ ...prev, brandIdLookup: false }));
                      }
                    }}
                  >
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="브랜드 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">전체</SelectItem>
                      {brandNames.map((brand) => (
                        <SelectItem key={brand} value={brand}>
                          {brand}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              {selectedBrandName && (
                <p className="text-xs text-muted-foreground mt-1">
                  선택된 브랜드: {selectedBrandName} (브랜드 ID는 수동 입력 필요)
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="brandLanguage">언어 (선택)</Label>
              <Input
                id="brandLanguage"
                value={brandLanguage}
                onChange={(e) => setBrandLanguage(e.target.value)}
                placeholder="en"
              />
            </div>
          </div>
          <Button
            onClick={handleBrandTest}
            disabled={isLoading.brand}
          >
            {isLoading.brand ? '테스트 중...' : '테스트 실행'}
          </Button>
          
          {brandResult && (
            <div className="mt-4">
              <Badge variant={brandResult.success ? 'default' : 'destructive'}>
                {brandResult.success ? '성공' : '실패'}
              </Badge>
              <pre className="mt-2 p-4 bg-muted rounded-md overflow-auto text-sm">
                {JSON.stringify(brandResult, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 브랜드 ID로 SPU 정보 조회 테스트 */}
      <Card>
        <CardHeader>
          <CardTitle>2. 브랜드 ID로 SPU 정보 조회</CardTitle>
          <CardDescription>
            엔드포인트: /dop/api/v1/pop/api/v1/intl-commodity/intl/spu/spu-basic-info/by-brandId
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="spuBrandIds">브랜드 ID (쉼표로 구분, 최대 20개)</Label>
              <div className="flex gap-2">
                <Input
                  id="spuBrandIds"
                  value={spuBrandIds}
                  onChange={(e) => setSpuBrandIds(e.target.value)}
                  placeholder="2"
                  className="flex-1"
                />
                {brandNames.length > 0 && (
                  <Select
                    value={selectedBrandName}
                    onValueChange={async (value) => {
                      setSelectedBrandName(value);
                      if (value) {
                        // 브랜드 ID 자동 조회 시도
                        setIsLoading((prev) => ({ ...prev, brandIdLookup: true }));
                        const brandId = await findBrandIdByName(value);
                        if (brandId) {
                          setSpuBrandIds(brandId.toString());
                        }
                        setIsLoading((prev) => ({ ...prev, brandIdLookup: false }));
                      }
                    }}
                  >
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="브랜드 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">전체</SelectItem>
                      {brandNames.map((brand) => (
                        <SelectItem key={brand} value={brand}>
                          {brand}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
            <div>
              <Label htmlFor="spuPageNum">페이지 번호 (필수)</Label>
              <Input
                id="spuPageNum"
                type="number"
                value={spuPageNum}
                onChange={(e) => setSpuPageNum(e.target.value)}
                placeholder="1"
              />
            </div>
            <div>
              <Label htmlFor="spuRegion">지역 (선택)</Label>
              <Input
                id="spuRegion"
                value={spuRegion}
                onChange={(e) => setSpuRegion(e.target.value)}
                placeholder="US"
              />
            </div>
            <div>
              <Label htmlFor="spuLanguage">언어 (선택)</Label>
              <Input
                id="spuLanguage"
                value={spuLanguage}
                onChange={(e) => setSpuLanguage(e.target.value)}
                placeholder="en"
              />
            </div>
            <div>
              <Label htmlFor="spuPageSize">페이지 크기 (선택, 최대 100)</Label>
              <Input
                id="spuPageSize"
                type="number"
                value={spuPageSize}
                onChange={(e) => setSpuPageSize(e.target.value)}
                placeholder="20"
              />
            </div>
          </div>
          <Button
            onClick={handleSpuTest}
            disabled={isLoading.spu}
          >
            {isLoading.spu ? '테스트 중...' : '테스트 실행'}
          </Button>
          
          {spuResult && (
            <div className="mt-4">
              <Badge variant={spuResult.success ? 'default' : 'destructive'}>
                {spuResult.success ? '성공' : '실패'}
              </Badge>
              {spuResult.success && spuResult.data && (
                <div className="mt-2 space-y-2">
                  <div className="text-sm">
                    <strong>페이지네이션:</strong> 페이지 {spuResult.data.pageNum} / {spuResult.data.pages} 
                    (전체 {spuResult.data.total}개, 페이지당 {spuResult.data.pageSize}개)
                  </div>
                  <div className="text-sm">
                    <strong>SPU 개수:</strong> {spuResult.data.spus.length}개
                  </div>
                </div>
              )}
              <pre className="mt-2 p-4 bg-muted rounded-md overflow-auto text-sm">
                {JSON.stringify(spuResult, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 품번으로 SKU/SPU 정보 조회 테스트 */}
      <Card>
        <CardHeader>
          <CardTitle>3. 품번으로 SKU/SPU 정보 조회</CardTitle>
          <CardDescription>
            엔드포인트: /dop/api/v1/pop/api/v1/intl-commodity/intl/sku/sku-basic-info/by-article-number
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="articleNumber">품번 (필수)</Label>
              <div className="flex gap-2">
                <Input
                  id="articleNumber"
                  value={articleNumber}
                  onChange={(e) => setArticleNumber(e.target.value)}
                  placeholder="363663-02"
                  className="flex-1"
                />
                {articleNumbers.length > 0 && (
                  <Select
                    value={selectedArticleNumber}
                    onValueChange={(value) => {
                      setSelectedArticleNumber(value);
                      setArticleNumber(value);
                    }}
                  >
                    <SelectTrigger className="w-[250px]">
                      <SelectValue placeholder="품번 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">직접 입력</SelectItem>
                      {articleNumbers.slice(0, 100).map((item) => (
                        <SelectItem key={item.sku} value={item.sku}>
                          {item.sku} {item.productName ? `(${item.productName.substring(0, 20)}...)` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              {selectedBrandName && (
                <p className="text-xs text-muted-foreground mt-1">
                  {selectedBrandName} 브랜드의 품번만 표시됩니다
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="skuRegion">지역 (필수)</Label>
              <Input
                id="skuRegion"
                value={skuRegion}
                onChange={(e) => setSkuRegion(e.target.value)}
                placeholder="US"
              />
            </div>
            <div>
              <Label htmlFor="skuSellerStatusEnable">sellerStatusEnable (선택, true/false)</Label>
              <Input
                id="skuSellerStatusEnable"
                value={skuSellerStatusEnable}
                onChange={(e) => setSkuSellerStatusEnable(e.target.value)}
                placeholder="false"
              />
            </div>
            <div>
              <Label htmlFor="skuBuyStatusEnable">buyStatusEnable (선택, true/false)</Label>
              <Input
                id="skuBuyStatusEnable"
                value={skuBuyStatusEnable}
                onChange={(e) => setSkuBuyStatusEnable(e.target.value)}
                placeholder="false"
              />
            </div>
            <div>
              <Label htmlFor="skuLanguage">언어 (선택)</Label>
              <Input
                id="skuLanguage"
                value={skuLanguage}
                onChange={(e) => setSkuLanguage(e.target.value)}
                placeholder="en"
              />
            </div>
            <div>
              <Label htmlFor="skuSellerId">sellerId (선택)</Label>
              <Input
                id="skuSellerId"
                type="number"
                value={skuSellerId}
                onChange={(e) => setSkuSellerId(e.target.value)}
                placeholder="10002375"
              />
            </div>
          </div>
          <Button
            onClick={handleSkuTest}
            disabled={isLoading.sku}
          >
            {isLoading.sku ? '테스트 중...' : '테스트 실행'}
          </Button>
          
          {skuResult && (
            <div className="mt-4 space-y-4">
              <Badge variant={skuResult.success ? 'default' : 'destructive'}>
                {skuResult.success ? '성공' : '실패'}
              </Badge>
              
              {skuResult.success && skuResult.data && (
                <div className="space-y-4">
                  {skuResult.data.map((item, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3">
                      <div className="font-semibold">항목 {index + 1}</div>
                      
                      {/* SPU 정보 */}
                      {item.spuInfo && (
                        <div className="space-y-2">
                          <div className="text-sm font-medium">SPU 정보:</div>
                          <div className="text-sm space-y-1 pl-4">
                            <div>품번: {item.spuInfo.articleNumber || 'N/A'}</div>
                            <div>상품명: {item.spuInfo.title || 'N/A'}</div>
                            <div>브랜드: {item.spuInfo.brandName || 'N/A'}</div>
                            <div>카테고리: {item.spuInfo.categoryName || 'N/A'}</div>
                            <div>전역 SPU ID: {item.globalSpuId || 'N/A'}</div>
                          </div>
                        </div>
                      )}
                      
                      {/* SKU 정보 목록 */}
                      {item.skuInfoList && item.skuInfoList.length > 0 && (
                        <div className="space-y-3">
                          <div className="text-sm font-medium">SKU 정보 ({item.skuInfoList.length}개):</div>
                          {item.skuInfoList.map((skuInfo, skuIndex) => {
                            const { color, size, sizeInfos } = extractColorAndSize(skuInfo);
                            return (
                              <div key={skuIndex} className="border rounded p-3 space-y-2 bg-muted/50">
                                <div className="text-sm space-y-1">
                                  <div>전역 SKU ID: {skuInfo.globalSkuId || 'N/A'}</div>
                                  <div>컬러: <Badge variant="outline">{color}</Badge></div>
                                  <div>사이즈: <Badge variant="outline">{size}</Badge></div>
                                  {sizeInfos.length > 0 && (
                                    <div className="mt-2">
                                      <div className="text-xs font-medium mb-1">사이즈 변환 정보:</div>
                                      <div className="flex flex-wrap gap-1">
                                        {sizeInfos.map((sizeInfo, siIndex) => (
                                          <Badge key={siIndex} variant="secondary" className="text-xs">
                                            {sizeInfo.sizeKey}: {sizeInfo.value}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              
              {/* 전체 응답 JSON */}
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium">전체 응답 JSON 보기</summary>
                <pre className="mt-2 p-4 bg-muted rounded-md overflow-auto text-xs">
                  {JSON.stringify(skuResult, null, 2)}
                </pre>
              </details>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 최저가 추천 테스트 */}
      <Card>
        <CardHeader>
          <CardTitle>4. 최저가 추천 API</CardTitle>
          <CardDescription>
            엔드포인트: /recommend-bid/price
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="globalSkuId">전역 SKU ID</Label>
            <Input
              id="globalSkuId"
              value={globalSkuId}
              onChange={(e) => setGlobalSkuId(e.target.value)}
              placeholder="12000002020"
            />
          </div>
          <Button
            onClick={handleRecommendationsTest}
            disabled={isLoading.recommendations}
          >
            {isLoading.recommendations ? '테스트 중...' : '테스트 실행'}
          </Button>
          
          {recommendationsResult && (
            <div className="mt-4">
              <Badge variant={recommendationsResult.success ? 'default' : 'destructive'}>
                {recommendationsResult.success ? '성공' : '실패'}
              </Badge>
              <pre className="mt-2 p-4 bg-muted rounded-md overflow-auto text-sm">
                {JSON.stringify(recommendationsResult, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

