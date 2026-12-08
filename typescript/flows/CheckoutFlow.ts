import { Page } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { HeaderComponent } from '../pages/HeaderComponent';
import {
  CheckoutStepOnePage,
  CheckoutStepTwoPage,
  CheckoutCompletePage,
} from '../pages/CheckoutPage';
import { Product } from '../data/products';
import { CheckoutInfo } from '../data/checkoutData';

// Checkoutの画面での操作と、その結果の確認を、利用者の操作の単位でまとめる。
// - ボタンやアイコンを押す操作では移った先の画面を確認しないため、表示確認は呼び出す側で行う
// - 前提の状態を作る操作は、開いた画面が表示されたことまで確認する
export class CheckoutFlow {

  private readonly stepOne: CheckoutStepOnePage;
  private readonly stepTwo: CheckoutStepTwoPage;
  private readonly complete: CheckoutCompletePage;
  private readonly header: HeaderComponent;

  // 前提の状態を作るためと、操作の後に移るCart画面の表示を確認するために使う
  private readonly cart: CartPage;

  // 操作の後に移るProducts画面・商品詳細画面の表示を確認するために使う
  private readonly inventory: InventoryPage;

  constructor(page: Page) {

    this.stepOne = new CheckoutStepOnePage(page);
    this.stepTwo = new CheckoutStepTwoPage(page);
    this.complete = new CheckoutCompletePage(page);
    this.header = new HeaderComponent(page);
    this.cart = new CartPage(page);
    this.inventory = new InventoryPage(page);
  }

  // 渡した商品がカートに入った状態で、Checkout-Step-One画面をURLで開く。
  // Products画面の不具合で、Checkoutの各画面のテストまで失敗しないように、
  // カートの中身は、ブラウザの保存領域への直接書き込みで作る。
  // 保存領域はサイトごとに分かれるため、ログイン済みの画面（SauceDemoの画面を開いた状態）から呼ぶ。
  // Cart画面からの遷移は、その画面のテストで確認しているため、Checkout-Step-One画面はURLで開く
  async openStepOneWith(products: readonly Product[]) {

    await this.cart.setCartContents(products.map((product) => product.id));
    await this.stepOne.goto();
    await this.stepOne.expectOnPage();

    // Checkout-Step-One画面には商品の行がなく、カートが空でも先へ進めるため、
    // 開いた後に、バッジの件数が入れた件数と同じことを確認する
    await this.header.expectBadgeCount(products.length);
  }

  // Checkout-Step-One画面のURLを開く。ログインしていないときの確認に使う。
  // ログインしていないときに開くとLogin画面が表示されるため、表示は確認しない
  async accessStepOneDirectly() {
    await this.stepOne.goto();
  }

  // 再読み込みして、Checkout-Step-One画面のままであることを確認する。
  // 再読み込みでLogin画面へ戻された場合などに、別の画面のまま後の処理へ進まないように、
  // Checkout-Step-One画面であることを確認する
  async reloadStepOne() {

    await this.stepOne.reload();
    await this.stepOne.expectOnPage();
  }

  async fillCheckoutInfo(firstName: string, lastName: string, postalCode: string) {
    await this.stepOne.fillInfo(firstName, lastName, postalCode);
  }

  // Continueを押す。入力が足りないときは、画面は移らない
  async proceedToOverviewStep() {
    await this.stepOne.clickContinue();
  }

  async cancelFromStepOne() {
    await this.stepOne.clickCancel();
  }

  async closeError() {
    await this.stepOne.closeError();
  }

  async openCart() {
    await this.header.clickCartIcon();
  }

  async expectOnStepOnePage() {
    await this.stepOne.expectOnPage();
  }

  // タイトル・3つの入力欄のプレースホルダー・Cancel・Continueが表示されていることを確認する。
  // バッジはヘッダーの確認で行うため、ここでは確認しない
  async expectStepOnePageLayout() {
    await this.stepOne.expectPageLayout();
  }

  async expectErrorMessage(message: string) {
    await this.stepOne.expectErrorMessage(message);
  }

  async expectNoError() {
    await this.stepOne.expectNoError();
  }

  async expectInfoValues(firstName: string, lastName: string, postalCode: string) {
    await this.stepOne.expectInfoValues(firstName, lastName, postalCode);
  }

  async expectBadgeCount(count: number) {
    await this.header.expectBadgeCount(count);
  }

