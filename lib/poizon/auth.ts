/**
 * @file lib/poizon/auth.ts
 * @description Poizon Open Platform API 인증 유틸리티
 *
 * Poizon Open Platform API는 API Key + Signature (서명 기반) 인증 방식을 사용합니다.
 *
 * 인증 절차:
 * 1. App Key와 App Secret 획득 (Console → Application Management)
 * 2. API 요청 시 General Parameters 포함:
 *    - app_key: Application identifier (필수)
 *    - access_token: Request token (선택, ERP/ISV는 필수)
 *    - timestamp: 현재 타임스탬프 (밀리초, 필수)
 *    - sign: 서명 (필수)
 *    - language: 언어 (zh, zh-TW, en, ja, ko, fr, 필수)
 *    - timeZone: 타임존 (필수)
 * 3. 서명 생성: 모든 파라미터를 정렬하여 서명 생성
 *
 * 참고 문서:
 * - Authentication: https://open.poizon.com/doc/list/documentationDetail/9
 * - FAQs: https://open.poizon.com/doc/list/supportDetail/21
 *
 * @dependencies
 * - crypto: Node.js 내장 모듈 (서명 생성용)
 */

import crypto from "crypto";

/**
 * Poizon API 인증 파라미터 타입
 */
export interface PoizonAuthParams {
  app_key: string;
  access_token?: string;
  timestamp: number;
  language: string;
  timeZone: string;
  [key: string]: string | number | undefined;
}

/**
 * Poizon API 서명 생성 함수
 *
 * 서명 생성 방법 (일반적인 API Key + Signature 패턴):
 * 1. app_key를 제외한 모든 파라미터를 키 이름 기준으로 정렬
 * 2. key=value 형태로 연결 (앰퍼샌드로 구분)
 * 3. App Secret을 마지막에 추가
 * 4. MD5 또는 SHA256 해시 생성
 *
 * 주의: 실제 서명 생성 방법은 Poizon API 문서를 확인해야 합니다.
 * Authentication 문서 Step 4를 참조하세요.
 *
 * @param params - API 요청 파라미터
 * @param appSecret - App Secret (환경 변수에서 가져옴)
 * @returns 서명 문자열
 */
export function generateSignature(
  params: PoizonAuthParams,
  appSecret: string
): string {
  // app_key를 제외한 모든 파라미터 추출
  const { app_key, sign, ...otherParams } = params;

  // 파라미터를 키 이름 기준으로 정렬
  const sortedKeys = Object.keys(otherParams).sort();

  // key=value 형태로 연결
  const queryString = sortedKeys
    .map((key) => {
      const value = otherParams[key];
      return value !== undefined ? `${key}=${value}` : "";
    })
    .filter((item) => item !== "")
    .join("&");

  // App Secret 추가
  const stringToSign = `${queryString}&app_secret=${appSecret}`;

  // MD5 해시 생성 (일반적인 패턴, 실제 방법은 API 문서 확인 필요)
  // 참고: Poizon API 문서에서 정확한 해시 방법 확인 필요
  const signValue = crypto.createHash("md5").update(stringToSign).digest("hex");

  return signValue.toUpperCase();
}

/**
 * Poizon API 인증 파라미터 생성
 *
 * @param additionalParams - 추가 파라미터 (app_key, timestamp, language, timeZone 제외)
 * @returns 인증 파라미터 객체 (sign 포함)
 */
export function createAuthParams(
  additionalParams: Record<string, string | number | undefined> = {}
): PoizonAuthParams & { sign: string } {
  const appKey = process.env.POIZON_APP_KEY;
  const appSecret = process.env.POIZON_APP_SECRET;

  if (!appKey || !appSecret) {
    throw new Error(
      "POIZON_APP_KEY and POIZON_APP_SECRET must be set in environment variables"
    );
  }

  // 현재 타임스탬프 (밀리초)
  const timestamp = Date.now();

  // 기본 파라미터
  const params: PoizonAuthParams = {
    app_key: appKey,
    timestamp,
    language: "ko", // 한국어
    timeZone: "Asia/Seoul", // 서울 타임존
    ...additionalParams,
  };

  // 서명 생성
  const sign = generateSignature(params, appSecret);

  return {
    ...params,
    sign,
  };
}

