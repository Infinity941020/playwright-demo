// LogoutのAPIのテスト
import { test } from '../../fixtures/apiFixture';
import {
  expectLogoutBadRequest,
  expectLogoutSuccess,
  expectLogoutUnauthorized,
} from '../../utils/apiAssertions/logoutAssertions';

// Authorizationヘッダーに付ける値。モックは、ヘッダーの有無だけで判定する
const TOKEN = 'Bearer mock-token';

test.describe('Logout API', () => {

  test('TC-API-LOGOUT-001：トークンがあり本文が空なら、ログアウトできること', async ({ api }) => {

    // トークンのみを渡し、本文なしでリクエストを送信する
    const response = await api.logout({ token: TOKEN });

    await expectLogoutSuccess(response);
  });

  test('TC-API-LOGOUT-002：トークンがないと、401 とエラーが返ること', async ({ api }) => {

    const response = await api.logout();

    await expectLogoutUnauthorized(response, 'unauthorized');
  });

  test('TC-API-LOGOUT-003：本文が空でないと、400 とエラーが返ること', async ({ api }) => {

    const response = await api.logout({ body: { invalid: 'data' }, token: TOKEN });

    await expectLogoutBadRequest(response, 'invalid request');
  });
});
