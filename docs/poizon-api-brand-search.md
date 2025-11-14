# Poizon API - 브랜드 검색 관련 API 정리

이 문서는 Poizon Open Platform API의 브랜드 검색 관련 API 3개의 파라미터와 응답 구조를 정리합니다.

**작성일:** 2025-01-XX  
**문서 참조:** https://open.poizon.com/doc/

---

## 1. Query Spu Information by Brand ID - Batch (브랜드 ID로 SPU 정보 조회 - 일괄)

### 엔드포인트
```
POST /dop/api/v1/pop/api/v1/intl-commodity/intl/spu/spu-basic-info/by-brandId
```

전체 URL: `https://open.poizon.com/dop/api/v1/pop/api/v1/intl-commodity/intl/spu/spu-basic-info/by-brandId`

### 필수 파라미터 (Required)

#### General Parameters (공통)
- `app_key`: String - Application identifier
  - 예시: `app_key=your_app_key`
- `sign`: String - Signature (인증 서명)
  - 서명 생성 방법: https://open.poizon.com/doc/list/documentationDetail/9, Step 4 참조
  - 예시: `sign=the_sign_string`

#### Business Parameters (비즈니스)
- `brandIdList`: Array - BrandId list, maximum size is 20
  - 예시: `brandIdList=[120019388]`
- `pageNum`: Integer - Page number
  - 예시: `pageNum=1`

### 선택 파라미터 (Optional)

#### General Parameters
- `access_token`: String - Request token
  - 예시: `access_token=your_access_token`
- `timestamp`: Long - Current timestamp (milliseconds)
  - 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있음
- `language`: String - Language (zh, zh-TW, en, ja, ko, fr)
  - 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있음
- `timeZone`: String - Time zone
  - 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있음

#### Business Parameters
- `region`: String - Seller's shipping origin
  - 가능한 값: US, CN, HK, TW, MO, JP, KR, FR, IT, GB, ES, DE
  - Ship-to-Verify: 판매자 자유 선택 또는 설정에 따름
  - Consignment: Consignment가 저장된 창고
  - 예시: `region=US`
- `language`: String - Language
  - 가능한 값: zh, zh-TW, en, ja, ko, fr
  - 예시: `language=en`
- `pageSize`: Integer - Page size
  - 기본값: 20
  - 최대값: 100
  - 예시: `pageSize=10`
- `sellerId`: Integer - Seller ID ⚠️ 확인 필요
  - Request sample에 포함되어 있으나 Business Parameters에 명시되지 않음
  - 예시: `sellerId=10002375`

### 요청 예시 (Request Sample)

```json
{
  "language": "en",
  "brandIdList": [120019388],
  "pageNum": 1,
  "pageSize": 10,
  "sellerId": 10002375,
  "region": "US"
}
```

### 응답 구조 (Response Structure)

#### 성공 응답 (200 OK)

```json
{
  "code": 200,
  "data": {
    "pageNum": 1,
    "pageSize": 0,
    "total": 1,
    "pages": 1,
    "contents": [
      {
        "regionSpuId": 30035062,
        "globalSpuId": 12000019388,
        "dwSpuId": 9261,
        "level1CategoryId": 29,
        "level1CategoryName": "shoes",
        "level2CategoryId": 35,
        "level2CategoryName": "Casual Shoes",
        "categoryId": 38,
        "categoryName": "Skateboarding Shoes",
        "brandId": 2,
        "brandName": "Puma",
        "fitId": 3,
        "fit": "女",
        "title": "Puma Suede Platform 蕾哈娜 樱花粉 松糕鞋",
        "logoUrl": "https://cdn.poizon.com/pro-img/origin-img/20210201/aff7a250b40a4d009f8818939bf1133e.jpg",
        "articleNumber": "363663-02",
        "otherNumbers": "",
        "cargoNumbers": "",
        "status": 1,
        "buyStatus": 0,
        "createTime": "2022-04-24 15:33:29.000",
        "modifyTime": "2024-05-22 13:35:30.000",
        "userCanBidding": false,
        "userApplySource": [],
        "forFilingInfoDTOList": []
      }
    ]
  }
}
```

#### 응답 필드 설명

**최상위 레벨:**
- `code`: Number - 응답 코드 (200: 성공)
- `data`: Object - 응답 데이터

