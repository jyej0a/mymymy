/**
 * @file loading-spinner.tsx
 * @description 로딩 스피너 컴포넌트
 *
 * 데이터 로딩 중 표시할 스피너 컴포넌트입니다.
 * PRD.md의 7.1 디자인 원칙 - 빠른 로딩 섹션을 참고합니다.
 *
 * 주요 기능:
 * 1. 회전 애니메이션 스피너
 * 2. 크기 조절 가능 (sm, md, lg)
 * 3. 텍스트 옵션 지원
 *
 * @dependencies
 * - lucide-react: Loader2 아이콘
 * - @/lib/utils: cn 함수
 */

"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  /** 스피너 크기 (기본값: md) */
  size?: "sm" | "md" | "lg";
  /** 스피너 색상 클래스 (기본값: text-primary) */
  className?: string;
  /** 텍스트 표시 여부 */
  showText?: boolean;
  /** 텍스트 내용 (기본값: "로딩 중...") */
  text?: string;
  /** 전체 컨테이너 클래스 */
  containerClassName?: string;
}

const sizeMap = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
};

export function LoadingSpinner({
  size = "md",
  className,
  showText = false,
  text = "로딩 중...",
  containerClassName,
}: LoadingSpinnerProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2",
        containerClassName
      )}
    >
      <Loader2
        className={cn(
          "animate-spin text-primary",
          sizeMap[size],
          className
        )}
      />
      {showText && (
        <span className="text-sm text-muted-foreground">{text}</span>
      )}
    </div>
  );
}

