# SourcingHub 개발 TODO

이 문서는 [PRD.md](./PRD.md)를 기반으로 작성된 개발 작업 체크리스트입니다.

---

## 📋 Phase 1: MVP (4주)

### Week 1: 프로젝트 세팅 및 인증

#### 1.1 프로젝트 초기 설정
- [x] Next.js 15.5.6 프로젝트 생성 및 설정
- [x] TypeScript strict mode 설정
- [x] Tailwind CSS v4 설정 (`app/globals.css`)
- [x] ESLint 설정 확인
- [x] `.env.example` 파일 생성
- [x] `.gitignore` 확인 (`.env` 포함 확인)

#### 1.2 Clerk 인증 설정
- [x] Clerk 계정 생성 및 프로젝트 설정
- [x] Clerk 환경 변수 설정 (`.env`)
  - [x] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
  - [x] `CLERK_SECRET_KEY`
  - [x] `NEXT_PUBLIC_CLERK_SIGN_IN_URL`
  - [x] `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL`
- [x] `middleware.ts` 설정 (인증 라우트 보호)
- [x] `app/layout.tsx`에 `ClerkProvider` 추가
- [x] Clerk 한국어 로컬라이제이션 설정

#### 1.3 Supabase 데이터베이스 설정
- [x] Supabase 프로젝트 생성
- [x] Supabase 환경 변수 설정 (`.env`)
  - [x] `NEXT_PUBLIC_SUPABASE_URL`
  - [x] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [x] `SUPABASE_SERVICE_ROLE_KEY`
- [x] Supabase 클라이언트 설정
  - [x] `lib/supabase/clerk-client.ts` (Client Component용)
  - [x] `lib/supabase/server.ts` (Server Component/Server Action용)
  - [x] `lib/supabase/service-role.ts` (관리자 권한용)
- [x] Clerk-Supabase 사용자 동기화 설정
  - [x] `hooks/use-sync-user.ts` 구현
  - [x] `components/providers/sync-user-provider.tsx` 구현
  - [x] `app/api/sync-user/route.ts` 구현
- [x] Supabase 마이그레이션 파일 생성
  - [x] `supabase/migrations/` 디렉토리 확인
  - [x] 기본 스키마 마이그레이션 (setup_schema.sql, setup_storage.sql)

#### 1.4 Poizon Open Platform API 설정
- [x] Poizon 판매자 계정 등록 (이미 완료)
- [x] Poizon Open Platform 애플리케이션 등록 (이미 완료)
- [x] API Key 및 App Secret 발급 확인
- [x] IP Whitelist 설정 확인
- [x] API Permission Package 신청 및 승인 확인
- [x] Poizon API 환경 변수 설정 (`.env`)
  - [x] `POIZON_APP_KEY`
  - [x] `POIZON_APP_SECRET`
  - [x] `POIZON_API_BASE_URL`
- [x] Poizon API 인증 유틸리티 개발
  - [x] `lib/poizon/auth.ts` - Signature 생성 함수
  - [x] `lib/poizon/client.ts` - API 클라이언트 래퍼
  - [x] Rate Limit 관리 유틸리티 (`lib/poizon/rate-limit.ts`)

#### 1.5 네이버 쇼핑 API 설정
- [x] Naver Developers 계정 생성
- [x] 네이버 쇼핑 API 애플리케이션 등록
- [x] 네이버 API 환경 변수 설정 (`.env`)
  - [x] `NAVER_CLIENT_ID`
  - [x] `NAVER_CLIENT_SECRET`
- [x] 네이버 API 클라이언트 유틸리티 개발
  - [x] `lib/naver/client.ts` - API 클라이언트 래퍼

#### 1.6 환율 API 설정
- [x] exchangerate-api.com 계정 생성 (또는 무료 플랜 확인)
- [x] 환율 API 환경 변수 설정 (`.env`)
  - [x] `EXCHANGE_RATE_API_KEY` (필요시)
- [x] 환율 API 클라이언트 유틸리티 개발
  - [x] `lib/exchange-rate/client.ts` - 환율 조회 함수

#### 1.7 UI 컴포넌트 라이브러리 설정
- [x] shadcn/ui 초기화 (`components.json` 확인)
- [x] 필요한 shadcn/ui 컴포넌트 설치
  - [x] Button
  - [x] Input
  - [x] Table
  - [x] Card
  - [x] Dialog
  - [x] Form
  - [x] Label
  - [x] Checkbox
  - [x] Select
  - [x] Badge
- [x] lucide-react 아이콘 라이브러리 확인

