import { defineConfig } from '@playwright/test';
import { EXPECT_TIMEOUT_MS, TEST_TIMEOUT_MS } from './utils/timeouts';

const isCI = !!process.env.CI;

// テストの実行のしかた（テストの種類ごとのブラウザ、並列の数、再実行、制限時間、記録の残し方）を、
// CI と手元のそれぞれについて決める。
// 見た目の比較の撮影の条件は、見た目の比較の仕様書にある

export default defineConfig({

  testDir: './tests',

  retries: isCI ? 2 : 0,

  workers: isCI ? 2 : undefined,

  timeout: TEST_TIMEOUT_MS,

  expect: {
    timeout: EXPECT_TIMEOUT_MS,
  },


  // 両版で共通の1組の基準画像だけを使い、どの環境でもそれと比べる。
  // そのため、ファイル名に OS やブラウザの名前を付けない
  snapshotPathTemplate:
    '{testDir}/../../shared/visual/{arg}{ext}',

  // CI では基準画像を書き換えない（基準画像は、撮影用の実行で撮り、プルリクエストで入れるため）
  updateSnapshots: isCI ? 'none' : 'default',


  use: {

    baseURL:
      'https://www.saucedemo.com',

    // 見た目の比較を安定させるため、画面の大きさと画素の密度を固定する
    viewport: {
      width: 1280,
      height: 720,
    },

    deviceScaleFactor: 1,

    actionTimeout: 0,

    screenshot: 'off',

    // 失敗したテストの記録（トレース）と録画だけを残し、成功したテストの分は残さない
    // （すべて残すと、実行が遅くなるおそれがあるため）
    trace: 'retain-on-failure',
    video: 'retain-on-failure',

  },


  // CI では、再実行で成功したテスト（flaky）を数えるため、結果を JSON でも残す
  reporter: isCI
    ? [
        ['github'],
        ['html', { open: 'never' }],
        ['json', { outputFile: 'test-results/results.json' }],
      ]
    : [
        ['html', { open: 'on-failure' }],
      ],



  projects: [


    {
      name: 'chromium-ui',

      testMatch:
        '**/tests/ui/**/*.spec.ts',

      use: {
        browserName: 'chromium',
      },

    },


    {
      name: 'firefox-ui',

      testMatch:
        '**/tests/ui/**/*.spec.ts',

      use: {
        browserName: 'firefox',
      },

    },


    {
      name: 'webkit-ui',

      testMatch:
        '**/tests/ui/**/*.spec.ts',

      use: {
        browserName: 'webkit',
      },

    },


    {
      name: 'chromium-api',

      testMatch:
        '**/tests/api/**/*.spec.ts',

      use: {
        browserName: 'chromium',
      },

    },


    {
      name: 'chromium-visual',

      testMatch:
        '**/tests/visual/**/*.spec.ts',

      use: {
        browserName: 'chromium',
      },

    },


  ],

});