**data 객체:**
- `pageNum`: Number - 현재 페이지 번호
- `pageSize`: Number - 페이지당 항목 수
- `total`: Number - 전체 항목 수
- `pages`: Number - 전체 페이지 수
- `contents`: Array - SPU 목록

**contents 배열의 각 항목 (SPU 정보):**
- `regionSpuId`: Number - 지역 SPU ID
- `globalSpuId`: Number - 전역 SPU ID ⭐ (SKU 조회 시 필요)
- `dwSpuId`: Number - DW SPU ID
- `level1CategoryId`: Number - 1단계 카테고리 ID
- `level1CategoryName`: String - 1단계 카테고리명
- `level2CategoryId`: Number - 2단계 카테고리 ID
- `level2CategoryName`: String - 2단계 카테고리명
- `categoryId`: Number - 카테고리 ID
- `categoryName`: String - 카테고리명
- `brandId`: Number - 브랜드 ID
- `brandName`: String - 브랜드명
- `fitId`: Number - Fit ID
- `fit`: String - Fit 정보 (예: "女")
- `title`: String - 상품명
- `logoUrl`: String - 상품 이미지 URL
- `articleNumber`: String - 품번 ⭐
- `otherNumbers`: String - 기타 번호
- `cargoNumbers`: String - 화물 번호
- `status`: Number - 상태
- `buyStatus`: Number - 구매 상태
- `createTime`: String - 생성 시간
- `modifyTime`: String - 수정 시간
- `userCanBidding`: Boolean - 사용자 입찰 가능 여부
- `userApplySource`: Array - 사용자 적용 소스 목록
- `forFilingInfoDTOList`: Array - 파일링 정보 목록

### 주요 필드 매핑 (프로젝트 타입으로 변환 시)

| API 응답 필드 | PoizonProduct 필드 | 비고 |
|-------------|-------------------|------|
| `articleNumber` | `sku` | 품번 |
| `title` | `productName` | 상품명 |
| `brandName` | `brand` | 브랜드명 |
| `categoryName` | `category` | 카테고리명 |
| `logoUrl` | `imageUrl` | 이미지 URL |
| `globalSpuId` | - | SKU 조회 시 사용 |

---

## 2. Query by Brand ID and Language (브랜드 ID와 언어로 조회)

### 엔드포인트
```
POST /dop/api/v1/pop/api/v1/intl-commodity/intl/brand/query/by-id
```

전체 URL: `https://open.poizon.com/dop/api/v1/pop/api/v1/intl-commodity/intl/brand/query/by-id`

### 필수 파라미터 (Required)

#### General Parameters (공통)
- `app_key`: String - Application identifier
  - 예시: `app_key=your_app_key`
- `sign`: String - Signature (인증 서명)
  - 서명 생성 방법: https://open.poizon.com/doc/list/documentationDetail/9, Step 4 참조
  - 예시: `sign=the_sign_string`

#### Business Parameters (비즈니스)
- `brandIds`: Array - Brand ID list, maximum size is 50
  - 예시: `brandIds=[2]`

### 선택 파라미터 (Optional)

#### General Parameters
- `access_token`: String - Request token
  - 예시: `access_token=your_access_token`
- `timestamp`: Long - Current timestamp (milliseconds)
  - 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있음
- `language`: String - Language (zh, zh-TW, en, ja, ko, fr)
  - 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있음
- `timeZone`: String - Time zone
  - 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있음

#### Business Parameters
- `language`: String - Language
  - 가능한 값: zh, zh-TW, en, ja, ko, fr
  - 예시: `language=en`

### 요청 예시 (Request Sample)

```json
{
  "brandIds": [2]
}
```

### 응답 구조 (Response Structure)

#### 성공 응답 (200 OK)

```json
{
  "code": 200,
  "data": [
    {
      "id": 2,
      "name": "Puma",
      "logoUrl": "https://cdn.poizon.com/source-img/brand-img//1c7e3ac7c0f447858d049fc96d4fa566-2.png",
      "isShow": 1,
      "isShowStory": 0,
      "isShowLogo": 1,
      "articleNumberTip": "Please enter the correct article number, e.g., 123456-78",
      "articleNumberLen": 9,
      "sort": 92,
      "storyDetail": "test",
      "allowMultiBidding": 0
    }
  ]
}
```

#### 응답 필드 설명

