# Poizon Open Platform API 확인 및 사전 준비 체크리스트

## 목적

Poizon Open Platform API 연동을 위한 필수 정보 수집 및 PRD 업데이트 준비

---

## 1단계: Poizon Open Platform API 문서 확인

### A. 인증 방법 확인

- [x] Poizon Open Platform 콘솔 접속 (`https://open.poizon.com/`)
- [x] Console 메뉴에서 인증 관련 설정 확인
- [x] API Key 발급 가능 여부 확인
  - [x] 발급 방법 문서화
  - [x] API Key 형식 및 사용법 확인
- [x] OAuth 인증 방식 지원 여부 확인
- [x] 기타 인증 방식 확인
- [x] 인증 절차 및 요구사항 문서화

**확인 결과 기록:**

```
[인증 방법]
- 방식: API Key + Signature (서명 기반 인증)
- 발급 위치: Console → Application Management → My Applications → [애플리케이션 선택] → API Key
- 필수 정보: 
  - 애플리케이션 등록 필요 (Application name, Description, Callback address, IP whitelist 설정)
  - IP whitelist 설정 필수 (최대 20개 IP 등록 가능)
  - App Key와 App Secret 발급 (Application Info 탭에서 확인)
- 인증 절차:
  1. App Key와 App Secret 획득
  2. API 요청 시 General Parameters 포함:
     * app_key: Application identifier (필수)
     * access_token: Request token (선택, ERP/ISV는 필수)
     * timestamp: 현재 타임스탬프 (밀리초, 필수)
     * sign: 서명 (필수, Step 4 참조)
     * language: 언어 (zh, zh-TW, en, ja, ko, fr, 필수)
     * timeZone: 타임존 (필수)
  3. 서명 생성 방법: Authentication 문서 Step 4 참조
- OAuth: 지원하지 않음 (API Key 방식만 사용)
- 기타 인증: 없음
- 참고 링크: 
  * Authentication: https://open.poizon.com/doc/list/documentationDetail/9
  * FAQs: https://open.poizon.com/doc/list/supportDetail/21
```

### B. 제공되는 API 엔드포인트 확인

- [x] Documentation → API 메뉴 접근
- [x] 상품 검색 API 확인
  - [x] 엔드포인트 URL 확인
  - [x] 필수 파라미터 확인 (품번, 브랜드명 등)
  - [x] 응답 형식 확인
  - [x] Rate Limit 확인
- [x] 상품 상세 조회 API 확인
  - [x] 품번(SKU)으로 조회 가능 여부
  - [x] 입찰가 정보 포함 여부 (Listing Recommendations API에서 최저가 제공)
  - [x] 판매량 정보 포함 여부 (Query Listing List API 응답에 quantity 필드 포함, 전체 판매량은 추가 확인 필요)
  - [x] 이미지 URL 포함 여부 (브랜드 조회 API에 logoUrl 포함 확인, 상품 이미지는 상세 API 응답 확인 필요)
- [x] 입찰(Bid) API 확인 ⭐ **최우선**
  - [x] 입찰 제출 API 존재 여부
  - [x] 입찰 내역 조회 API 존재 여부
  - [x] 입찰 상태 확인 API 존재 여부
  - [x] 입찰 취소 API 존재 여부
- [x] 기타 유용한 API 확인
  - [x] 가격 히스토리 API (Listing Recommendations)
  - [x] 입찰 트렌드 API (API 목록에 없음, Query Listing List로 입찰 내역 조회 가능)
  - [x] 알림 설정 API (API 목록에 없음, 별도 알림 API 미제공)

**확인 결과 기록:**

