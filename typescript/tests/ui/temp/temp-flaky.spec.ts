// マージの前に外す一時的なテスト。
// 1回目だけ失敗させ、CI で再実行で成功したテスト（flaky）が、要約にブラウザごとのプロジェクト名と describe の入れ子つきで、
// Slack の通知に件数（3つのブラウザで3件）として出ることを確かめる。
import { test, expect } from '@playwright/test';
import { urls } from '../../../utils/urls';

test.describe('一時的なテスト（マージの前に外す）', () => {

  test.describe('再実行の確かめ', () => {

    test('1回目だけ失敗し、再実行で成功すること', async ({ page }, testInfo) => {
      await page.goto(urls.login);
      await expect(page).toHaveURL(urls.login);
      expect(testInfo.retry).toBeGreaterThan(0);
    });

  });

});
