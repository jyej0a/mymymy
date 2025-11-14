/**
 * @file filters.tsx
 * @description 필터 컴포넌트
 *
 * 브랜드 및 가격대 필터를 제공하는 컴포넌트입니다.
 * PRD.md의 4.1 메인 화면 구성 - 필터 섹션을 참고합니다.
 *
 * 주요 기능:
 * 1. 브랜드 필터 (체크박스 그룹)
 * 2. 가격대 필터 (최소/최대 가격 입력)
 * 3. 필터 초기화 버튼
 * 4. 필터 적용 콜백
 *
 * @dependencies
 * - @/components/ui/checkbox: 브랜드 체크박스
 * - @/components/ui/input: 가격 입력 필드
 * - @/components/ui/button: 초기화 버튼
 * - @/types/filters: FilterOptions 타입
 * - lucide-react: 아이콘
 */

"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FilterOptions, DEFAULT_FILTER_OPTIONS } from "@/types/filters";

interface FiltersProps {
  /** 필터 변경 콜백 함수 */
  onFilterChange: (filters: FilterOptions) => void;
  /** 사용 가능한 브랜드 목록 (선택사항, 없으면 기본 브랜드 사용) */
  availableBrands?: string[];
  /** 초기 필터 옵션 (선택사항) */
  initialFilters?: FilterOptions;
}

/**
 * 기본 브랜드 목록
 * PRD.md의 Wireframe 참고: [전체] [나이키] [조던] [아디다스]
 */
const DEFAULT_BRANDS = ["나이키", "조던", "아디다스", "뉴발란스", "컨버스"];

export function Filters({
  onFilterChange,
  availableBrands = DEFAULT_BRANDS,
  initialFilters = DEFAULT_FILTER_OPTIONS,
}: FiltersProps) {
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialFilters.brands || []
  );
  const [minPrice, setMinPrice] = useState<string>(
    initialFilters.minPrice?.toString() || ""
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    initialFilters.maxPrice?.toString() || ""
  );

  // 필터 변경 시 콜백 호출
  useEffect(() => {
    const filters: FilterOptions = {
      brands: selectedBrands,
      minPrice: minPrice ? Number.parseInt(minPrice, 10) : undefined,
      maxPrice: maxPrice ? Number.parseInt(maxPrice, 10) : undefined,
    };
    onFilterChange(filters);
  }, [selectedBrands, minPrice, maxPrice, onFilterChange]);

  const handleBrandToggle = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand)
        ? prev.filter((b) => b !== brand)
        : [...prev, brand]
    );
  };

  const handleReset = () => {
    setSelectedBrands([]);
    setMinPrice("");
    setMaxPrice("");
  };

  const hasActiveFilters =
    selectedBrands.length > 0 || minPrice !== "" || maxPrice !== "";

  return (
    <div className="flex flex-col gap-4 p-4 border rounded-lg bg-card">
      {/* 필터 헤더 */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">필터</h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-8 text-xs"
          >
            <X className="size-3 mr-1" />
            초기화
          </Button>
        )}
      </div>

      {/* 브랜드 필터 */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">브랜드</Label>
        <div className="flex flex-wrap gap-3">
          {availableBrands.map((brand) => (
            <div key={brand} className="flex items-center space-x-2">
              <Checkbox
                id={`brand-${brand}`}
                checked={selectedBrands.includes(brand)}
                onCheckedChange={() => handleBrandToggle(brand)}
              />
              <Label
                htmlFor={`brand-${brand}`}
                className="text-sm font-normal cursor-pointer"
              >
                {brand}
              </Label>
            </div>
          ))}
        </div>
        {selectedBrands.length === 0 && (
          <p className="text-xs text-muted-foreground">
            전체 브랜드 표시 (선택 없음)
          </p>
        )}
      </div>

      {/* 가격대 필터 */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">가격대 (KRW)</Label>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <Input
              type="number"
              placeholder="최소 가격"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              min="0"
              className="w-full"
              aria-label="최소 가격"
            />
          </div>
          <span className="text-muted-foreground">-</span>
          <div className="flex-1">
            <Input
              type="number"
              placeholder="최대 가격"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              min="0"
              className="w-full"
              aria-label="최대 가격"
            />
          </div>
        </div>
        {minPrice === "" && maxPrice === "" && (
          <p className="text-xs text-muted-foreground">
            전체 가격대 표시 (입력 없음)
          </p>
        )}
      </div>
    </div>
  );
}