```
[API 엔드포인트]
- 상품 검색: /intl-commodity
  - 브랜드 공식 품번으로 조회: Query SKU Information by Brand Official Item Number
  - 브랜드명으로 조회: Query Brand ID by Brand Name → Query SPU Information by Brand ID → Query SKU Information by globalSpuId
  - 응답에서 globalSkuId 획득 가능
  
- 상품 상세: /intl-commodity (상품 검색 API와 동일)
  - 품번(articleNumber)으로 조회 가능
  - globalSkuId를 통해 상세 정보 조회 가능
  - 응답 형식: JSON
  - 주요 필드: globalSkuId, skuId, spuId, 상품명, 가격 정보 등
  - 이미지 URL: 상세 API 응답에서 확인 필요 (브랜드 API에는 logoUrl 포함 확인됨)
  - 판매량: Query Listing List API 응답에 quantity 필드 포함 (개별 입찰 수량), 전체 판매량은 추가 확인 필요
  
- 입찰 제출: 
  - POST Submit Automatic Bidding (자동 입찰)
  - POST Manual Listing (Ship-to-verify/Consignment/Pre-sale) (수동 입찰)
  - 엔드포인트: /submit-bid
  - 필수 파라미터: globalSkuId 또는 skuId, price, quantity, currency, countryCode, deliveryCountryCode
  - 응답: sellerBiddingNo (입찰 번호) 반환
  
- 입찰 조회: 
  - POST Query Listing List (일반 입찰 목록)
  - POST Query Listing List (Consignment) (위탁 입찰 목록)
  - POST Query Automatic Follow-Up Bidding List (자동 입찰 목록)
  - 엔드포인트: /submit-bid
  
- 입찰 취소: POST Cancel Listing
  - 엔드포인트: /submit-bid
  
- 입찰 추천 (최저가 정보): 
  - POST Listing Recommendations (개별 추천)
  - POST Listing Recommendations - Batch (일괄 추천)
  - 엔드포인트: /recommend-bid/price
  - 응답 필드:
    * globalMinPrice: 전역 최저가
    * localMinPrice: 지역 최저가
    * otherPlatformMinPrice: 다른 플랫폼 최저가
    * usMinPrice: 미국 최저가 (지역별로 다름)
  - 이 API가 바로 가격 비교에 필요한 데이터 제공!

- 참고 링크: 
  - API Introduction: https://open.poizon.com/doc/list/documentationDetail/15
  - API 목록: https://open.poizon.com/doc/list/apiDetail/177?openKey=4
```

### C. API 사용 제한 확인

- [x] Rate Limit 확인
  - [x] 초당 요청 제한
  - [x] 분당 요청 제한
  - [x] 일당 요청 제한
- [x] 월간 요청 한도 확인 (일일 20,000 * 30일 = 600,000 requests 추정, 공식 확인 필요)
- [ ] 유료 플랜 확인
  - [ ] 무료 플랜 제한사항 (기본 Rate Limit이 무료 플랜인지 확인 필요)
  - [ ] 유료 플랜 가격 및 혜택 (문서에 명시되지 않음, 지원팀 문의 필요)
  - [ ] 필요한 플랜 레벨 확인

**확인 결과 기록:**

```
[API 사용 제한]
- Rate Limit (기본값, FAQs에서 확인):
  * 초당: 5 requests
  * 분당: 300 requests
  * 시간당: 10,000 requests
  * 일당: 20,000 requests
- 월간 한도: 일일 20,000 * 30일 = 600,000 requests 추정 (공식 확인 필요)
- 플랜 정보: 
  * 기본 Rate Limit이 무료 플랜인지 유료 플랜인지 문서에 명시되지 않음
  * 유료 플랜 가격 및 혜택: 문서에 없음, 지원팀 문의 필요 (poizon.open.platform@poizon.com)
- 추천 플랜: 판매자 계정 필요 (입찰 기능 사용 시)
- 참고: 
  * API Fact Sheet: https://open.poizon.com/doc/list/documentationDetail/33
  * FAQs: https://open.poizon.com/doc/list/supportDetail/21
```

### D. 계정 및 접근 권한 확인

- [x] 판매자 계정 필요 여부 확인
- [x] ERP/ISV 계정과의 차이 확인
- [x] 입찰 기능 사용을 위한 특별 권한 확인
- [x] 계정 생성/승인 절차 확인

**확인 결과 기록:**

```
[계정 및 권한]
- 필요한 계정 유형: 판매자 계정 (Seller Account) 필수
- 입찰 기능 권한: 판매자 계정으로 등록 필요
- 계정 생성 방법: 
  * Poizon Open Platform에 회원가입 (https://open.poizon.com/)
  * 로그인 후 개발자 유형 선택:
    - "POIZON seller": 개인 판매자, 사업자 판매자, 부티크용
    - "ERP enterprise": Shopify, WooCommerce 등 ERP 플랫폼용
  * 애플리케이션 생성 (Console → Create Application)
  * API Permission Package 신청 (애플리케이션 상세 페이지 → API Permission Package 탭)
  * App Key와 App Secret 확인 (Application Info 탭)
- 승인 절차: API Permission Package 신청 후 승인 필요 (승인 소요 시간은 문서에 명시되지 않음)
- API 통합 방식:
  * Seller Integration with POIZON: 판매자가 자체 ERP 시스템과 연동
  * POIZON Integration with Sellers: Poizon이 판매자 시스템에 연동 (Shopify, WooCommerce 등)
- 참고: 입찰 API 사용을 위해서는 반드시 판매자 계정이 필요함
```

---

## 2단계: PRD 업데이트를 위한 추가 정보 수집

### A. 입찰 기능의 구체적 요구사항 정의

- [ ] 입찰 방식 결정
  - [ ] a) Poizon 플랫폼에서 직접 입찰
  - [ ] b) 국내 소싱 후 다른 플랫폼에서 입찰
  - [ ] c) 둘 다
