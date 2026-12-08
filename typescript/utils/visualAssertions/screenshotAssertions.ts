import { Page, expect, test } from '@playwright/test';
import { EXPECT_TIMEOUT_MS } from '../timeouts';

// 画面の見た目を、基準画像と比べて確認する。
// - 画面の表示確認は、呼び出す側（前提を作る部品）で済ませておく
// - 画面によっては、見出しが表示された後も画像の読み込みが続くため、撮る前に、
//   フォントと、ページの中の画像の要素（背景として描く絵は含まない）の読み込みの完了を待機する
// - 環境によって足りなかったり無駄だったりするため、固定の時間の待機は使わない
// - 比べる処理と、失敗したときの画像の保存は、Playwrightの比べる機能に任せる

// 画面の下の帯の著作権の文（「© 〈年〉 Sauce Labs. …」）を、ピンク（#FF00FF）で塗りつぶして撮る。
// 年はブラウザの時計で決まり、年が変わると画像が変わるため、塗りつぶす。年だけの要素はないため、文の全体を隠す
const FOOTER_COPY_SELECTOR = '[data-test="footer-copy"]';
const MASK_COLOR = '#FF00FF';

// 色の差がこの閾値（0〜1の0.2）を超えた画素を、違う画素とする。
// 初期値が変わっても比べ方が変わらないように、値を指定する
const PIXEL_THRESHOLD = 0.2;

// 画像読み込みの待機上限。ほかの確認と同じ時間だけ待機し、完了しない場合は、
// テストのタイムアウトより先に、画像読み込みの待機で失敗させる
const IMAGE_LOAD_TIMEOUT_MS = EXPECT_TIMEOUT_MS;

// 表示している範囲を撮り、基準画像と違う画素の割合が上限以下であることを確認する。
// 基準画像のファイル名と、違う画素の割合の上限を受け取る。
// 例：〈画面の名前〉.png、0.01 = 1%
// 失敗したときに、部品の中ではなく、テストの呼び出しの行で報告されるよう、1つの手順にまとめる
export async function expectScreenshotMatches(page: Page, snapshotName: string, maxDiffPixelRatio: number) {

  await test.step(`見た目を基準画像と比べる（${snapshotName}）`, async () => {

    // 大きさが違うときに、見た目の違いではなく、大きさの違いとして失敗が分かるよう、先に確認する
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
