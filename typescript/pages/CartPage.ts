import { Page, Locator, expect } from '@playwright/test';
import { urls } from '../utils/urls';
import { exactText } from '../utils/regExp';

// Cart画面の操作と、画面の表示確認をまとめる。
// - 並び順や位置に頼らずに商品を決めるため、商品ごとの部分は、商品名でカートの行を探してから、その中で探す。
//   例：ボタン・価格
// - ログインしていないときに開くと、その画面ではなくLogin画面が表示されるため、
//   画面を開く操作では表示を確認しない。表示確認は呼び出す側で行う
export class CartPage {

  private readonly page: Page;
  private readonly title: Locator;
  private readonly quantityLabel: Locator;
  private readonly descriptionLabel: Locator;
  private readonly continueShoppingButton: Locator;
  private readonly checkoutButton: Locator;
  private readonly cartItems: Locator;
  private readonly itemQuantities: Locator;
  private readonly itemNames: Locator;
  private readonly itemDescriptions: Locator;
  private readonly itemPrices: Locator;
  private readonly itemRemoveButton: Locator;
  private readonly itemButton: Locator;

  constructor(page: Page) {

    this.page = page;

    this.title = page.locator('[data-test="title"]');
    this.quantityLabel = page.locator('[data-test="cart-quantity-label"]');
    this.descriptionLabel = page.locator('[data-test="cart-desc-label"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');

    // 削除した行は、表示されない要素として画面に残るため、
    // data-test属性の値が「inventory-item」の要素だけを、商品の行として数える
    this.cartItems = page.locator('[data-test="inventory-item"]');

    this.itemQuantities = page.locator('[data-test="item-quantity"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.itemDescriptions = page.locator('[data-test="inventory-item-desc"]');
    this.itemPrices = page.locator('[data-test="inventory-item-price"]');

    // ボタンのdata-test属性には商品ごとに違う名前が入るため、行の中でボタンの文言で探す
    this.itemRemoveButton = page.getByRole('button', { name: 'Remove', exact: true });

    // 文言の確認では、行の中のボタンを、表示名を指定せずにbutton要素として探す。
    // 商品名のリンクにもrole属性の「button」が付くため、button要素に限定する。
    // ボタンが2つあると1つに決まらずに確認が失敗するため、行にボタンが余分に表示される不具合も検出できる
    this.itemButton = page.locator('button');
  }

  // 商品名が完全に一致するカートの行
  private item(productName: string): Locator {
    return this.cartItems.filter({ has: this.itemNames.filter({ hasText: exactText(productName) }) });
  }

  async goto() {
    await this.page.goto(urls.cart);
  }

  async reload() {
    await this.page.reload();
  }

  // テストの前提の状態を作るために、カートの中身を、ブラウザの保存領域に直接書き込む。
  // SauceDemoが中で使っている保存名（cart-contents）と形（商品の番号の配列）に頼るため、書き込む処理はここだけに置く。
  // 保存領域はサイトごとに分かれるため、SauceDemoの画面を開いた状態で呼ぶ。
  // ログイン済みの画面は、Products画面を開いた状態で始まる
  async setCartContents(productIds: number[]) {
    await this.page.evaluate(
      (value) => localStorage.setItem('cart-contents', value),
      JSON.stringify(productIds),
    );
  }

  async removeFromCart(productName: string) {
    await this.item(productName).locator(this.itemRemoveButton).click();
  }

  async clickContinueShopping() {
    await this.continueShoppingButton.click();
  }

  async clickCheckout() {
    await this.checkoutButton.click();
  }

  async clickProductName(productName: string) {
    await this.item(productName).locator(this.itemNames).click();
  }

  // Cart画面が表示されていることを確認する。
  // 画面の描画を待つため、この画面にしかないContinue Shoppingボタンが表示されていることも確認する
  async expectOnPage() {

    await expect(this.page).toHaveURL(urls.cart);
    await expect(this.continueShoppingButton).toBeVisible();
  }

  // 商品の有無に関係なく表示される項目（タイトル・一覧の見出し・ボタン）を確認する
  async expectPageLayout() {

    await expect(this.title).toHaveText('Your Cart');
    await expect(this.quantityLabel).toHaveText('QTY');
    await expect(this.descriptionLabel).toHaveText('Description');
    await expect(this.continueShoppingButton).toBeVisible();
    await expect(this.checkoutButton).toBeVisible();
  }

  async expectItemCount(count: number) {
    await expect(this.cartItems).toHaveCount(count);
  }

  // すべての行に、数量（1）・商品名・説明・価格・Removeボタンが表示されていることを確認する
  async expectAllItemElementsVisible() {

    // 行がまだ表示されていないと、何も確認せずに終わってしまうため、最初の行の表示を待機する
    await expect(this.cartItems.first()).toBeVisible();

    for (const item of await this.cartItems.all()) {

      await expect(item.locator(this.itemQuantities)).toHaveText('1');
      await expect(item.locator(this.itemNames)).toBeVisible();
      await expect(item.locator(this.itemDescriptions)).toBeVisible();
      await expect(item.locator(this.itemPrices)).toBeVisible();
      await expect(item.locator(this.itemButton)).toBeVisible();
      await expect(item.locator(this.itemButton)).toHaveText('Remove');
    }
  }

  async expectItemPrice(productName: string, price: string) {
    await expect(this.item(productName).locator(this.itemPrices)).toHaveText(price);
  }

  // 商品名が、渡した順に並んでいることを確認する
  async expectItemNames(productNames: readonly string[]) {
    await expect(this.cartItems.locator(this.itemNames)).toHaveText(productNames);
  }

  async expectItemListed(productName: string) {
    await expect(this.item(productName)).toHaveCount(1);
  }
}