- [ ] 입찰 프로세스 정의
  - [ ] 입찰가 입력 방식 결정 (직접 입력 / 자동 계산)
  - [ ] 입찰 전 확인 사항 정의 (마진율, 수수료 등)
  - [ ] 입찰 후 추적 기능 필요 여부 결정
- [ ] 입찰 알림 설정
  - [ ] 입찰 성공/실패 알림 필요 여부
  - [ ] 알림 방식 결정 (실시간 / 이메일 / 푸시)

**정의 결과 기록:**

```
[입찰 기능 요구사항]
- 입찰 방식: [선택한 옵션]
- 입찰 프로세스: [단계별 설명]
- 알림 설정: [방식 및 조건]
```

### B. 사용자 시나리오 정의

- [ ] 주요 사용 흐름 작성
  - 예: "포이즌에서 상품 검색 → 네이버 최저가 비교 → 마진 확인 → 포이즌에서 입찰"
- [ ] 입찰 대상 조건 정의
  - [ ] 모든 상품 vs 특정 조건(마진율 X% 이상)만
- [ ] 동시 입찰 지원 여부 결정
  - [ ] 여러 상품 동시 입찰 지원 여부

**시나리오 기록:**

```
[사용자 시나리오]
1. [주요 흐름 1]
2. [주요 흐름 2]
3. [예외 케이스]
```

---

## 3단계: 아키텍처 재검토를 위한 정보 수집

### A. 실시간성 요구사항 정의

- [ ] 입찰 상태 업데이트 방식 결정
  - [ ] a) 실시간 (WebSocket/SSE)
  - [ ] b) 폴링 (주기적 조회)
  - [ ] c) 수동 새로고침
- [ ] 가격 변동 모니터링 필요 여부
  - [ ] 실시간 모니터링 필요 여부
  - [ ] 알림 임계값 설정 (예: 마진율 20% 이상 도달 시)

**요구사항 기록:**

```
[실시간성 요구사항]
- 입찰 상태 업데이트: [선택한 방식]
- 가격 모니터링: [필요/불필요]
- 알림 임계값: [조건 정의]
```

### B. 데이터 저장 요구사항 정의

- [ ] 입찰 내역 저장 필요 여부 결정
  - [ ] 저장 필요 여부
  - [ ] 저장 기간 결정
- [ ] 검색 기록 저장 필요 여부 결정
  - [ ] 저장 필요 여부
  - [ ] 개인화 기능 필요 여부

**요구사항 기록:**

```
[데이터 저장 요구사항]
- 입찰 내역: [저장 여부, 기간]
- 검색 기록: [저장 여부, 개인화 여부]
```

---

## 4단계: 정보 정리 및 PRD 업데이트 준비

### A. 수집한 정보 정리

- [ ] 모든 확인 사항 문서화 완료
- [ ] API 엔드포인트 목록 정리
- [ ] 인증 방법 가이드 작성
- [ ] 제약사항 및 제한사항 정리

### B. PRD 업데이트 항목 확인

- [ ] 입찰 기능 명세 추가 준비 완료
- [ ] 기술 스택 정리 (Next.js 15로 통합)
- [ ] Poizon Open Platform API 연동 방법 명시 준비
- [ ] 아키텍처 다이어그램 업데이트 준비

---

## 우선 확인 항목 (최우선) ⭐

다음 3가지를 **가장 먼저** 확인하세요:

1. [x] **Poizon Open Platform에서 입찰(Bid) API가 제공되는가?**
   - 확인 위치: Documentation → API
   - 결과: [x] 제공됨 / [ ] 제공 안 됨 / [ ] 불명확
   - 상세: 자동 입찰(Submit Automatic Bidding), 수동 입찰(Manual Listing), 입찰 조회, 입찰 취소 API 모두 제공됨

2. [x] **API 인증 방법은 무엇인가?**
   - 확인 위치: Documentation → Authentication
   - 결과: [x] API Key / [ ] OAuth / [ ] 기타: ___________

3. [x] **입찰 기능을 사용하려면 어떤 계정 유형이 필요한가?**
   - 확인 위치: Console 또는 Documentation
   - 결과: [x] 판매자 계정 / [ ] 일반 계정 / [ ] 기타: ___________
   - 상세: 입찰 API 사용을 위해서는 반드시 Poizon 판매자 계정으로 등록해야 함

---

## 참고 자료

- Poizon Open Platform: https://open.poizon.com/
- Documentation: https://open.poizon.com/doc/list/documentationDetail/3
- Authentication: https://open.poizon.com/doc/list/documentationDetail/9
- API Introduction: https://open.poizon.com/doc/list/documentationDetail/15

---

## 진행 상황

- 시작일: ___________
- 예상 완료일: ___________
- 현재 진행률: ___%

---

**참고:** 각 항목을 확인한 후, 해당 체크박스를 체크하고 "확인 결과 기록" 섹션에 구체적인 정보를 기록하세요.

