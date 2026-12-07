import { APIResponse, expect } from '@playwright/test';

// 複数の API で共通に使う確認。
// 値が一致すれば型も一致するため、レスポンスの項目は、形ではなく値で確認する

export function expectStatus(response: APIResponse, expectedStatus: number) {
  expect(response.status()).toBe(expectedStatus);
}
