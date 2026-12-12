import { APIResponse, expect } from '@playwright/test';

// 複数のAPIで共通に使う確認。
// 型の一致も比較に含まれるため、レスポンスの項目は、形ではなく値で確認する

export function expectStatus(response: APIResponse, expectedStatus: number) {
  expect(response.status()).toBe(expectedStatus);
}
