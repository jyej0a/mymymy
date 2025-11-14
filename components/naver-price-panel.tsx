/**
 * @file naver-price-panel.tsx
 * @description 네이버 최저가 패널 컴포넌트
 *
 * 선택된 포이즌 상품과 네이버 쇼핑 최저가를 비교하여 표시하는 패널입니다.
 * PRD.md의 4.2 주요 화면 요소 - 네이버 최저가 패널 섹션을 참고합니다.
 *
 * 주요 기능:
 * 1. 포이즌 최저가 vs 네이버 최저가 비교
 * 2. 예상 마진 및 마진율 계산
 * 3. 마진율 색상 코딩 (빨강 < 10%, 노랑 10-20%, 초록 > 20%)
 * 4. 네이버 판매처 Top 5 리스트
 * 5. 가격 비교 바 차트
 *
 * @dependencies
 * - @/components/ui/card: 카드 컴포넌트
 * - @/components/ui/badge: 배지 컴포넌트
 * - @/components/ui/button: 버튼
 * - @/types/poizon: PoizonProduct 타입
 * - @/types/naver: NaverSearchResult 타입
 * - @/types/price-comparison: PriceComparison, getMarginColorClass 타입
 * - lucide-react: 아이콘
 */

"use client";

import { ExternalLink, TrendingUp, TrendingDown } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PoizonProduct } from "@/types/poizon";
import { NaverSearchResult } from "@/types/naver";
import { PriceComparison, getMarginColorClass } from "@/types/price-comparison";

interface NaverPricePanelProps {
  /** 선택된 포이즌 상품 */
  selectedProduct: PoizonProduct | null;
  /** 네이버 검색 결과 */
  naverResult: NaverSearchResult | null;
  /** 가격 비교 결과 */
  priceComparison: PriceComparison | null;
  /** 로딩 상태 */
  isLoading?: boolean;
  /** 환율 (CNY → KRW) */
  exchangeRate?: number;
}

/**
 * 가격을 KRW 형식으로 포맷팅
 */
function formatKRW(price: number): string {
  return `₩${price.toLocaleString()}`;
}

/**
 * 가격을 CNY 형식으로 포맷팅
 */
function formatCNY(price: number): string {
  return `¥${price.toLocaleString()}`;
}

/**
 * 가격 비교 바 차트 컴포넌트
 */