  // 渡した商品と購入者情報で、Checkout-Step-Two画面を開く。
  // 渡した商品がカートに入った状態で、Checkout-Step-One画面から購入者情報を入れてContinueを押す。
  // Checkout-Step-Two画面のURLを直接開けることは、意図された仕様か不具合かを判断できない挙動のため、
  // 前提の状態を作るときには使わない
  async openStepTwoWith(products: readonly Product[], checkoutInfo: CheckoutInfo) {

    await this.openStepOneWith(products);
    await this.fillCheckoutInfo(checkoutInfo.firstName, checkoutInfo.lastName, checkoutInfo.postalCode);
    await this.proceedToOverviewStep();
    await this.stepTwo.expectOnPage();
  }

  // Checkout-Step-Two画面のURLを開く。ログインしていないときの確認に使う。
  // ログインしていないときに開くとLogin画面が表示されるため、表示は確認しない
  async accessStepTwoDirectly() {
    await this.stepTwo.goto();
  }

  // 再読み込みして、Checkout-Step-Two画面のままであることを確認する。
  // 再読み込みでLogin画面へ戻された場合などに、別の画面のまま後の処理へ進まないように、
  // Checkout-Step-Two画面であることを確認する
  async reloadStepTwo() {

    await this.stepTwo.reload();
    await this.stepTwo.expectOnPage();
  }

  // Finishを押して購入を確定する
  async completePurchase() {
    await this.stepTwo.clickFinish();
  }

  async cancelFromStepTwo() {
    await this.stepTwo.clickCancel();
  }

  async openProductDetail(productName: string) {
    await this.stepTwo.clickProductName(productName);
  }

  async expectOnStepTwoPage() {
    await this.stepTwo.expectOnPage();
  }

  // タイトル・見出し・支払い／配送情報・金額の見出し・Cancel・Finishが表示されていることを確認する。
  // 商品の行と金額、バッジは、それぞれ別の確認で行うため、ここでは確認しない
  async expectStepTwoPageLayout() {
    await this.stepTwo.expectPageLayout();
  }

  // Checkout-Step-Two画面の商品の表示を確認する（行数、各行の表示項目、商品名と価格の組み合わせ）
  async expectStepTwoItemsDisplayed(products: readonly Product[]) {

    await this.stepTwo.expectItemCount(products.length);
    await this.stepTwo.expectAllItemElementsVisible();

    for (const product of products) {
      await this.stepTwo.expectItemPrice(product.name, product.price);
    }
  }

  async expectStepTwoItemNamesInOrder(productNames: readonly string[]) {
    await this.stepTwo.expectItemNames(productNames);
  }

  async expectStepTwoItemCount(count: number) {
    await this.stepTwo.expectItemCount(count);
  }

  // Checkout-Step-Two画面に、渡した商品の行があることを確認する。並び順は問わない
  async expectStepTwoItemListed(productName: string) {
    await this.stepTwo.expectItemListed(productName);
  }

  async expectStepTwoAmounts(itemTotal: string, tax: string, total: string) {
    await this.stepTwo.expectAmounts(itemTotal, tax, total);
  }

  // 渡した商品で購入を完了し、Checkout-Complete画面を開く。
  // 渡した商品がカートに入った状態から、Checkout-Step-One画面・Checkout-Step-Two画面を経て購入を完了する。
  // Checkout-Complete画面のURLを直接開けることは、意図された仕様か不具合かを判断できない挙動のため、
  // 前提の状態を作るときには使わない
  async openCompleteWith(products: readonly Product[], checkoutInfo: CheckoutInfo) {

    await this.openStepTwoWith(products, checkoutInfo);
    await this.completePurchase();
    await this.complete.expectOnPage();
  }

  // Checkout-Complete画面のURLを開く。ログインしていないときの確認に使う。
  // ログインしていないときに開くとLogin画面が表示されるため、表示は確認しない
  async accessCompleteDirectly() {
    await this.complete.goto();
  }

  async backHome() {
    await this.complete.clickBackHome();
  }

  async expectOnCompletePage() {
    await this.complete.expectOnPage();
  }

  // タイトル・見出し・本文・画像・Back Home・Generate PDF orderが表示されていることを確認する。
  // バッジはヘッダーの確認で行うため、ここでは確認しない
  async expectCompletePageLayout() {
    await this.complete.expectPageLayout();
  }

  async expectOnInventoryPage() {
    await this.inventory.expectOnPage();
  }

  async expectOnProductDetailPage(productId: number) {
    await this.inventory.expectOnProductDetailPage(productId);
  }

  async expectOnCartPage() {
    await this.cart.expectOnPage();
  }

  async expectCartItemCount(count: number) {
    await this.cart.expectItemCount(count);
  }

  // カートに、渡した商品の行があることを確認する。並び順は問わない
  async expectInCart(productName: string) {
    await this.cart.expectItemListed(productName);
  }
}
