import { APIResponse, expect } from '@playwright/test';
import { expectStatus } from './commonAssertions';

// LogoutのAPIの返事を確認する

const STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
} as const;

// ログアウトできたことを確認する（200、successがtrue）
export async function expectLogoutSuccess(response: APIResponse) {

  expectStatus(response, STATUS.OK);

  const body = await response.json();

  expect(body.success).toBe(true);
}

// 認証されていないとして断られたことを確認する（401、エラーの文言が期待値と同じ）
export async function expectLogoutUnauthorized(response: APIResponse, error: string) {

  expectStatus(response, STATUS.UNAUTHORIZED);

  const body = await response.json();

  expect(body.error).toBe(error);
}

// 正しくないリクエストとして断られたことを確認する（400、エラーの文言が期待値と同じ）
export async function expectLogoutBadRequest(response: APIResponse, error: string) {

  expectStatus(response, STATUS.BAD_REQUEST);

  const body = await response.json();

  expect(body.error).toBe(error);
}
