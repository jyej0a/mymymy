/**
 * @file poizon-product-table.tsx
 * @description 포이즌 상품 테이블 컴포넌트
 *
 * 포이즌 상품 목록을 테이블 형태로 표시하는 컴포넌트입니다.
 * PRD.md의 4.2 주요 화면 요소 - 포이즌 데이터 테이블 섹션을 참고합니다.
 *
 * 주요 기능:
 * 1. 체크박스 선택 (개별/전체 선택/해제)
 * 2. 이미지 썸네일 (60x60px)
 * 3. 정렬 기능 (가격, 판매량)
 * 4. 페이지네이션 (20개/페이지)
 * 5. 상품명 hover 시 전체 이름 표시
 *
 * @dependencies
 * - @/components/ui/table: 테이블 컴포넌트
 * - @/components/ui/checkbox: 체크박스
 * - @/components/ui/button: 정렬 버튼
 * - @/types/poizon: PoizonProduct 타입
 * - @/types/table: SortOptions, PaginationOptions 타입
 * - next/image: 이미지 최적화
 * - lucide-react: 아이콘
 */

"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { ArrowUpDown, ArrowUp, ArrowDown, Eye } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PoizonProduct } from "@/types/poizon";
import { SortOptions, SortField, SortDirection } from "@/types/table";

interface PoizonProductTableProps {
  /** 상품 목록 */
  products: PoizonProduct[];
  /** 선택된 상품 목록 */
  selectedProducts: PoizonProduct[];
  /** 선택 변경 콜백 */
  onSelectionChange: (products: PoizonProduct[]) => void;
  /** 페이지당 항목 수 (기본값: 20) */
  pageSize?: number;
  /** 상세보기 클릭 콜백 (선택사항) */
  onViewDetail?: (product: PoizonProduct) => void;
  /** 로딩 상태 */
  isLoading?: boolean;
}

/**
 * 판매량을 K 단위로 포맷팅
 */
