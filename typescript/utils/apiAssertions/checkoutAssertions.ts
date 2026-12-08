import { APIResponse, expect } from '@playwright/test';
import { expectStatus } from './commonAssertions';

// CheckoutのAPIの返事を確認する

const STATUS = {
  CREATED: 201,
  BAD_REQUEST: 400,
} as const;

// 購入できたことを確認する（201、successがtrue、checkoutIdが整数、ほかの項目が送った値と同じ）
export async function expectCheckoutSuccess(
  response: APIResponse,
  cartId: number,
  userId: number,
  totalPrice: number,
) {

  expectStatus(response, STATUS.CREATED);

  const body = await response.json();

  expect(body.success).toBe(true);
  expect(
    Number.isInteger(body.checkoutId),
    `checkoutId が整数であること（実際の値：${JSON.stringify(body.checkoutId)}）`,
  ).toBe(true);
  expect(body.cartId).toBe(cartId);
  expect(body.userId).toBe(userId);
  expect(body.totalPrice).toBe(totalPrice);
}

// 購入できなかったことを確認する（400、エラーの文言が期待値と同じ）
export async function expectCheckoutBadRequest(response: APIResponse, error: string) {

  expectStatus(response, STATUS.BAD_REQUEST);

  const body = await response.json();

  expect(body.error).toBe(error);
}