function PriceComparisonBar({
  poizonPriceKRW,
  naverPrice,
}: {
  poizonPriceKRW: number;
  naverPrice: number;
}) {
  const maxPrice = Math.max(poizonPriceKRW, naverPrice);
  const poizonPercentage = (poizonPriceKRW / maxPrice) * 100;
  const naverPercentage = (naverPrice / maxPrice) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">포이즌</span>
        <span className="font-medium">{formatKRW(poizonPriceKRW)}</span>
      </div>
      <div className="relative h-4 bg-muted rounded-full overflow-hidden">
        <div
          className="absolute left-0 top-0 h-full bg-blue-500"
          style={{ width: `${poizonPercentage}%` }}
        />
        <div
          className="absolute right-0 top-0 h-full bg-green-500"
          style={{ width: `${naverPercentage}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">네이버</span>
        <span className="font-medium">{formatKRW(naverPrice)}</span>
      </div>
    </div>
  );
}

export function NaverPricePanel({
  selectedProduct,
  naverResult,
  priceComparison,
  isLoading = false,
  exchangeRate = 200,
}: NaverPricePanelProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>네이버 쇼핑 최저가 비교</CardTitle>
          {selectedProduct && (
            <CardDescription>
              품번: {selectedProduct.sku} ({selectedProduct.productName})
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 가격 비교 정보 스켈레톤 */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-3 w-28" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-6 w-32" />
              </div>
            </div>
            {/* 가격 비교 바 스켈레톤 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-4 w-full rounded-full" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            {/* 예상 마진 스켈레톤 */}
            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-8 w-32" />
                </div>
                <div className="space-y-2 text-right">
                  <Skeleton className="h-4 w-16 ml-auto" />
                  <Skeleton className="h-8 w-20 ml-auto" />
                </div>
              </div>
            </div>
          </div>
          {/* 판매처 Top 5 스켈레톤 */}
          <div className="space-y-3">
            <Skeleton className="h-5 w-32" />
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <Skeleton className="h-5 w-8 shrink-0" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-8 w-8" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* 환율 정보 스켈레톤 */}
          <div className="border-t pt-4">
            <Skeleton className="h-3 w-40" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!selectedProduct) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>네이버 쇼핑 최저가 비교</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <p className="text-muted-foreground">
              상품을 선택하면 네이버 최저가를 비교할 수 있습니다.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!naverResult || !priceComparison) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>네이버 쇼핑 최저가 비교</CardTitle>
          <CardDescription>
            품번: {selectedProduct.sku} ({selectedProduct.productName})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <p className="text-muted-foreground">
              네이버 쇼핑 검색 결과가 없습니다.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const poizonPriceKRW = priceComparison.poizonPriceKRW;
  const naverLowestPrice = priceComparison.naverLowestPrice;
  const profitMargin = priceComparison.profitMargin;
  const profitRate = priceComparison.profitRate;
  const marginColorClass = getMarginColorClass(profitRate);

  return (
    <Card>
      <CardHeader>
        <CardTitle>네이버 쇼핑 최저가 비교</CardTitle>
        <CardDescription>
          품번: {selectedProduct.sku} ({selectedProduct.productName})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 가격 비교 정보 */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">포이즌 최저가</p>
              <p className="text-lg font-semibold">
                {formatCNY(priceComparison.poizonPrice)}
              </p>
              <p className="text-xs text-muted-foreground">
                (약 {formatKRW(poizonPriceKRW)})
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">네이버 최저가</p>
              <p className="text-lg font-semibold">
                {formatKRW(naverLowestPrice)}
              </p>
            </div>
          </div>

          {/* 가격 비교 바 차트 */}
          <PriceComparisonBar
            poizonPriceKRW={poizonPriceKRW}
            naverPrice={naverLowestPrice}
          />

          {/* 예상 마진 */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">예상 마진</p>
              <p className={`text-2xl font-bold ${marginColorClass}`}>
                {formatKRW(profitMargin)}
              </p>
            </div>
            <div className="text-right space-y-1">
              <p className="text-sm text-muted-foreground">마진율</p>
              <p className={`text-2xl font-bold ${marginColorClass}`}>
                {profitRate.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* 마진율 추천 배지 */}
          {priceComparison.recommended && (
            <div className="flex items-center gap-2">
              <Badge variant="default" className="bg-green-600">
                <TrendingUp className="size-3 mr-1" />
                추천 상품
              </Badge>
              <span className="text-sm text-muted-foreground">
                마진율이 충분합니다
              </span>
            </div>
          )}
          {!priceComparison.recommended && profitRate < 10 && (
            <div className="flex items-center gap-2">
              <Badge variant="destructive">
                <TrendingDown className="size-3 mr-1" />
                저마진
              </Badge>
              <span className="text-sm text-muted-foreground">
                마진율이 낮습니다
              </span>
            </div>
          )}
        </div>

        {/* 네이버 판매처 Top 5 */}
        {naverResult.products.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">네이버 판매처 Top 5</h4>
            <div className="space-y-2">
              {naverResult.products.slice(0, 5).map((product, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Badge variant="outline" className="shrink-0">
                      {product.rank}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {product.shopName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {product.title}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <p className="text-sm font-semibold">
                      {formatKRW(product.price)}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="h-8"
                    >
                      <a
                        href={product.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${product.shopName} 상품 보기`}
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 환율 정보 */}
        <div className="text-xs text-muted-foreground border-t pt-4">
          환율: 1 CNY = {exchangeRate.toLocaleString()} KRW
        </div>
      </CardContent>
    </Card>
  );
}

