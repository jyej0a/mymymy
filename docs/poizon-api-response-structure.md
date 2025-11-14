# Poizon Open Platform API 응답 구조 문서

이 문서는 Poizon Open Platform API의 실제 응답 구조를 문서화합니다.
실제 API 호출 후 응답 데이터를 수집하여 이 문서를 업데이트해야 합니다.

**마지막 업데이트**: 2025-01-XX  
**상태**: 초안 작성 (실제 API 응답 대기 중)

---

## 1. 상품 검색 API (`/intl-commodity`)

### 1.1 품번(articleNumber)으로 검색

**요청 파라미터:**
```typescript
{
  articleNumber: string; // 예: "DM9652-100"
}
```

**예상 응답 구조:**
```typescript
// 단일 상품 또는 배열
PoizonApiSkuResponse | PoizonApiSkuResponse[]
```

**PoizonApiSkuResponse 타입:**
```typescript
interface PoizonApiSkuResponse {
  globalSkuId?: number;
  skuId?: number;
  articleNumber?: string; // 품번
  productName?: string;
  productNameEn?: string;
  brandName?: string;
  category?: string;
  minPrice?: number; // 최저가
  currency?: string;
  salesVolume?: number;
  bidCount?: number;
  imageUrl?: string;
  releaseDate?: string;
  [key: string]: unknown; // 추가 필드 가능
}
```

**실제 API 응답 예시:**
```json
// TODO: 실제 API 호출 후 응답 예시 추가
```

**필드 매핑 관계:**
| API 응답 필드 | PoizonProduct 필드 | 비고 |
|-------------|-------------------|------|
| `articleNumber` | `sku` | 필수 |
| `globalSkuId` | `globalSkuId` | 선택 |
| `productName` 또는 `productNameEn` | `productName` | 필수 |
| `productNameEn` | `productNameEn` | 선택 |
| `brandName` | `brand` | 선택 |
| `category` | `category` | 선택 |
| `minPrice` | `lowestBidPrice` | 필수 (기본값: 0) |
| `currency` | `currency` | 기본값: "CNY" |
| `salesVolume` | `salesVolume` | 기본값: 0 |
| `bidCount` | `bidCount` | 선택 |
| `imageUrl` | `imageUrl` | 선택 |
| `releaseDate` | `releaseDate` | 선택 |

**타입 정의와 실제 응답의 차이점:**
- TODO: 실제 API 호출 후 확인 필요

---

### 1.2 브랜드명으로 검색 (3단계 프로세스)

#### 1단계: 브랜드명 → 브랜드 ID

**요청 파라미터:**
```typescript
{
  brandName: string; // 예: "Nike"
}
```

**예상 응답 구조:**
```typescript
{
  brandId?: number;
  [key: string]: unknown;
}
```

**실제 API 응답 예시:**
```json
// TODO: 실제 API 호출 후 응답 예시 추가
```

#### 2단계: 브랜드 ID → SPU 목록

**요청 파라미터:**
```typescript
{
  brandId: number;
}
```

**예상 응답 구조:**
```typescript
{
  globalSpuId?: number;
  [key: string]: unknown;
} | Array<{
  globalSpuId?: number;
  [key: string]: unknown;
}>
```

**실제 API 응답 예시:**
```json
// TODO: 실제 API 호출 후 응답 예시 추가
```

#### 3단계: SPU → SKU 목록

**요청 파라미터:**
```typescript
{
  globalSpuId: number;
}
```

**예상 응답 구조:**
```typescript
PoizonApiSkuResponse | PoizonApiSkuResponse[]
```

**실제 API 응답 예시:**
```json
// TODO: 실제 API 호출 후 응답 예시 추가
```

---

## 2. 최저가 추천 API (`/recommend-bid/price`)

**요청 파라미터:**
```typescript
{
  globalSkuId: number;
  // 추가 파라미터 가능 (countryCode, currency 등)
}
```

**예상 응답 구조:**
```typescript
PoizonApiListingRecommendationsResponse
```

**PoizonApiListingRecommendationsResponse 타입:**
```typescript
interface PoizonApiListingRecommendationsResponse {
  globalSkuId?: number;
  globalMinPrice?: number;
  localMinPrice?: number;
  otherPlatformMinPrice?: number;
  usMinPrice?: number;
  currency?: string;
  region?: string;
  [key: string]: unknown;
}
```

**실제 API 응답 예시:**
```json
// TODO: 실제 API 호출 후 응답 예시 추가
// PRD.md 5.5 참고:
// {
//   "globalSkuId": 12000001925,
//   "globalMinPrice": 15400,
//   "localMinPrice": 15400,
//   "otherPlatformMinPrice": 5400,
//   "usMinPrice": 5400,
//   "currency": "USD",
//   "region": "US"
// }
```

**필드 매핑 관계:**
| API 응답 필드 | PoizonListingRecommendations 필드 | 비고 |
|-------------|----------------------------------|------|
| `globalSkuId` | `globalSkuId` | 필수 |
| `globalMinPrice` | `globalMinPrice` | 필수 (기본값: 0) |
| `localMinPrice` | `localMinPrice` | 필수 (기본값: 0) |
| `otherPlatformMinPrice` | `otherPlatformMinPrice` | 선택 |
| `usMinPrice` | `usMinPrice` | 선택 |
| `currency` | `currency` | 기본값: "CNY" |
| `region` | `region` | 기본값: "CN" |

**타입 정의와 실제 응답의 차이점:**
- TODO: 실제 API 호출 후 확인 필요

---

## 3. 상품 상세 조회 API (`/intl-commodity`)

**요청 파라미터:**
```typescript
{
  globalSkuId: number;
  // 추가 파라미터 가능
}
```

