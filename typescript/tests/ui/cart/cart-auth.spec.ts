// Cart画面を、ログインせずに開いたときのテスト。
// ログインした状態を引き継がないように、ログイン済みの画面を用意する部品は使わない
import { test } from '@playwright/test';
import { CartFlow } from '../../../flows/CartFlow';
import { LoginFlow } from '../../../flows/LoginFlow';
import { expectLoginErrorMessage, expectOnLoginPage } from '../../../utils/uiAssertions/loginAssertions';
import { messages } from '../../../data/messages';

// URLの定義の誤りに気付けるように、期待値のパスはURLの定義から作らず直接記述する
const notLoggedInMessage = messages.login.notLoggedIn.replace('{path}', '/cart.html');

test.describe('Cart画面の認証', () => {

  test('TC-CART-011：未ログインで直接アクセスすると、Login画面へ戻されること', async ({ page }) => {

    const cartFlow = new CartFlow(page);
    const loginFlow = new LoginFlow(page);

    await cartFlow.accessCartDirectly();

    await expectOnLoginPage(loginFlow);
    await expectLoginErrorMessage(loginFlow, notLoggedInMessage);
  });
});
