// Checkout-Complete画面を、ログインせずに開いたときのテスト。
// ログインした状態を引き継がないように、ログイン済みの画面を用意する部品は使わない
import { test } from '@playwright/test';
import { CheckoutFlow } from '../../../flows/CheckoutFlow';
import { LoginFlow } from '../../../flows/LoginFlow';
import { expectLoginErrorMessage, expectOnLoginPage } from '../../../utils/uiAssertions/loginAssertions';
import { messages } from '../../../data/messages';

// URLの定義の誤りに気付けるように、期待値のパスはURLの定義から作らず直接入力する
const notLoggedInMessage = messages.login.notLoggedIn.replace('{path}', '/checkout-complete.html');

test.describe('Checkout Complete画面の認証', () => {

  test('TC-CO3-006：未ログインで直接アクセスすると、Login画面へ戻されること', async ({ page }) => {

    const checkoutFlow = new CheckoutFlow(page);
    const loginFlow = new LoginFlow(page);

    await checkoutFlow.accessCompleteDirectly();

    await expectOnLoginPage(loginFlow);
    await expectLoginErrorMessage(loginFlow, notLoggedInMessage);
  });
});
