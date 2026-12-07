import { defineConfig } from '@playwright/test';
import { EXPECT_TIMEOUT_MS, TEST_TIMEOUT_MS } from './utils/timeouts';

const isCI = !!process.env.CI;

// テストの実行のしかた（テストの種類ごとのブラウザ、並列の数、再実行、タイムアウト、記録の残し方）を、
// CIと手元のそれぞれについて決める

export default defineConfig({

  testDir: './tests',

  retries: isCI ? 2 : 0,

  workers: isCI ? 2 : undefined,

  timeout: TEST_TIMEOUT_MS,

  expect: {
    timeout: EXPECT_TIMEOUT_MS,
  },


  // 1組の基準画像だけを使い、どの環境でもそれと比べるため、ファイル名にOSやブラウザの名前を付けない
  snapshotPathTemplate:
    '{testDir}/../../shared/visual/{arg}{ext}',

  // 基準画像は、撮影用の実行で撮り、プルリクエストで入れるため、CIでは基準画像を書き換えない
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

    // すべて残すと、実行が遅くなるおそれがあるため、
    // 失敗したテストの記録（トレース）と録画だけを残し、成功したテストの分は残さない
    trace: 'retain-on-failure',
    video: 'retain-on-failure',

  },


  // CIでは、再実行で成功したテスト（flaky）を数えるため、結果をJSONでも残す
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