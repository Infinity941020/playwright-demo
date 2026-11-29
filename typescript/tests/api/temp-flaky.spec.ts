// マージの前に外す一時的なテスト。
// 1回目だけ失敗させ、CI で再実行で成功したテスト（flaky）が、要約と Slack の通知に1件として出ることを確かめる。
import { test, expect } from '@playwright/test';

test('一時的なテスト：1回目だけ失敗し、再実行で成功すること（マージの前に外す）', async ({}, testInfo) => {
  expect(testInfo.retry).toBeGreaterThan(0);
});