---

### Week 2: Poizon API 연동 및 검증 (우선순위)

#### 2.1 메인 화면 UI 구현
- [x] `app/page.tsx` - 메인 페이지 레이아웃
- [x] 검색바 컴포넌트
  - [x] `components/search-bar.tsx` - 품번/브랜드명 검색 입력
  - [x] Enter 키 지원
  - [x] 검색 버튼
- [x] 필터 컴포넌트
  - [x] `components/filters.tsx` - 브랜드 필터, 가격대 필터
- [x] 포이즌 상품 테이블 컴포넌트
  - [x] `components/poizon-product-table.tsx`
  - [x] 체크박스 선택 기능
  - [x] 이미지 썸네일 (60x60px)
  - [x] 정렬 기능 (가격, 판매량)
  - [x] 페이지네이션 (20개/페이지)
  - [x] 전체 선택/해제 기능
- [x] 네이버 최저가 패널 컴포넌트
  - [x] `components/naver-price-panel.tsx`
  - [x] 가격 비교 카드
  - [x] 마진율 표시 (색상 코딩)
  - [x] 판매처 Top 5 리스트
- [x] 로딩 상태 UI
  - [x] 스켈레톤 UI 컴포넌트
  - [x] 로딩 스피너

#### 2.2 Poizon API 연동
- [x] 상품 검색 Server Action
  - [x] `actions/poizon/search-products.ts`
  - [x] 품번(articleNumber)으로 검색
  - [x] 브랜드명으로 검색 (브랜드 ID → SPU → SKU 순서)
  - [x] 응답 데이터 타입 정의
- [x] 최저가 추천 Server Action
  - [x] `actions/poizon/get-listing-recommendations.ts`
  - [x] Listing Recommendations API 호출
  - [x] globalMinPrice, localMinPrice 등 파싱
- [x] 상품 상세 조회 Server Action
  - [x] `actions/poizon/get-product-detail.ts`
  - [x] globalSkuId로 상세 정보 조회
- [x] 에러 핸들링
  - [x] API 에러 타입 정의
  - [ ] 에러 메시지 표시 UI (Week 4에서 구현 예정)

#### 2.3 Poizon 데이터 검증
- [ ] 실제 API 호출 테스트
  - [ ] 품번으로 SKU/SPU 정보 조회 API 테스트
    - [ ] `/dop/api/v1/pop/api/v1/intl-commodity/intl/sku/sku-basic-info/by-article-number` 엔드포인트 테스트
    - [ ] 필수 파라미터: `articleNumber`, `region` 검증
    - [ ] 선택 파라미터: `sellerStatusEnable`, `buyStatusEnable`, `language`, `sellerId` 테스트
    - [ ] 응답 구조 확인: `spuInfo`, `skuInfoList`, `regionSalePvInfoList` 파싱
  - [ ] 브랜드 ID로 SPU 정보 조회 API 테스트
    - [ ] `/dop/api/v1/pop/api/v1/intl-commodity/intl/spu/spu-basic-info/by-brandId` 엔드포인트 테스트
    - [ ] 필수 파라미터: `brandIdList` (최대 20개), `pageNum` 검증
    - [ ] 선택 파라미터: `region`, `language`, `pageSize` (최대 100), `sellerId` 테스트
    - [ ] 페이지네이션 동작 확인 (`pageNum`, `pageSize`, `total`, `pages`)
  - [ ] 브랜드 ID로 브랜드 정보 조회 API 테스트
    - [ ] `/dop/api/v1/pop/api/v1/intl-commodity/intl/brand/query/by-id` 엔드포인트 테스트
    - [ ] 필수 파라미터: `brandIds` (최대 50개) 검증
    - [ ] 선택 파라미터: `language` 테스트
    - [ ] 브랜드명 → 브랜드 ID 변환 로직 검증
  - [ ] 최저가 추천 API 테스트
    - [ ] Listing Recommendations API 호출 테스트
    - [ ] globalMinPrice, localMinPrice 등 파싱 확인
  - [ ] 상품 상세 조회 API 테스트
    - [ ] globalSkuId로 상세 정보 조회 테스트
- [ ] 응답 데이터 구조 확인
  - [x] API 응답 데이터 구조 문서화 (`docs/poizon-api-brand-search.md` 완료)
  - [ ] 타입 정의 검증 및 수정
    - [ ] `types/poizon.ts`의 PoizonProduct 타입과 실제 API 응답 구조 비교
    - [ ] `spuInfo`, `skuInfoList`, `regionSalePvInfoList` 타입 정의 추가
    - [ ] 사이즈 정보 (`sizeInfos`) 타입 정의 추가
    - [ ] 컬러 정보 타입 정의 추가
