/**
 * @file search-bar.tsx
 * @description 검색바 컴포넌트
 *
 * 품번 또는 브랜드명으로 포이즌 상품을 검색하는 검색바입니다.
 * PRD.md의 4.2 주요 화면 요소 - 검색바 섹션을 참고합니다.
 *
 * 주요 기능:
 * 1. 품번/브랜드명 검색 입력
 * 2. 검색 타입 선택 (품번/브랜드명)
 * 3. Enter 키 지원
 * 4. 검색 버튼
 *
 * @dependencies
 * - @/components/ui/input: 검색 입력 필드
 * - @/components/ui/button: 검색 버튼
 * - @/components/ui/select: 검색 타입 선택
 * - @/types/poizon: SearchType 타입
 * - lucide-react: 아이콘
 */

"use client";

import { useState, KeyboardEvent } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchType } from "@/types/poizon";

interface SearchBarProps {
  /** 검색 실행 콜백 함수 */
  onSearch: (query: string, searchType: SearchType) => void;
  /** 초기 검색어 (선택사항) */
  initialQuery?: string;
  /** 초기 검색 타입 (선택사항) */
  initialSearchType?: SearchType;
  /** 로딩 상태 */
  isLoading?: boolean;
  /** 검색어 placeholder */
  placeholder?: string;
}

export function SearchBar({
  onSearch,
  initialQuery = "",
  initialSearchType = "sku",
  isLoading = false,
  placeholder = "품번 또는 브랜드명 입력 (예: DM9652-100, Nike Dunk)",
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [searchType, setSearchType] = useState<SearchType>(initialSearchType);

  const handleSearch = () => {
    const trimmedQuery = query.trim();
    if (trimmedQuery) {
      onSearch(trimmedQuery, searchType);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 w-full">
      {/* 검색 타입 선택 */}
      <Select
        value={searchType}
        onValueChange={(value: SearchType) => setSearchType(value)}
        disabled={isLoading}
      >
        <SelectTrigger className="w-full sm:w-[140px]">
          <SelectValue placeholder="검색 타입" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sku">품번</SelectItem>
          <SelectItem value="brand">브랜드명</SelectItem>
        </SelectContent>
      </Select>

      {/* 검색 입력 필드 */}
      <div className="flex-1 flex gap-2">
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          className="flex-1"
          aria-label="검색어 입력"
        />

        {/* 검색 버튼 */}
        <Button
          onClick={handleSearch}
          disabled={isLoading || !query.trim()}
          className="shrink-0"
          aria-label="검색 실행"
        >
          <Search className="size-4" />
          <span className="hidden sm:inline">검색</span>
        </Button>
      </div>
    </div>
  );
}

