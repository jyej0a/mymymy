# Product Requirements Document (PRD)
## 포이즌-네이버 쇼핑 리셀러 소싱 플랫폼

---

## 📌 1. 제품 개요

### 1.1 제품명
**SourcingHub** (가칭)

### 1.2 제품 비전
리셀러들이 포이즌(Poizon)의 중국 내 입찰 데이터와 네이버 쇼핑의 국내 최저가를 실시간으로 비교하여, 수익성 높은 소싱 기회를 빠르게 발견하고 포이즌 플랫폼에서 직접 입찰할 수 있는 올인원 플랫폼

### 1.3 목표 사용자
- **개인 리셀러**: 스니커즈, 명품 리셀 사업자
- **소규모 쇼핑몰 운영자**: 직구/소싱 담당자
- **파워셀러**: 다량 소싱 필요 사업자

### 1.4 핵심 가치 제안
- ⏱️ **시간 절약**: 수동 검색 대신 자동화된 가격 비교
- 💰 **마진 가시성**: 실시간 수익률 계산
- 📊 **데이터 기반 의사결정**: 판매량, 입찰 트렌드 분석
- 🔍 **효율적 발굴**: 고마진 상품 필터링
- 🎯 **원스톱 입찰**: 가격 비교 후 바로 포이즌에서 입찰 가능

---

## 🎯 2. 핵심 기능 명세

### 2.1 기능 우선순위 (MoSCoW)

#### ✅ Must Have (Phase 1 - MVP)
1. **검색 기능**
   - 품번(SKU) 직접 입력 검색
   - 브랜드명 검색
   
2. **포이즌 데이터 표시**
   - 품번/SKU
   - 상품명 (한글/영문)
   - 중국 내 최저 입찰가 (CNY)
   - 판매량
   - 상품 썸네일 이미지

3. **품번 선택 기능**
   - 체크박스로 다중 선택
   - 선택한 품번 하이라이트

4. **네이버 쇼핑 최저가 조회**
   - 선택한 품번 자동 검색
   - 최저가 Top 5 표시
   - 판매처 정보

5. **가격 비교 대시보드**
   - 포이즌 가격 vs 네이버 최저가
   - 예상 마진율 계산 (환율 적용)

6. **포이즌 입찰 기능** ⭐
   - 선택한 상품에 대한 입찰 제출
   - 입찰 내역 조회
   - 입찰 상태 추적
   - 입찰 취소

#### 🎁 Should Have (Phase 2)
- 입찰 수 정보
- 가격 트렌드 차트 (7일/30일)
- 즐겨찾기 기능
- 검색 기록 저장
- CSV 내보내기

#### 💡 Could Have (Phase 3)
- 알림 설정 (목표 가격 도달 시)
- 다중 마켓플레이스 비교 (쿠팡, G마켓)
- 커뮤니티 기능 (핫딜 공유)
- 모바일 앱

#### ❌ Won't Have (현재 범위 밖)
- 자동 구매/주문 기능
- 재고 관리 시스템
- 자동 입찰 스케줄링 (수동 입찰만 지원)

---

## 🔧 3. 기술 사양

### 3.1 시스템 아키텍처

```
┌─────────────────────────────────────┐
│   Frontend (Next.js 15)             │
│   - React 19                        │
│   - Tailwind CSS v4                 │
│   - Server Actions                  │
└────────┬────────────────────────────┘
         │
    Server Actions / API Routes
         │
┌────────▼────────────────────────────┐
│   Next.js Server                    │
│   - Server Components               │
│   - Server Actions                  │
│   - API Routes                      │
└────────┬────────────────────────────┘
         │
    ┌────┴─────┐
    │          │
┌───▼──┐  ┌───▼────┐
│Poizon│  │ Naver  │
│Open  │  │Shopping│
│Platform│ │  API   │
│  API  │  │        │
└──────┘  └────────┘
```

### 3.2 기술 스택

#### **Full-Stack (Next.js 15 통합)**
- **프레임워크**: Next.js 15.5.6 (App Router)
- **React**: React 19
- **언어**: TypeScript (strict mode)
- **상태 관리**: React Hooks, Server Components
- **스타일링**: Tailwind CSS v4
- **UI 컴포넌트**: shadcn/ui (Radix UI 기반)
- **아이콘**: lucide-react
- **차트**: Recharts (Phase 2)
- **HTTP 클라이언트**: Fetch API (Native)
- **인증**: Clerk (한국어 지원)
- **데이터베이스**: Supabase (PostgreSQL)
- **환율 API**: exchangerate-api.com