- [ ] 사이즈 및 컬러 정보 추출 로직 검증
  - [ ] `regionSalePvInfoList`에서 컬러 정보 추출 (level === 1, name === "Color")
  - [ ] `regionSalePvInfoList`에서 사이즈 정보 추출 (level === 2, name.includes("Size"))
  - [ ] `sizeInfos` 배열 파싱 (US, EU, UK, CHN 등 다양한 사이즈 키/값)
  - [ ] 사이즈/컬러 정보가 없는 경우 처리 확인
- [ ] UI에 데이터 표시 테스트
  - [ ] 검색 결과 테이블에 데이터 표시 확인
    - [ ] 품번(`articleNumber`) 표시 확인
    - [ ] 상품명(`title`) 표시 확인
    - [ ] 브랜드명(`brandName`) 표시 확인
    - [ ] 카테고리명(`categoryName`) 표시 확인
    - [ ] 사이즈/컬러 정보 표시 확인
  - [ ] 이미지 로딩 확인
    - [ ] `logoUrl` 이미지 표시 확인
    - [ ] 이미지 로드 실패 시 fallback 처리 확인
  - [ ] 페이지네이션 동작 확인
    - [ ] `pageNum`, `pageSize` 파라미터 전달 확인
    - [ ] `total`, `pages` 정보를 이용한 페이지네이션 UI 동작 확인
    - [ ] 최대 100개 제한 (`pageSize`) 확인
- [ ] 데이터 변환 로직 검증
  - [ ] API 응답 → PoizonProduct 변환 로직 테스트
    - [ ] `spuInfo.articleNumber` → `sku` 매핑 확인
    - [ ] `spuInfo.title` → `productName` 매핑 확인
    - [ ] `spuInfo.brandName` → `brand` 매핑 확인
    - [ ] `spuInfo.categoryName` → `category` 매핑 확인
    - [ ] `skuInfo.logoUrl` → `imageUrl` 매핑 확인
    - [ ] `skuInfo.globalSkuId` → `globalSkuId` 매핑 확인
    - [ ] 사이즈/컬러 정보 변환 로직 확인
  - [ ] 에러 케이스 처리 확인
    - [ ] 빈 응답 배열 처리
    - [ ] `skuInfoList`가 비어있는 경우 처리
    - [ ] 필수 필드 누락 시 처리
    - [ ] API 에러 응답 처리 (code !== 200)

#### 2.4 환율 API 연동 (Poizon 가격 변환용)
- [ ] 환율 조회 Server Action
  - [ ] `actions/exchange-rate/get-rate.ts`
  - [ ] CNY → KRW 환율 조회
  - [ ] 캐싱 (5분 간격)

---

### Week 3: 네이버 연동 및 입찰 기능

#### 3.1 네이버 쇼핑 API 연동 (Poizon 데이터 검증 완료 후)
- [ ] 네이버 쇼핑 검색 Server Action
  - [ ] `actions/naver/search-products.ts`
  - [ ] 품번으로 자동 검색
  - [ ] 최저가 Top 5 추출
  - [ ] 판매처 정보 파싱
- [ ] 에러 핸들링
  - [ ] 네이버 API 에러 타입 정의
  - [ ] 에러 메시지 처리

#### 3.2 가격 비교 로직 통합
- [x] 가격 비교 계산 함수
  - [x] `lib/utils/price-comparison.ts`
  - [x] 포이즌 가격 (CNY) → KRW 변환
  - [x] 마진 계산 (profitMargin, profitRate)
  - [x] 마진율에 따른 추천 여부 판단
- [x] 가격 비교 결과 타입 정의
- [x] 가격 비교 결과 표시 컴포넌트
- [ ] Poizon 가격 vs 네이버 최저가 비교 통합
  - [ ] 실시간 가격 비교 로직 구현
  - [ ] 마진율 계산 및 표시
  - [ ] 가격 비교 대시보드 완성

#### 3.3 Poizon 입찰 기능 개발
- [ ] 입찰 제출 기능
  - [ ] 입찰 폼 컴포넌트
    - [ ] `components/bidding-form.tsx`
    - [ ] 입찰가 입력 필드 (CNY)
    - [ ] 수량 입력 필드
    - [ ] 입찰 타입 선택 (Ship-to-verify/Consignment/Pre-sale)
    - [ ] 국가 코드 선택
    - [ ] 통화 선택
    - [ ] 폼 유효성 검사 (react-hook-form + Zod)
  - [ ] 입찰 제출 Server Action
    - [ ] `actions/poizon/submit-bidding.ts`
    - [ ] Manual Listing API 호출
    - [ ] 응답 처리 (sellerBiddingNo 반환)
    - [ ] 에러 핸들링
  - [ ] 입찰 성공/실패 알림 UI
    - [ ] Toast 알림 (shadcn/ui toast 사용)
