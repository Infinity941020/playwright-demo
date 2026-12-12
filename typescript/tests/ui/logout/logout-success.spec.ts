// 各画面からログアウトしたときのテスト
import { Page } from '@playwright/test';
import { test } from '../../../fixtures/loginFixture';
import { CartFlow } from '../../../flows/CartFlow';
import { CheckoutFlow } from '../../../flows/CheckoutFlow';
import { LoginFlow } from '../../../flows/LoginFlow';
import { LogoutFlow } from '../../../flows/LogoutFlow';
import {
  expectLoginInputsEmpty,
  expectNoLoginError,
  expectOnLoginPage,
} from '../../../utils/uiAssertions/loginAssertions';
import { checkoutData } from '../../../data/checkoutData';
import { products } from '../../../data/products';

test.describe('ログアウト', () => {

  // ログアウトを始める画面（Products画面・Cart画面・Checkout-Complete画面）だけを切り替えて、同じ方法で確認する
  const startPageCases = [
    {
      id: 'TC-LOGOUT-004',
      title: 'Products画面からログアウトすると、空の Login画面へ遷移すること',

      // ログイン済みの画面は、Products画面を開いた状態で始まるため、何もしない
      openStartPage: async (_page: Page) => {},
    },
    {
      id: 'TC-LOGOUT-005',
      title: 'Cart画面からログアウトすると、空の Login画面へ遷移すること',
      openStartPage: (page: Page) => new CartFlow(page).openCartWith([]),
    },
    {
      id: 'TC-LOGOUT-006',
      title: 'Checkout-Complete画面からログアウトすると、空の Login画面へ遷移すること',
      openStartPage: (page: Page) => new CheckoutFlow(page).openCompleteWith([products.backpack], checkoutData),
    },
  ];

  for (const startPageCase of startPageCases) {

    test(`${startPageCase.id}：${startPageCase.title}`, async ({ loggedPage }) => {

      const logoutFlow = new LogoutFlow(loggedPage);
      const loginFlow = new LoginFlow(loggedPage);

      await startPageCase.openStartPage(loggedPage);

      await logoutFlow.logout();

      // ログアウトの操作の中でも確認しているが、期待結果のURLと表示を、テストの確認として明示する
      await expectOnLoginPage(loginFlow);
      await expectLoginInputsEmpty(loginFlow);
      await expectNoLoginError(loginFlow);
    });
  }
});