**최상위 레벨:**
- `code`: Number - 응답 코드 (200: 성공)
- `data`: Array - 브랜드 정보 목록

**data 배열의 각 항목 (브랜드 정보):**
- `id`: Number - 브랜드 ID ⭐
- `name`: String - 브랜드명
- `logoUrl`: String - 브랜드 로고 URL
- `isShow`: Number - 표시 여부
- `isShowStory`: Number - 스토리 표시 여부
- `isShowLogo`: Number - 로고 표시 여부
- `articleNumberTip`: String - 품번 입력 안내 문구
- `articleNumberLen`: Number - 품번 길이
- `sort`: Number - 정렬 순서
- `storyDetail`: String - 스토리 상세 정보
- `allowMultiBidding`: Number - 다중 입찰 허용 여부

### 주요 필드 매핑

| API 응답 필드 | 용도 | 비고 |
|-------------|------|------|
| `id` | 브랜드 ID | SPU 조회 시 사용 |
| `name` | 브랜드명 | UI 표시용 |

---

## 3. Query Sku&Spu Information by Brand Official Item Number (품번으로 SKU/SPU 정보 조회)

### 엔드포인트
```
POST /dop/api/v1/pop/api/v1/intl-commodity/intl/sku/sku-basic-info/by-article-number
```

전체 URL: `https://open.poizon.com/dop/api/v1/pop/api/v1/intl-commodity/intl/sku/sku-basic-info/by-article-number`

### 필수 파라미터 (Required)

#### General Parameters (공통)
- `app_key`: String - Application identifier
  - 예시: `app_key=your_app_key`
- `sign`: String - Signature (인증 서명)
  - 서명 생성 방법: https://open.poizon.com/doc/list/documentationDetail/9, Step 4 참조
  - 예시: `sign=the_sign_string`

#### Business Parameters (비즈니스)
- `articleNumber`: String - Brand official item number (품번)
  - 예시: `articleNumber=CZ3596-100`
- `region`: String - Seller's shipping origin
  - 가능한 값: US, CN, HK, TW, MO, JP, KR, FR, IT, GB, ES, DE
  - Ship-to-Verify: 판매자 자유 선택 또는 설정에 따름
  - Consignment: Consignment가 저장된 창고
  - 예시: `region=US`

### 선택 파라미터 (Optional)

#### General Parameters
- `access_token`: String - Request token
  - 예시: `access_token=your_access_token`
- `timestamp`: Long - Current timestamp (milliseconds)
  - 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있음
- `language`: String - Language (zh, zh-TW, en, ja, ko, fr)
  - 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있음
- `timeZone`: String - Time zone
  - 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있음

#### Business Parameters
- `sellerStatusEnable`: Boolean - Seller business line product status
  - 예시: `sellerStatusEnable=false`
- `buyStatusEnable`: Boolean - Buyer business line product status
  - 예시: `buyStatusEnable=false`
- `language`: String - Language
  - 가능한 값: zh, zh-TW, en, ja, ko, fr
  - 예시: `language=en`
- `sellerId`: Integer - Seller ID ⚠️ 확인 필요
  - Request sample에 포함되어 있으나 Business Parameters에 명시되지 않음
  - 예시: `sellerId=10002375`

### 요청 예시 (Request Sample)

```json
{
  "articleNumber": "363663-02",
  "sellerStatusEnable": false,
  "buyStatusEnable": false,
  "sellerId": 10002375,
  "region": "US"
}
```

### 응답 구조 (Response Structure)

#### 성공 응답 (200 OK)