- [ ] 입찰 내역 조회
  - [ ] 입찰 내역 조회 Server Action
    - [ ] `actions/poizon/get-bidding-list.ts`
    - [ ] Query Listing List API 호출
    - [ ] 상태별 필터링 (진행 중/성공/취소)
    - [ ] 페이지네이션
  - [ ] 입찰 내역 테이블 컴포넌트
    - [ ] `components/bidding-list.tsx`
    - [ ] 입찰 번호, 상태, 품번, 입찰가 표시
    - [ ] 상태별 배지 (색상 코딩)
    - [ ] 상세보기 버튼
    - [ ] 취소 버튼
- [ ] 입찰 상태 추적
  - [ ] 입찰 상태 조회 Server Action
    - [ ] `actions/poizon/get-bidding-status.ts`
    - [ ] sellerBiddingNo로 상태 조회
  - [ ] 입찰 상태 업데이트 로직
    - [ ] 폴링 방식 (주기적 조회)
    - [ ] 또는 수동 새로고침
  - [ ] 입찰 상태 표시 컴포넌트
    - [ ] 상태별 아이콘 및 텍스트
- [ ] 입찰 취소 기능
  - [ ] 입찰 취소 Server Action
    - [ ] `actions/poizon/cancel-bidding.ts`
    - [ ] Cancel Listing API 호출
  - [ ] 입찰 취소 확인 다이얼로그
    - [ ] `components/cancel-bidding-dialog.tsx`
  - [ ] 취소 후 목록 갱신
- [ ] 입찰 데이터 저장 (선택사항)
  - [ ] Supabase 입찰 내역 테이블 생성
    - [ ] `supabase/migrations/create_bidding_history.sql`
    - [ ] sellerBiddingNo, globalSkuId, price, quantity 등
  - [ ] 입찰 내역 저장 Server Action
    - [ ] `actions/bidding/save-bidding.ts`
  - [ ] 로컬 입찰 내역 조회 기능

---

### Week 4: 통합 및 테스트

#### 4.1 에러 핸들링
- [ ] 전역 에러 핸들링
  - [ ] `app/error.tsx` 구현
  - [ ] `app/not-found.tsx` 구현
- [ ] API 에러 처리
  - [ ] Poizon API 에러 메시지 파싱
  - [ ] 네이버 API 에러 처리
  - [ ] 사용자 친화적 에러 메시지 표시
- [ ] 네트워크 에러 처리
  - [ ] 타임아웃 처리
  - [ ] 재시도 로직

#### 4.2 Rate Limit 관리
- [ ] Rate Limit 모니터링
  - [ ] 요청 카운터 구현
  - [ ] Rate Limit 상태 표시 (선택사항)
- [ ] 요청 큐잉 시스템
  - [ ] Rate Limit 초과 시 자동 대기
  - [ ] 우선순위 큐 (선택사항)
- [ ] Rate Limit 초과 알림

#### 4.3 성능 최적화
- [ ] 캐싱 최적화
  - [ ] 검색 결과 캐싱 (5분)
    - [ ] Next.js 캐싱 또는 메모리 캐시
  - [ ] 환율 캐싱 (5분) - Week 2에서 구현 예정
  - [ ] 상품 상세 정보 캐싱
- [ ] 이미지 최적화
  - [ ] Next.js Image 컴포넌트 사용
  - [ ] 이미지 lazy loading
- [ ] 코드 스플리팅
  - [ ] 동적 import 활용
- [ ] 번들 크기 최적화

#### 4.4 UI/UX 개선
- [ ] 반응형 디자인
  - [ ] 모바일 레이아웃
  - [ ] 태블릿 레이아웃
  - [ ] 데스크톱 레이아웃
- [ ] 접근성 개선
  - [ ] 키보드 네비게이션
  - [ ] 스크린 리더 지원
  - [ ] ARIA 레이블 추가
- [ ] 로딩 상태 개선
  - [ ] 스켈레톤 UI
  - [ ] 진행률 표시

