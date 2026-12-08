// Login画面の見た目を、基準画像と比べるテスト
import { test } from '@playwright/test';
import { LoginFlow } from '../../flows/LoginFlow';
import { expectScreenshotMatches } from '../../utils/visualAssertions/screenshotAssertions';

test.describe('Login画面の見た目', () => {

  // ログインした状態を引き継がないように、ログイン済みの画面を用意する部品は使わない
  test('TC-VIS-001：Login画面の見た目が、基準画像と一致すること', async ({ page }) => {

    await new LoginFlow(page).openLoginPage();

    await expectScreenshotMatches(page, 'login-page.png', 0.01);
  });
});