**예상 응답 구조:**
```typescript
PoizonApiProductDetailResponse
```

**PoizonApiProductDetailResponse 타입:**
```typescript
interface PoizonApiProductDetailResponse {
  globalSkuId?: number;
  skuId?: number;
  articleNumber?: string; // 품번
  productName?: string;
  productNameEn?: string;
  brandName?: string;
  category?: string;
  minPrice?: number; // 최저가
  currency?: string;
  salesVolume?: number;
  bidCount?: number;
  imageUrl?: string;
  imageUrls?: string[]; // 이미지 URL 배열
  releaseDate?: string;
  description?: string;
  specifications?: Record<string, unknown>;
  [key: string]: unknown;
}
```

**실제 API 응답 예시:**
```json
// TODO: 실제 API 호출 후 응답 예시 추가
```

**필드 매핑 관계:**
| API 응답 필드 | PoizonProduct 필드 | 비고 |
|-------------|-------------------|------|
| `articleNumber` | `sku` | 필수 |
| `globalSkuId` | `globalSkuId` | 선택 |
| `productName` 또는 `productNameEn` | `productName` | 필수 |
| `productNameEn` | `productNameEn` | 선택 |
| `brandName` | `brand` | 선택 |
| `category` | `category` | 선택 |
| `minPrice` | `lowestBidPrice` | 필수 (기본값: 0) |
| `currency` | `currency` | 기본값: "CNY" |
| `salesVolume` | `salesVolume` | 기본값: 0 |
| `bidCount` | `bidCount` | 선택 |
| `imageUrl` 또는 `imageUrls[0]` | `imageUrl` | 선택 |
| `releaseDate` | `releaseDate` | 선택 |

**타입 정의와 실제 응답의 차이점:**
- TODO: 실제 API 호출 후 확인 필요

---

## 4. 공통 응답 구조

### 4.1 성공 응답

**예상 구조:**
```typescript
interface PoizonApiResponse<T> {
  code: number; // 200 (성공)
  message: string;
  data: T;
  success: boolean; // true
}
```

**실제 응답 예시:**
```json
// TODO: 실제 API 호출 후 응답 예시 추가
```

### 4.2 에러 응답

**예상 구조:**
```typescript
interface PoizonApiErrorResponse {
  code: number; // 400, 401, 403, 404, 429, 500 등
  message: string;
  success: boolean; // false
  data?: unknown;
}
```

**에러 코드:**
- `200`: 성공
- `400`: 잘못된 요청
- `401`: 인증 실패
- `403`: 접근 거부
- `404`: 리소스를 찾을 수 없음
- `429`: Rate Limit 초과
- `500`: 서버 오류
- `503`: 서비스 일시 중단

**실제 에러 응답 예시:**
```json
// TODO: 실제 API 호출 후 에러 응답 예시 추가
```

---

## 5. 데이터 수집 가이드

### 5.1 테스트 품번 목록

실제 API 테스트에 사용할 품번:
- `DM9652-100` (Nike Dunk Low Panda) - PRD.md 예시
- TODO: 추가 테스트 품번 수집

### 5.2 테스트 브랜드 목록

실제 API 테스트에 사용할 브랜드:
- `Nike`
- `Jordan`
- `Adidas`
- TODO: 추가 테스트 브랜드 수집

### 5.3 데이터 수집 체크리스트

- [ ] 상품 검색 API (품번) - 실제 응답 수집
- [ ] 상품 검색 API (브랜드명) - 3단계 모두 응답 수집
- [ ] 최저가 추천 API - 실제 응답 수집
- [ ] 상품 상세 조회 API - 실제 응답 수집
- [ ] 에러 케이스 응답 수집 (잘못된 품번, 존재하지 않는 상품 등)
- [ ] Rate Limit 에러 응답 수집

---

## 6. 타입 정의 업데이트 가이드

실제 API 응답을 수집한 후 다음 파일들을 업데이트해야 합니다:

1. **`actions/poizon/search-products.ts`**
   - `PoizonApiSkuResponse` 인터페이스 수정
   - `transformApiResponseToProduct` 함수 수정

2. **`actions/poizon/get-listing-recommendations.ts`**
   - `PoizonApiListingRecommendationsResponse` 인터페이스 수정
   - `transformApiResponseToRecommendations` 함수 수정

3. **`actions/poizon/get-product-detail.ts`**
   - `PoizonApiProductDetailResponse` 인터페이스 수정
   - `transformApiResponseToProduct` 함수 수정

4. **`types/poizon.ts`**
   - `PoizonProduct` 인터페이스 검증 및 수정
   - `PoizonListingRecommendations` 인터페이스 검증 및 수정

---

## 7. 알려진 이슈 및 제한사항

### 7.1 현재 알려진 이슈

- 실제 API 응답 구조가 아직 확인되지 않음
- 타입 정의가 예상 구조를 기반으로 작성됨
- 필드 매핑이 실제 응답과 다를 수 있음

### 7.2 제한사항

- Rate Limit: 초당 5 requests, 분당 300 requests
- 테스트 시 Rate Limit 주의 필요
- IP Whitelist 설정 필요 (최대 20개 IP)

---

## 8. 참고 자료

- [PRD.md](./PRD.md) - 제품 요구사항 문서
- [TODO.md](./TODO.md) - 개발 작업 체크리스트
- Poizon Open Platform API 문서: https://open.poizon.com/doc/list/documentationDetail/15
- Poizon API 인증 문서: https://open.poizon.com/doc/list/documentationDetail/9

---

**다음 단계:**
1. 실제 Poizon API 호출 테스트 실행
2. 응답 데이터 수집 및 이 문서 업데이트
3. 타입 정의 및 변환 로직 수정
4. 검증 유틸리티 개발