#### 4.5 테스트
- [ ] 주요 기능 수동 테스트
  - [ ] 검색 기능 테스트
  - [ ] 가격 비교 테스트
  - [ ] 입찰 제출 테스트
  - [ ] 입찰 조회 테스트
  - [ ] 입찰 취소 테스트
- [ ] 에러 케이스 테스트
  - [ ] API 에러 처리 테스트
  - [ ] 네트워크 에러 테스트
  - [ ] Rate Limit 초과 테스트
- [ ] 브라우저 호환성 테스트
  - [ ] Chrome
  - [ ] Safari
  - [ ] Firefox
- [ ] 모바일 디바이스 테스트

#### 4.6 배포 준비
- [ ] 환경 변수 확인
  - [ ] 프로덕션 환경 변수 설정
  - [ ] Vercel 환경 변수 설정
- [ ] 빌드 테스트
  - [ ] `pnpm build` 성공 확인
  - [ ] 빌드 에러 수정
- [ ] Vercel 배포 설정
  - [ ] 프로젝트 연결
  - [ ] 빌드 설정 확인
  - [ ] 환경 변수 설정
- [ ] Supabase 프로덕션 설정
  - [ ] 프로덕션 데이터베이스 마이그레이션
  - [ ] RLS 정책 확인 (필요시)

---

## 📋 Phase 2: 기능 확장 (4주)

### 2.1 즐겨찾기 기능
- [ ] Supabase 즐겨찾기 테이블 생성
- [ ] 즐겨찾기 추가/삭제 기능
- [ ] 즐겨찾기 목록 페이지
- [ ] 즐겨찾기 아이콘 컴포넌트

### 2.2 가격 히스토리 차트
- [ ] Recharts 라이브러리 설치
- [ ] 가격 히스토리 데이터 저장 (Supabase)
- [ ] 가격 히스토리 조회 기능
- [ ] 차트 컴포넌트 구현 (7일/30일)

### 2.3 CSV 내보내기
- [ ] 검색 결과 CSV 내보내기
- [ ] 입찰 내역 CSV 내보내기
- [ ] CSV 생성 유틸리티

### 2.4 입찰 알림 기능
- [ ] 입찰 상태 변경 알림
- [ ] 이메일 알림 (선택사항)
- [ ] 브라우저 알림 (선택사항)

### 2.5 입찰 자동화 (스케줄링)
- [ ] 입찰 스케줄 설정 UI
- [ ] 스케줄 관리 기능
- [ ] 백그라운드 작업 처리

---

## 📋 Phase 3: 스케일링

### 3.1 모바일 최적화
- [ ] 모바일 UI 개선
- [ ] 터치 제스처 지원
- [ ] 모바일 성능 최적화

### 3.2 다중 마켓플레이스 지원
- [ ] 쿠팡 API 연동
- [ ] G마켓 API 연동
- [ ] 마켓플레이스 선택 UI

### 3.3 커뮤니티 기능
- [ ] 핫딜 공유 기능
- [ ] 댓글 시스템
- [ ] 사용자 프로필

### 3.4 프리미엄 기능
- [ ] 프리미엄 구독 시스템
- [ ] 고급 필터링
- [ ] API 호출 한도 증가

---

## 🔧 인프라 및 DevOps

### 환경 설정
- [ ] 개발 환경 설정 문서화
- [ ] 프로덕션 환경 설정 문서화
- [ ] CI/CD 파이프라인 설정 (선택사항)

### 모니터링
- [ ] 에러 로깅 (Sentry 등)
- [ ] 성능 모니터링
- [ ] API 사용량 모니터링

### 문서화
- [ ] API 문서 작성
- [ ] 사용자 가이드 작성
- [ ] 개발자 가이드 작성

---

## 📝 참고사항

### 우선순위
1. **최우선**: Poizon 판매자 계정 승인 및 API Permission Package 승인
2. **높음**: Week 1의 모든 항목 (프로젝트 세팅)
3. **중간**: Week 2-3의 핵심 기능
4. **낮음**: Week 4의 최적화 및 테스트

### 주의사항
- Poizon API는 Rate Limit이 엄격하므로 캐싱과 큐잉이 중요합니다
- API 인증 (Signature) 구현이 복잡할 수 있으므로 충분한 테스트가 필요합니다
- 판매자 계정 승인이 지연될 수 있으므로 사전에 준비해야 합니다

### 관련 문서
- [PRD.md](./PRD.md) - 제품 요구사항 문서
- [TODO(plan).md](./TODO(plan).md) - Poizon API 확인 체크리스트

---

**마지막 업데이트**: 2025년 11월 12일  
**다음 리뷰**: 각 Week 완료 시점