```json
{
  "trace_id": "0a5840f36711fc9d6867b08133569eb0",
  "code": 200,
  "data": [
    {
      "spuInfo": {
        "level2CategoryName": "Sneakers",
        "fitId": 2,
        "level1CategoryName": "shoes",
        "language": "en",
        "showApplyButton": true,
        "title": "陈旋-测试鞋尺码规则-勿改",
        "categoryName": "Basketball Shoes",
        "modifyTime": "2024-10-14 14:02:43.000",
        "articleNumber": "cxShoesSizeRule",
        "regionSpuId": 30741404,
        "cargoNumbers": "",
        "forFilingInfoDTOList": [],
        "level1CategoryId": 29,
        "brandName": "Li Ning",
        "otherNumbers": "",
        "dwSpuId": 1001019778,
        "logoUrl": "https://cdn.poizon.com/pro-img/origin-img/20231106/c30eb8721f6d4537af3f9268e2dafce0.jpeg",
        "userCanBidding": false,
        "createTime": "2023-11-06 20:18:02.000",
        "brandId": 33,
        "buyStatus": 0,
        "spuId": 1001019778,
        "level2CategoryId": 30,
        "globalSpuId": 3000000388,
        "categoryId": 31,
        "status": 6
      },
      "spuId": 1001019778,
      "region": "US",
      "globalSpuId": 3000000388,
      "skuInfoList": [
        {
          "regionSkuId": 602931884,
          "dwSkuId": 6040943139,
          "sort": 8,
          "logoUrl": "https://cdn.poizon.com/pro-img/origin-img/20231106/c30eb8721f6d4537af3f9268e2dafce0.jpeg",
          "barCode": "",
          "extCode": "6040943139",
          "regionSalePvInfoList": [
            {
              "level": 1,
              "regionSkuId": 602931884,
              "propertyValueId": 35392068,
              "name": "Color",
              "language": "en",
              "sort": 1,
              "value": "Advanced Black",
              "definitionId": 1
            },
            {
              "level": 2,
              "regionSkuId": 602931884,
              "propertyValueId": 35392070,
              "name": "Size-lizza",
              "language": "en",
              "sort": 3,
              "value": "39",
              "definitionId": 6,
              "sizeInfos": [
                {
                  "sizeKey": "US",
                  "value": "5.5"
                },
                {
                  "sizeKey": "US Men",
                  "value": "6.5"
                },
                {
                  "sizeKey": "EU",
                  "value": "39"
                },
                {
                  "sizeKey": "UK",
                  "value": "10"
                },
                {
                  "sizeKey": "CHN",
                  "value": "39"
                }
              ]
            }
          ],
          "minPrice": {},
          "buyStatus": 1,
          "userHasBid": false,
          "skuId": 6040943139,
          "globalSkuId": 3000000588,
          "status": 0
        }
      ]
    }
  ]
}
```

#### 응답 필드 설명

**최상위 레벨:**
- `trace_id`: String - 추적 ID
- `code`: Number - 응답 코드 (200: 성공)
- `data`: Array - SPU/SKU 정보 목록

**data 배열의 각 항목:**

**spuInfo 객체 (SPU 정보):**
- `globalSpuId`: Number - 전역 SPU ID
- `regionSpuId`: Number - 지역 SPU ID
- `spuId`: Number - SPU ID
- `dwSpuId`: Number - DW SPU ID
- `articleNumber`: String - 품번 ⭐
- `title`: String - 상품명
- `brandId`: Number - 브랜드 ID
- `brandName`: String - 브랜드명
- `categoryId`: Number - 카테고리 ID
- `categoryName`: String - 카테고리명
- `level1CategoryId`: Number - 1단계 카테고리 ID
- `level1CategoryName`: String - 1단계 카테고리명
- `level2CategoryId`: Number - 2단계 카테고리 ID
- `level2CategoryName`: String - 2단계 카테고리명
- `logoUrl`: String - 상품 이미지 URL
- `fitId`: Number - Fit ID
- `status`: Number - 상태
- `buyStatus`: Number - 구매 상태
- `userCanBidding`: Boolean - 사용자 입찰 가능 여부
- `createTime`: String - 생성 시간
- `modifyTime`: String - 수정 시간

**skuInfoList 배열 (SKU 목록):**
각 SKU 항목:
- `globalSkuId`: Number - 전역 SKU ID ⭐
- `regionSkuId`: Number - 지역 SKU ID
- `skuId`: Number - SKU ID
- `dwSkuId`: Number - DW SKU ID
- `logoUrl`: String - SKU 이미지 URL
- `barCode`: String - 바코드
- `extCode`: String - 확장 코드
- `minPrice`: Object - 최저가 정보 (빈 객체일 수 있음)
- `buyStatus`: Number - 구매 상태
- `userHasBid`: Boolean - 사용자 입찰 여부
- `status`: Number - 상태
- `sort`: Number - 정렬 순서
- `regionSalePvInfoList`: Array - **사이즈 및 컬러 정보 포함** ⭐⭐⭐

