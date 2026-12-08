import type { APIRequestContext, APIResponse } from '@playwright/test';

// APIごとにリクエストを送る。
// 接続先のホストとポートは、テストごとに起動するモックのサーバーに合わせて、通信の部品の作成時に決める。
const BASE_PATH = '/api';

export type ApiPayload = Record<string, unknown>;

export function executeLoginApi(request: APIRequestContext, payload: ApiPayload): Promise<APIResponse> {
  return request.post(`${BASE_PATH}/login`, { data: payload });
}

// ユーザーの情報を取得するだけで、変更はしない
export function executeGetUserApi(request: APIRequestContext, userId: number): Promise<APIResponse> {
  return request.get(`${BASE_PATH}/users/${userId}`);
}

// 本文がないときの返事を確認するため、本文に「null」を渡すと、本文なしで送る
export function executeAddCartApi(request: APIRequestContext, payload: ApiPayload | null): Promise<APIResponse> {
  return request.post(`${BASE_PATH}/cart`, { data: payload ?? undefined });
}

export function executeGetCartApi(request: APIRequestContext): Promise<APIResponse> {
  return request.get(`${BASE_PATH}/cart`);
}

export function executeDeleteCartApi(request: APIRequestContext, cartId: number): Promise<APIResponse> {
  return request.delete(`${BASE_PATH}/cart/${cartId}`);
}

// 本文がないときの返事を確認するため、本文に「null」を渡すと、本文なしで送る
export function executeCheckoutApi(request: APIRequestContext, payload: ApiPayload | null): Promise<APIResponse> {
  return request.post(`${BASE_PATH}/checkout`, { data: payload ?? undefined });
}

export type LogoutPayload = {
  body?: ApiPayload;
  token?: string;
};

// ログアウトのリクエストを送る。トークンを渡すとAuthorizationヘッダーに付け、本文を渡さなければ本文なしで送る
export function executeLogoutApi(request: APIRequestContext, payload: LogoutPayload = {}): Promise<APIResponse> {
  return request.post(`${BASE_PATH}/logout`, {
    data: payload.body,
    headers: payload.token !== undefined ? { Authorization: payload.token } : undefined,
  });
}
