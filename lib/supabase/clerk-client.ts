"use client";

import { createClient } from "@supabase/supabase-js";
import { useAuth } from "@clerk/nextjs";
import { useMemo } from "react";

/**
 * Clerk + Supabase 네이티브 통합 클라이언트 (Client Component용)
 *
 * 2025년 4월부터 권장되는 방식:
 * - JWT 템플릿 불필요
 * - useAuth().getToken()으로 현재 세션 토큰 사용
 * - React Hook으로 제공되어 Client Component에서 사용
 *
 * @example
 * ```tsx
 * 'use client';
 *
 * import { useClerkSupabaseClient } from '@/lib/supabase/clerk-client';
 *
 * export default function MyComponent() {
 *   const supabase = useClerkSupabaseClient();
 *
 *   async function fetchData() {
 *     const { data } = await supabase.from('table').select('*');
 *     return data;
 *   }
 *
 *   return <div>...</div>;
 * }
 * ```
 */
export function useClerkSupabaseClient() {
  const { getToken } = useAuth();

  const supabase = useMemo(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    return createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          // Supabase Storage가 Clerk JWT를 올바르게 처리하도록 설정
          "X-Client-Info": "supabase-js-web",
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      async accessToken() {
        // Clerk 기본 토큰 사용
        // Supabase Storage는 Clerk JWT를 직접 처리할 수 없으므로
        // 서버 사이드 API 라우트를 통해 처리하는 것을 권장
        try {
          return await getToken() ?? null;
        } catch (error) {
          console.error("Failed to get Clerk token:", error);
          return null;
        }
      },
    });
  }, [getToken]);

  return supabase;
}