**regionSalePvInfoList 배열 (사이즈/컬러 정보):**
각 항목:
- `level`: Number - 레벨 (1: 컬러, 2: 사이즈, 3: 기타)
- `name`: String - 속성명 ("Color", "Size-lizza" 등)
- `value`: String - 속성값 (컬러명 또는 사이즈값)
- `language`: String - 언어
- `sort`: Number - 정렬 순서
- `definitionId`: Number - 정의 ID
- `sizeInfos`: Array - **사이즈 정보 (level 2일 때만)** ⭐
  - `sizeKey`: String - 사이즈 키 (US, EU, UK, CHN 등)
  - `value`: String - 사이즈 값

### 주요 필드 매핑 (프로젝트 타입으로 변환 시)

| API 응답 필드 | PoizonProduct 필드 | 비고 |
|-------------|-------------------|------|
| `spuInfo.articleNumber` | `sku` | 품번 |
| `spuInfo.title` | `productName` | 상품명 |
| `spuInfo.brandName` | `brand` | 브랜드명 |
| `spuInfo.categoryName` | `category` | 카테고리명 |
| `spuInfo.logoUrl` | `imageUrl` | 이미지 URL |
| `skuInfoList[].globalSkuId` | `globalSkuId` | 전역 SKU ID |
| `skuInfoList[].regionSalePvInfoList` | `size`, `color` | **사이즈/컬러 정보** ⭐ |

### 사이즈 및 컬러 정보 추출 방법

**컬러 정보:**
```typescript
const colorInfo = skuInfo.regionSalePvInfoList.find(
  item => item.level === 1 && item.name === "Color"
);
const color = colorInfo?.value; // 예: "Advanced Black"
```

**사이즈 정보:**
```typescript
const sizeInfo = skuInfo.regionSalePvInfoList.find(
  item => item.level === 2 && item.name.includes("Size")
);
const size = sizeInfo?.value; // 예: "39"
const sizeInfos = sizeInfo?.sizeInfos; // 다양한 사이즈 키/값 쌍
```

---

## 공통 참고사항

### General Parameters 설명
- 모든 API 요청에 공통으로 포함되는 파라미터입니다.
- `app_key`와 `sign`은 인증을 위해 필수입니다.
- `sign` 생성 방법: https://open.poizon.com/doc/list/documentationDetail/9, Step 4 참조
- `timestamp`, `language`, `timeZone`은 프로젝트의 `createAuthParams()` 함수에서 자동으로 추가될 수 있습니다.

### Region 파라미터
- 판매자 배송 지역을 지정합니다.
- Ship-to-Verify: 판매자 자유 선택 또는 설정에 따름
- Consignment: Consignment가 저장된 창고

### Language 파라미터
- 지원 언어: zh, zh-TW, en, ja, ko, fr

### Pagination
- `pageNum`: 페이지 번호 (1부터 시작)
- `pageSize`: 페이지당 항목 수 (기본값: 20, 최대: 100)

### 브랜드 검색 프로세스
1. 브랜드명 → 브랜드 ID 조회 (별도 API 필요)
2. 브랜드 ID → SPU 목록 조회 (이 API 사용)
3. SPU → SKU 목록 조회 (별도 API 필요)

---

## 확인 필요 사항

1. **General Parameters:**
   - `timestamp`, `language`, `timeZone`이 이 API에서도 필수인지 확인 필요
   - 프로젝트의 `createAuthParams()`에서 자동 추가되는지 확인

2. **Business Parameters:**
   - `sellerId`가 선택 파라미터인지 확인 필요
   - Request sample에 포함되어 있으나 Business Parameters에 명시되지 않음

3. **응답 구조:**
   - `pageSize`가 응답에서 0으로 반환되는 이유 확인 필요
   - `forFilingInfoDTOList`의 구조 확인 필요

---

## 다음 단계

1. 나머지 2개 API 문서 확인 및 작성
2. 실제 API 호출 테스트 후 응답 구조 검증
3. 타입 정의 업데이트 (`types/poizon.ts`)
4. Server Action 구현 (`actions/poizon/search-products.ts`)

---

## 변경 이력

| 날짜 | 변경 내용 | 작성자 |
|------|----------|--------|
| 2025-01-XX | 초안 작성 (API 3개 완료) | - |
| 2025-01-XX | API 2, 3 추가 (브랜드 ID 조회, 품번으로 SKU/SPU 조회) | - |