function formatSalesVolume(volume: number): string {
  if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}k`;
  }
  return volume.toString();
}

/**
 * 가격을 CNY 형식으로 포맷팅
 */
function formatPrice(price: number, currency: string = "CNY"): string {
  return `${currency} ${price.toLocaleString()}`;
}

export function PoizonProductTable({
  products,
  selectedProducts,
  onSelectionChange,
  pageSize = 20,
  onViewDetail,
  isLoading = false,
}: PoizonProductTableProps) {
  const [sortOptions, setSortOptions] = useState<SortOptions>({
    field: "price",
    direction: "asc",
  });
  const [currentPage, setCurrentPage] = useState(1);

  // 정렬된 상품 목록
  const sortedProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      let aValue: number;
      let bValue: number;

      if (sortOptions.field === "price") {
        aValue = a.lowestBidPrice;
        bValue = b.lowestBidPrice;
      } else {
        // salesVolume
        aValue = a.salesVolume;
        bValue = b.salesVolume;
      }

      if (sortOptions.direction === "asc") {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    });

    return sorted;
  }, [products, sortOptions]);

  // 페이지네이션된 상품 목록
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return sortedProducts.slice(startIndex, endIndex);
  }, [sortedProducts, currentPage, pageSize]);

  // 전체 페이지 수
  const totalPages = Math.ceil(sortedProducts.length / pageSize);

  // 전체 선택/해제
  const allSelected =
    paginatedProducts.length > 0 &&
    paginatedProducts.every((product) =>
      selectedProducts.some((selected) => selected.sku === product.sku)
    );
  const someSelected =
    paginatedProducts.some((product) =>
      selectedProducts.some((selected) => selected.sku === product.sku)
    ) && !allSelected;

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // 현재 페이지의 모든 상품 추가 (중복 제거)
      const newSelected = [
        ...selectedProducts,
        ...paginatedProducts.filter(
          (product) =>
            !selectedProducts.some((selected) => selected.sku === product.sku)
        ),
      ];
      onSelectionChange(newSelected);
    } else {
      // 현재 페이지의 모든 상품 제거
      const newSelected = selectedProducts.filter(
        (selected) =>
          !paginatedProducts.some((product) => product.sku === selected.sku)
      );
      onSelectionChange(newSelected);
    }
  };

  const handleSelectProduct = (product: PoizonProduct, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedProducts, product]);
    } else {
      onSelectionChange(
        selectedProducts.filter((p) => p.sku !== product.sku)
      );
    }
  };

  const handleSort = (field: SortField) => {
    setSortOptions((prev) => ({
      field,
      direction:
        prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    }));
    setCurrentPage(1); // 정렬 시 첫 페이지로
  };

  const getSortIcon = (field: SortField) => {
    if (sortOptions.field !== field) {
      return <ArrowUpDown className="ml-1 size-4" />;
    }
    return sortOptions.direction === "asc" ? (
      <ArrowUp className="ml-1 size-4" />
    ) : (
      <ArrowDown className="ml-1 size-4" />
    );
  };

  const isProductSelected = (product: PoizonProduct) =>
    selectedProducts.some((p) => p.sku === product.sku);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {/* 테이블 스켈레톤 */}
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Skeleton className="h-4 w-4" />
                </TableHead>
                <TableHead className="w-16">이미지</TableHead>
                <TableHead>품번</TableHead>
                <TableHead>상품명</TableHead>
                <TableHead className="text-right">최저가</TableHead>
                <TableHead className="text-right">판매량</TableHead>
                {onViewDetail && <TableHead className="w-20">액션</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: pageSize }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Skeleton className="h-4 w-4" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="size-[60px] rounded" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-48" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-4 w-20 ml-auto" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="h-4 w-16 ml-auto" />
                  </TableCell>
                  {onViewDetail && (
                    <TableCell>
                      <Skeleton className="h-8 w-8" />
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {/* 페이지네이션 스켈레톤 */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-32" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-9 w-16" />
          </div>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-muted-foreground">검색 결과가 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 테이블 */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={handleSelectAll}
                  aria-label="전체 선택"
                />
              </TableHead>
              <TableHead className="w-16">이미지</TableHead>
              <TableHead>품번</TableHead>
              <TableHead>상품명</TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("price")}
                  className="h-8 -ml-3"
                >
                  최저가
                  {getSortIcon("price")}
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("salesVolume")}
                  className="h-8 -ml-3"
                >
                  판매량
                  {getSortIcon("salesVolume")}
                </Button>
              </TableHead>
              {onViewDetail && <TableHead className="w-20">액션</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedProducts.map((product) => (
              <TableRow
                key={product.sku}
                data-state={isProductSelected(product) ? "selected" : undefined}
                className={isProductSelected(product) ? "bg-muted/50" : ""}
              >
                <TableCell>
                  <Checkbox
                    checked={isProductSelected(product)}
                    onCheckedChange={(checked) =>
                      handleSelectProduct(product, checked as boolean)
                    }
                    aria-label={`${product.sku} 선택`}
                  />
                </TableCell>
                <TableCell>
                  {product.imageUrl ? (
                    <div className="relative size-[60px] rounded overflow-hidden">
                      <Image
                        src={product.imageUrl}
                        alt={product.productName}
                        fill
                        className="object-cover"
                        sizes="60px"
                      />
                    </div>
                  ) : (
                    <div className="size-[60px] rounded bg-muted flex items-center justify-center">
                      <span className="text-xs text-muted-foreground">
                        이미지 없음
                      </span>
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {product.sku}
                </TableCell>
                <TableCell>
                  <div
                    className="max-w-[200px] truncate"
                    title={product.productName}
                  >
                    {product.productName}
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatPrice(product.lowestBidPrice, product.currency)}
                </TableCell>
                <TableCell className="text-right">
                  {formatSalesVolume(product.salesVolume)}
                </TableCell>
                {onViewDetail && (
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewDetail(product)}
                      className="h-8"
                    >
                      <Eye className="size-4" />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {sortedProducts.length}개 중{" "}
            {(currentPage - 1) * pageSize + 1}-
            {Math.min(currentPage * pageSize, sortedProducts.length)}개 표시
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              이전
            </Button>
            <div className="text-sm">
              {currentPage} / {totalPages}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
            >
              다음
            </Button>
          </div>
        </div>
      )}

      {/* 선택된 상품 수 표시 */}
      {selectedProducts.length > 0 && (
        <div className="text-sm text-muted-foreground">
          {selectedProducts.length}개 상품 선택됨
        </div>
      )}
    </div>
  );
}

