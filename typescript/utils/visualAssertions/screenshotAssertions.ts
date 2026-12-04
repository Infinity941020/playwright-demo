import { Page, expect, test } from '@playwright/test';
import { EXPECT_TIMEOUT_MS } from '../timeouts';

// 画面の見た目を、基準画像と比べて確かめる。
// - 画面の表示の確認は、呼び出す側（前提を作る部品）で済ませておく
// - 撮る前に、フォントと、ページの中の画像の要素（背景として描く絵は含まない）の読み込みが終わるのを待つ。
//   画面によっては、見出しが出た後も画像の読み込みが続くため
// - 固定の時間の待ちは使わない（環境によって足りなかったり無駄だったりするため）
// - 比べる処理と、失敗したときの画像の保存は、Playwright の比べる機能に任せる

// 画面の下の帯の著作権の文（「© 〈年〉 Sauce Labs. …」）を、ピンク（#FF00FF）で塗りつぶして撮る。
// 年はブラウザの時計で決まり、年が変わると画像が変わるため。年だけの要素はないので、文の全体を隠す
const FOOTER_COPY_SELECTOR = '[data-test="footer-copy"]';
const MASK_COLOR = '#FF00FF';

// 色の差の 20%（0〜1 では 0.2）を超えた画素を違う画素とする。両版で同じ厳しさにするため
const PIXEL_THRESHOLD = 0.2;

// 画像の読み込みを待つ上限。読み込みが終わらないときに、テストの時間切れではなく
// 画像の待ちとして失敗させるため、確かめの待ち時間（expect.timeout）と同じにする
const IMAGE_LOAD_TIMEOUT_MS = EXPECT_TIMEOUT_MS;

// 基準画像のファイル名（例：〈画面の名前〉.png）と、違う画素の割合の上限（例：0.01 = 1%）を受け取る。
// 失敗したときに、この部品の中ではなく、テストの呼び出しの行で報告されるよう、1つの手順にまとめる
export async function expectScreenshotMatches(page: Page, snapshotName: string, maxDiffPixelRatio: number) {

  await test.step(`見た目を基準画像と比べる（${snapshotName}）`, async () => {

    // 大きさが違うときに、見た目の違いではなく、大きさの違いとして失敗が分かるよう、先に確かめる
    expect(page.viewportSize(), '画面の大きさが設定どおりであること').toEqual(test.info().project.use.viewport);

    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    await page.waitForFunction(
      () => Array.from(document.images).every((image) => image.complete),
      undefined,
      { timeout: IMAGE_LOAD_TIMEOUT_MS },
    );

    await expect(page).toHaveScreenshot(snapshotName, {
      animations: 'disabled',
      caret: 'hide',
      mask: [page.locator(FOOTER_COPY_SELECTOR)],
      maskColor: MASK_COLOR,
      threshold: PIXEL_THRESHOLD,
      maxDiffPixelRatio,
    });
  }, { box: true });
}