#### **데이터베이스**
- **개발/프로덕션**: Supabase (PostgreSQL)
- **마이그레이션**: Supabase Migrations

#### **배포**
- **플랫폼**: Vercel (Next.js 최적화)
- **데이터베이스**: Supabase Cloud

### 3.3 외부 API 연동

#### **Poizon Open Platform API** ⭐
- **공식 API**: Poizon Open Platform (https://open.poizon.com/)
- **인증 방식**: API Key + Signature (서명 기반)
- **필수 요구사항**:
  - 판매자 계정 (Seller Account) 필수
  - 애플리케이션 등록 및 API Permission Package 신청
  - IP Whitelist 설정 (최대 20개 IP)
- **주요 엔드포인트**:
  - 상품 검색: `/intl-commodity` (품번/브랜드명으로 조회)
  - 최저가 추천: `/recommend-bid/price` (Listing Recommendations)
  - 입찰 제출: `/submit-bid` (Manual Listing / Automatic Bidding)
  - 입찰 조회: `/submit-bid` (Query Listing List)
  - 입찰 취소: `/submit-bid` (Cancel Listing)
- **Rate Limit**:
  - 초당: 5 requests
  - 분당: 300 requests
  - 시간당: 10,000 requests
  - 일당: 20,000 requests
- **참고 문서**: 
  - API Introduction: https://open.poizon.com/doc/list/documentationDetail/15
  - Authentication: https://open.poizon.com/doc/list/documentationDetail/9
  - FAQs: https://open.poizon.com/doc/list/supportDetail/21

#### **네이버 쇼핑 API**
- **공식 API**: Naver Developers
- **필요 정보**:
  - Client ID
  - Client Secret
- **Endpoint**: `/v1/search/shop.json`
- **Rate Limit**: 25,000 requests/day

#### **환율 API**
- **서비스**: exchangerate-api.com (Free)
- **기준**: CNY → KRW 실시간 환율

---

## 📱 4. 화면 설계 (Wireframe)

### 4.1 메인 화면 구성

```
┌─────────────────────────────────────────────────────┐
│  🔍 SourcingHub                        [로그인]       │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌────────────────────────────────────────────┐    │
│  │ 🔎 품번 또는 브랜드명 입력                   │    │
│  │    (예: DM9652-100, Nike Dunk)        [검색]│    │
│  └────────────────────────────────────────────┘    │
│                                                      │
│  필터: [전체] [나이키] [조던] [아디다스]              │
│        가격대: [₩0 - ₩500,000]                       │
│                                                      │
├─────────────────────────────────────────────────────┤
│  포이즌 상품 데이터 (15개 검색됨)                     │
│                                                      │
│  ┌──┬────────┬──────────┬────────┬──────┬──────┐  │
│  │☐│이미지   │ 품번      │ 상품명  │최저가│판매량│  │
│  ├──┼────────┼──────────┼────────┼──────┼──────┤  │
│  │☐│[img]   │DJ7883-001│Jordan 1│¥890 │2.3k  │  │
│  │☑│[img]   │DM9652-100│Dunk Low│¥680 │5.1k  │  │ <- 선택됨
│  │☐│[img]   │DD1391-100│Air Force│¥520│1.8k  │  │
│  └──┴────────┴──────────┴────────┴──────┴──────┘  │
│                                                      │
│  [선택한 품번으로 네이버 최저가 검색] (1개 선택됨)     │
│                                                      │
├─────────────────────────────────────────────────────┤
│  네이버 쇼핑 최저가 비교                              │
│                                                      │
│  ┌─────────────────────────────────────────────┐   │
│  │ 품번: DM9652-100 (Nike Dunk Low Panda)      │   │
│  │                                              │   │
│  │ 포이즌 최저가: ¥680 (약 ₩136,000)            │   │
│  │ 네이버 최저가: ₩189,000                      │   │
│  │                                              │   │
│  │ 💰 예상 마진: ₩53,000 (28.0%)               │   │
│  │                                              │   │
│  │ 네이버 판매처 Top 5:                         │   │
│  │  1. A스토어 - ₩189,000 [링크]               │   │
│  │  2. B스토어 - ₩195,000 [링크]               │   │
│  │  3. C스토어 - ₩198,000 [링크]               │   │
│  └─────────────────────────────────────────────┘   │
│                                                      │
│  [포이즌에서 입찰하기] (입찰가: ¥680, 수량: 1)        │
│                                                      │
├─────────────────────────────────────────────────────┤
│  입찰 내역                                          │
│                                                      │
│  ┌─────────────────────────────────────────────┐   │
│  │ 입찰 번호: 112020032027462648               │   │
│  │ 상태: 입찰 진행 중                          │   │
│  │ 품번: DM9652-100                            │   │
│  │ 입찰가: ¥680                                │   │
│  │ [상세보기] [취소]                           │   │
│  └─────────────────────────────────────────────┘   │
│                                                      │
└─────────────────────────────────────────────────────┘
```

### 4.2 주요 화면 요소

#### **검색바**
- 입력 필드: 자동완성 지원 (Phase 2)
- 검색 버튼: Enter 키 지원
- 최근 검색어 드롭다운 (Phase 2)

#### **포이즌 데이터 테이블**
- 컬럼:
  - 선택 (체크박스)
  - 이미지 (60x60px 썸네일)
  - 품번/SKU
  - 상품명 (hover시 전체 이름)
  - 최저 입찰가 (CNY)
  - 판매량 (K 단위 표시)
  - 액션 (상세보기)

- 기능:
  - 정렬 (가격, 판매량 기준)
  - 페이지네이션 (20개/페이지)
  - 다중 선택 (전체 선택/해제)

#### **네이버 최저가 패널**
- 카드 형식 디자인
- 가격 비교 바 차트
- 마진율 강조 (색상: 빨강 < 10%, 노랑 10-20%, 초록 > 20%)
- 판매처 링크 (새 탭 열기)

#### **입찰 기능 패널**
- 입찰가 입력 필드 (CNY)
- 수량 입력 필드
- 입찰 제출 버튼
- 입찰 내역 목록 (상태별 필터링)
- 입찰 취소 기능

---

## 📊 5. 데이터 구조

### 5.1 Poizon Product Object
```json
{
  "sku": "DM9652-100",
  "productName": "Nike Dunk Low Retro Panda",
  "brand": "Nike",
  "lowestBidPrice": 680,
  "currency": "CNY",
  "salesVolume": 5100,
  "bidCount": 1230,
  "imageUrl": "https://cdn.poizon.com/...",
  "category": "Sneakers",
  "releaseDate": "2021-03-10",
  "lastUpdated": "2025-11-12T10:30:00Z"
}
```

### 5.2 Naver Shopping Object
```json
{
  "sku": "DM9652-100",
  "products": [
    {
      "title": "나이키 덩크 로우 팬더 DM9652-100",
      "price": 189000,
      "shopName": "A스토어",
      "productUrl": "https://shopping.naver.com/...",
      "imageUrl": "https://shopping-phinf.pstatic.net/...",
      "rank": 1
    }
  ],
  "lowestPrice": 189000,
  "lastUpdated": "2025-11-12T10:35:00Z"
}
```

### 5.3 Price Comparison Result
```json
{
  "sku": "DM9652-100",
  "poizonPrice": 680,
  "poizonPriceKRW": 136000,
  "naverLowestPrice": 189000,
  "profitMargin": 53000,
  "profitRate": 28.0,
  "exchangeRate": 200.0,
  "recommended": true
}
```

### 5.4 Poizon Bidding Object
```json
{
  "sellerBiddingNo": "112020032027462648",
  "globalSkuId": 12000002020,
  "skuId": 600973375,
  "price": 680,
  "quantity": 1,
  "currency": "CNY",
  "countryCode": "CN",
  "deliveryCountryCode": "CN",
  "biddingType": 20,
  "tradeStatus": 2,
  "effectiveTime": "2024-01-19 11:46:57",
  "createTime": "2024-01-19 11:46:57"
}
```

### 5.5 Listing Recommendations Response
```json
{
  "globalSkuId": 12000001925,
  "globalMinPrice": 15400,
  "localMinPrice": 15400,
  "otherPlatformMinPrice": 5400,
  "usMinPrice": 5400,
  "currency": "USD",
  "region": "US"
}
```

---

## 🔐 6. 보안 및 규정 준수

### 6.1 API 키 관리
- 환경 변수 사용 (.env 파일)
- 프론트엔드에서 API 키 노출 금지
- Backend에서만 외부 API 호출

### 6.2 Rate Limiting
- **Poizon Open Platform API**:
  - 초당: 5 requests
  - 분당: 300 requests
  - 시간당: 10,000 requests
  - 일당: 20,000 requests
- **네이버 쇼핑 API**: 25,000 requests/day
- **클라이언트**: 초당 1 request
- **캐싱 적용**: 같은 검색어 5분 캐시
- **요청 큐잉**: Rate Limit 초과 시 자동 대기

### 6.3 데이터 프라이버시
- 개인정보 수집 최소화
- 검색 기록 암호화 저장 (Phase 2)
- GDPR 준수 (Phase 3)

---

## 🎨 7. UI/UX 가이드라인

### 7.1 디자인 원칙
- **심플함**: 불필요한 요소 제거, 핵심 정보 중심
- **빠른 로딩**: 스켈레톤 UI 사용
- **반응형**: 모바일/태블릿/데스크톱 대응
- **접근성**: WCAG 2.1 Level AA 준수

### 7.2 컬러 팔레트
- **Primary**: #3B82F6 (Blue) - CTA 버튼
- **Success**: #10B981 (Green) - 고마진 상품
- **Warning**: #F59E0B (Orange) - 중마진 상품
- **Danger**: #EF4444 (Red) - 저마진 상품
- **Neutral**: #6B7280 (Gray) - 일반 텍스트

### 7.3 타이포그래피
- **헤더**: Pretendard Bold, 24px
- **본문**: Pretendard Regular, 14px
- **가격**: Pretendard SemiBold, 18px

---

## 📈 8. 성공 지표 (KPI)

### 8.1 Phase 1 (MVP)
- **사용자 획득**: 100명 (Beta)
- **일일 검색**: 평균 50회
- **선택→비교 전환율**: > 30%
- **페이지 로딩 시간**: < 3초

### 8.2 Phase 2
- **활성 사용자**: 500명
- **재방문율**: > 40%
- **평균 세션 시간**: > 5분

---

## 🗓️ 9. 개발 로드맵

### 9.0 개발 원칙 및 순서

**핵심 개발 원칙:**
1. **단계별 검증**: 각 단계가 완료되고 검증된 후 다음 단계 진행
2. **Poizon 우선**: Poizon 데이터가 정상적으로 작동하는 것이 전제
3. **순차적 진행**: 
   - Poizon 상품 데이터 (입찰정보) 완전 구현 및 검증
   - 네이버 가격 비교 데이터 연동 (Poizon 데이터 검증 후)
   - Poizon 실제 입찰 기능 (가격 비교 후)

**개발 순서:**
```
Poizon 상품 데이터 (입찰정보) 
  → 네이버 가격 비교 데이터 
  → Poizon 실제 입찰
```

### Phase 1: MVP (4주)
**Week 1: 프로젝트 세팅 및 인증**
- [ ] Next.js 15 프로젝트 세팅
- [ ] Clerk 인증 설정
- [ ] Supabase 데이터베이스 설정
- [ ] Poizon Open Platform 계정 등록 및 API Key 발급
- [ ] API 인증 유틸리티 개발 (Signature 생성)

**Week 2: Poizon API 연동 및 검증 (우선순위)**
- [ ] Poizon API 연동 완료
  - [ ] 상품 검색 (품번/브랜드명)
  - [ ] 최저가 추천 조회
  - [ ] 상품 상세 조회
  - [ ] 에러 핸들링
- [ ] Poizon 데이터 검증
  - [ ] 실제 API 호출 테스트
  - [ ] 응답 데이터 구조 확인
  - [ ] UI에 데이터 표시 테스트
  - [ ] 데이터 변환 로직 검증
- [ ] 환율 API 연동 (Poizon 가격 변환용)
  - [ ] CNY → KRW 환율 조회
  - [ ] 캐싱 구현 (5분 간격)

**Week 3: 네이버 연동 및 입찰 기능**
- [ ] 네이버 쇼핑 API 연동 (Poizon 데이터 검증 완료 후)
  - [ ] 품번으로 자동 검색
  - [ ] 최저가 Top 5 추출
  - [ ] 판매처 정보 파싱
- [ ] 가격 비교 로직 통합
  - [ ] Poizon 가격 vs 네이버 최저가 비교
  - [ ] 마진율 계산 및 표시
  - [ ] 가격 비교 대시보드 완성
- [ ] Poizon 입찰 기능 개발
  - [ ] 입찰 제출 기능
  - [ ] 입찰 내역 조회
  - [ ] 입찰 상태 추적
  - [ ] 입찰 취소 기능

**Week 4: 통합 및 테스트**
- [ ] 에러 핸들링
- [ ] Rate Limit 관리
- [ ] 성능 최적화 (캐싱)
- [ ] 베타 테스트

### Phase 2: 기능 확장 (4주)
- [ ] 즐겨찾기 기능
- [ ] 가격 히스토리 차트
- [ ] CSV 내보내기
- [ ] 입찰 알림 기능
- [ ] 입찰 자동화 (스케줄링)

### Phase 3: 스케일링 (진행 중)
- [ ] 모바일 최적화
- [ ] 다중 마켓플레이스 지원
- [ ] 커뮤니티 기능
- [ ] 프리미엄 기능

---

## 🚧 10. 리스크 및 완화 전략

### 10.1 기술적 리스크
| 리스크 | 영향 | 완화 전략 |
|--------|------|-----------|
| Poizon 판매자 계정 승인 지연 | 높음 | 사전 계정 등록, 대체 플랜 검토 |
| Rate Limit 초과 | 중간 | 요청 큐잉, 캐싱 최적화, 유료 플랜 검토 |
| API 인증 복잡성 (Signature) | 중간 | 인증 유틸리티 모듈화, 테스트 강화 |
| 환율 변동 | 낮음 | 실시간 환율 API 사용 |

### 10.2 비즈니스 리스크
| 리스크 | 영향 | 완화 전략 |
|--------|------|-----------|
| 경쟁 서비스 출현 | 중간 | 독자적 기능 개발, 커뮤니티 구축 |
| API 비용 증가 | 중간 | 효율적 캐싱, 프리미엄 모델 |
| Poizon API 정책 변경 | 높음 | 공식 문서 모니터링, 대응 계획 수립 |
| 판매자 계정 승인 거부 | 높음 | 사전 요구사항 확인, 대안 검토 |

---

## 📝 11. 부록

### 11.1 용어 정의
- **SKU**: Stock Keeping Unit (재고 관리 코드/품번)
- **globalSkuId**: Poizon Open Platform에서 사용하는 전역 상품 SKU ID
- **입찰가**: 포이즌에서 판매자가 제시하는 판매 희망 가격
- **입찰(Bidding)**: Poizon 플랫폼에 상품을 등록하여 판매하는 행위
- **마진율**: (네이버 가격 - 포이즌 가격) / 네이버 가격 × 100
- **Listing Recommendations**: Poizon이 제공하는 최저가 추천 정보
- **Seller Account**: Poizon 판매자 계정 (입찰 기능 사용 필수)

### 11.2 참고 자료
- **Poizon Open Platform**:
  - 메인: https://open.poizon.com/
  - API Introduction: https://open.poizon.com/doc/list/documentationDetail/15
  - Authentication: https://open.poizon.com/doc/list/documentationDetail/9
  - API Fact Sheet: https://open.poizon.com/doc/list/documentationDetail/33
  - FAQs: https://open.poizon.com/doc/list/supportDetail/21
  - 지원팀: poizon.open.platform@poizon.com
- **Naver Developers**: https://developers.naver.com
- **Next.js 15**: https://nextjs.org/docs
- **Supabase**: https://supabase.com/docs

### 11.3 변경 이력
| 버전 | 날짜 | 변경 내용 | 작성자 |
|------|------|-----------|--------|
| 1.0 | 2025-11-12 | 초안 작성 | - |
| 1.1 | 2025-11-12 | Poizon Open Platform API 연동 정보 추가, 입찰 기능 추가, 기술 스택 Next.js 15로 통합 | - |

---

## ✅ 승인

- [ ] 제품 오너
- [ ] 개발 리드
- [ ] 디자인 리드

---

**문서 작성일**: 2025년 11월 12일  
**최종 업데이트**: 2025년 11월 12일 (v1.1)  
**다음 리뷰 예정일**: 2025년 11월 19일