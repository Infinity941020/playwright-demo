import { APIResponse, expect } from '@playwright/test';
import { expectStatus } from './commonAssertions';

// LoginのAPIの返事を確認する

const STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
} as const;

// ログインできたことを確認する（200、トークンが期待値と同じ）
export async function expectLoginSuccess(response: APIResponse, token: string) {

  expectStatus(response, STATUS.OK);

  const body = await response.json();

  expect(body.token).toBe(token);
}

// ログインできなかったことを確認する（400、エラーの文言が期待値と同じ）
export async function expectLoginBadRequest(response: APIResponse, error: string) {

  expectStatus(response, STATUS.BAD_REQUEST);

  const body = await response.json();

  expect(body.error).toBe(error);
}
