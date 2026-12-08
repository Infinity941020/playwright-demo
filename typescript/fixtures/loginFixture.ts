import { test as base, Browser, Page, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { LoginFlow } from '../flows/LoginFlow';
import { InventoryFlow } from '../flows/InventoryFlow';
import { users } from '../data/users';
import { TEST_TIMEOUT_MS } from '../utils/timeouts';

// ログイン済みの画面（Products画面を開いた状態）をテストに渡す。
// - テストのたびに画面からログインすると遅くなるため、ログインした状態（Cookieなどの保存内容）は、
//   テストを並列に実行する単位ごと・ブラウザごとにファイルに保存して使い回す
// - SauceDemoのログイン状態は約10分で切れるため、ファイルを作ってから一定時間を過ぎていたら、ログインし直して作り直す
// - ログイン済みの画面を使うテストのみに効き、ログインしていない状態から始めるテストには影響しない

// 作り直すまでの時間（分）。期限の約10分より短くして余裕を持たせる。
// 作り直しの動きを確認するときだけ、環境変数STORAGE_STATE_MAX_AGE_MINUTESで一時的に短くできる
const DEFAULT_MAX_AGE_MINUTES = 8;

function storageStateMaxAgeMs(): number {

  const minutes = Number(process.env.STORAGE_STATE_MAX_AGE_MINUTES);

  return (Number.isFinite(minutes) && minutes > 0 ? minutes : DEFAULT_MAX_AGE_MINUTES) * 60 * 1000;
}

// ログインした状態のファイルがない、または古くなっていたら、ログインし直して作り直す。作り直しはここだけで行う
async function ensureFreshStorageState(browser: Browser, fileName: string) {

  if (fs.existsSync(fileName)) {

    const ageMs = Date.now() - fs.statSync(fileName).mtimeMs;

    if (ageMs < storageStateMaxAgeMs()) {
      return;
    }
  }

  // テストで使う閲覧環境とは切り離した、ログインしていない一時的な閲覧環境でログインし、保存したら閉じる
  const context = await browser.newContext({ storageState: undefined });

  try {

    const page = await context.newPage();

    await new LoginFlow(page).login(users.standard.username, users.standard.password);

    // ログインに失敗した状態を保存しないように、保存の前にProducts画面が表示されていることを確認する
    await new InventoryFlow(page).expectOnInventoryPage();

    await context.storageState({ path: fileName });

  } finally {

    await context.close();
  }
}

type Fixtures = {
  loggedPage: Page;
};

type WorkerFixtures = {
  workerStorageStatePath: string;
};

export const test = base.extend<Fixtures, WorkerFixtures>({

  // 保存先は、テストを並列に実行する単位ごと・ブラウザごとに分ける。
  // ブラウザによってCookieの保存のされ方が違い、WebKitが保存したものをChromiumでは使えないため、
  // ブラウザごとにも分ける
  workerStorageStatePath: [async ({ browserName }, use) => {

    const id = test.info().parallelIndex;

    await use(path.join(import.meta.dirname, `../playwright/.auth/standard_user-${browserName}-${id}.json`));

  }, { scope: 'worker' }],

  // テストごとに、ログインした状態のファイルが新しいことを確認してから、そのファイルを使う。古ければ作り直す。
  // 録画などの設定をそのまま使うため、テスト用の閲覧環境に、このファイルの保存内容を読み込ませる。
  // 作り直しの時間がテストの時間に含まれないように、テストとは別にタイムアウトを設定する
  storageState: [async ({ browser, workerStorageStatePath }, use) => {

    await ensureFreshStorageState(browser, workerStorageStatePath);

    await use(workerStorageStatePath);
  }, { scope: 'test', timeout: TEST_TIMEOUT_MS }],

  // 画面を開く時間がテストの時間に含まれないように、テストとは別にタイムアウトを設定する
  loggedPage: [async ({ page }, use) => {

    const inventoryFlow = new InventoryFlow(page);

    await inventoryFlow.accessInventoryDirectly();
    await inventoryFlow.expectOnInventoryPage();

    await use(page);
  }, { timeout: TEST_TIMEOUT_MS }],
});

export { expect };
