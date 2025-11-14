/**
 * @file app/page.tsx
 * @description 메인 페이지 - SourcingHub
 *
 * 포이즌 상품 검색, 네이버 최저가 비교, 입찰 기능을 제공하는 메인 페이지입니다.
 * PRD.md의 4.1 메인 화면 구성을 참고합니다.
 *
 * 주요 기능:
 * 1. 품번/브랜드명 검색
 * 2. 브랜드 및 가격대 필터
 * 3. 포이즌 상품 테이블 (체크박스 선택, 정렬, 페이지네이션)
 * 4. 네이버 최저가 비교 패널
 * 5. 가격 비교 및 마진 계산
 *
 * @dependencies
 * - @/components/search-bar: 검색바 컴포넌트
 * - @/components/filters: 필터 컴포넌트
 * - @/components/poizon-product-table: 포이즌 상품 테이블
 * - @/components/naver-price-panel: 네이버 최저가 패널
 * - @/types/poizon: PoizonProduct, SearchType
 * - @/types/naver: NaverSearchResult
 * - @/types/price-comparison: PriceComparison
 * - @/types/filters: FilterOptions
 * - @/lib/utils/price-comparison: calculatePriceComparison
 * - @/lib/exchange-rate/client: getCNYToKRWRate
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { SearchBar } from "@/components/search-bar";
import { Filters } from "@/components/filters";
import { PoizonProductTable } from "@/components/poizon-product-table";
import { NaverPricePanel } from "@/components/naver-price-panel";
import { Button } from "@/components/ui/button";
import { PoizonProduct, SearchType } from "@/types/poizon";
import { NaverSearchResult } from "@/types/naver";
import { PriceComparison } from "@/types/price-comparison";
import { FilterOptions } from "@/types/filters";
import { calculatePriceComparison } from "@/lib/utils/price-comparison";
import { getCNYToKRWRate } from "@/lib/exchange-rate/client";

export default function Home() {
  // 검색 상태
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchType, setSearchType] = useState<SearchType>("sku");
  const [isSearching, setIsSearching] = useState(false);

  // 필터 상태
  const [filters, setFilters] = useState<FilterOptions>({
    brands: [],
    minPrice: undefined,
    maxPrice: undefined,
  });

  // 상품 데이터
  const [products, setProducts] = useState<PoizonProduct[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<PoizonProduct[]>([]);

  // 네이버 검색 결과
  const [naverResults, setNaverResults] = useState<
    Map<string, NaverSearchResult>
  >(new Map());
  const [isLoadingNaver, setIsLoadingNaver] = useState(false);

  // 환율
  const [exchangeRate, setExchangeRate] = useState<number>(200);

  // 가격 비교 결과
  const [priceComparisons, setPriceComparisons] = useState<
    Map<string, PriceComparison>
  >(new Map());

  // 환율 로드
  useEffect(() => {
    const loadExchangeRate = async () => {
      try {
        const rate = await getCNYToKRWRate();
        setExchangeRate(rate);
      } catch (error) {
        console.error("Failed to load exchange rate:", error);
        // 기본값 사용
      }
    };
    loadExchangeRate();
  }, []);

  // 검색 실행
  const handleSearch = useCallback(
    async (query: string, type: SearchType) => {
      setSearchQuery(query);
      setSearchType(type);
      setIsSearching(true);

      try {
        // TODO: Poizon API 연동
        // const result = await searchPoizonProducts(query, type);
        // setProducts(result.products);

        // 임시: 빈 결과
        setProducts([]);
      } catch (error) {
        console.error("Search error:", error);
        setProducts([]);
      } finally {
        setIsSearching(false);
      }
    },
    []
  );

  // 필터 변경
  const handleFilterChange = useCallback((newFilters: FilterOptions) => {
    setFilters(newFilters);
    // TODO: 필터 적용 로직
  }, []);

  // 상품 선택 변경
  const handleSelectionChange = useCallback(
    (newSelected: PoizonProduct[]) => {
      setSelectedProducts(newSelected);

      // 선택된 상품이 하나일 때만 네이버 검색 실행
      if (newSelected.length === 1) {
        const product = newSelected[0];
        handleNaverSearch(product);
      } else {
        // 여러 개 선택되거나 선택 해제된 경우 네이버 결과 초기화
        setNaverResults(new Map());
        setPriceComparisons(new Map());
      }
    },
    []
  );

  // 네이버 검색 실행
  const handleNaverSearch = useCallback(
    async (product: PoizonProduct) => {
      setIsLoadingNaver(true);

      try {
        // TODO: Naver API 연동
        // const result = await searchNaverProducts(product.sku);
        // setNaverResults((prev) => {
        //   const newMap = new Map(prev);
        //   newMap.set(product.sku, result);
        //   return newMap;
        // });

        // 임시: 빈 결과
        const tempResult: NaverSearchResult = {
          sku: product.sku,
          products: [],
          lowestPrice: 0,
        };
        setNaverResults((prev) => {
          const newMap = new Map(prev);
          newMap.set(product.sku, tempResult);
          return newMap;
        });

        // 가격 비교 계산
        if (tempResult.lowestPrice > 0) {
          const comparison = calculatePriceComparison(
            product.lowestBidPrice,
            tempResult.lowestPrice,
            exchangeRate,
            product.sku
          );
          setPriceComparisons((prev) => {
            const newMap = new Map(prev);
            newMap.set(product.sku, comparison);
            return newMap;
          });
        }
      } catch (error) {
        console.error("Naver search error:", error);
      } finally {
        setIsLoadingNaver(false);
      }
    },
    [exchangeRate]
  );

  // 선택된 상품 (첫 번째만)
  const selectedProduct =
    selectedProducts.length === 1 ? selectedProducts[0] : null;

  // 네이버 검색 결과
  const naverResult = selectedProduct
    ? naverResults.get(selectedProduct.sku) || null
    : null;

  // 가격 비교 결과
  const priceComparison = selectedProduct
    ? priceComparisons.get(selectedProduct.sku) || null
    : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* 검색바 */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">상품 검색</h1>
          <SearchBar
            onSearch={handleSearch}
            initialQuery={searchQuery}
            initialSearchType={searchType}
            isLoading={isSearching}
          />
        </div>

        {/* 필터 */}
        <Filters
          onFilterChange={handleFilterChange}
          initialFilters={filters}
        />

        {/* 포이즌 상품 테이블 */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">포이즌 상품 데이터</h2>
            {products.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {products.length}개 검색됨
              </p>
            )}
          </div>
          <PoizonProductTable
            products={products}
            selectedProducts={selectedProducts}
            onSelectionChange={handleSelectionChange}
            isLoading={isSearching}
          />
        </div>

        {/* 선택된 상품으로 네이버 검색 버튼 */}
        {selectedProducts.length > 0 && (
          <div className="flex items-center justify-center">
            <Button
              onClick={() => {
                if (selectedProducts.length === 1) {
                  handleNaverSearch(selectedProducts[0]);
                }
              }}
              disabled={isLoadingNaver || selectedProducts.length !== 1}
              size="lg"
            >
              {isLoadingNaver
                ? "네이버 최저가 검색 중..."
                : `선택한 품번으로 네이버 최저가 검색 (${
                    selectedProducts.length
                  }개 선택됨)`}
            </Button>
          </div>
        )}

        {/* 네이버 최저가 패널 */}
        {selectedProduct && (
          <NaverPricePanel
            selectedProduct={selectedProduct}
            naverResult={naverResult}
            priceComparison={priceComparison}
            isLoading={isLoadingNaver}
            exchangeRate={exchangeRate}
          />
        )}

        {/* 입찰 기능 (Phase 1 - MVP에 포함) */}
        {selectedProduct && priceComparison && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">입찰 기능</h2>
            <div className="p-4 border rounded-lg bg-card">
              <p className="text-sm text-muted-foreground mb-4">
                입찰 기능은 Poizon API 연동 후 구현됩니다.
              </p>
              <Button disabled size="lg">
                포이즌에서 입찰하기 (입찰가: ¥
                {selectedProduct.lowestBidPrice}, 수량: 1)
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
