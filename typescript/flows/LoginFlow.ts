import { Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

// ログインの操作と、その結果の確認を、利用者の操作の単位でまとめる。
// テストから画面の細かい操作を直接操作せずに済むようにする
export class LoginFlow {

  private readonly loginPage: LoginPage;

  // ログインに成功した後に移る、Products画面の表示を確認するために使う
  private readonly inventoryPage: InventoryPage;

  constructor(page: Page) {

    this.loginPage = new LoginPage(page);
    this.inventoryPage = new InventoryPage(page);
  }

  // Login画面を開いて、表示を確認する。ログインはしない。Login画面そのものを確認するテストの前提に使う
  async openLoginPage() {

    await this.loginPage.goto();
    await this.loginPage.expectOnPage();
  }

  async login(username: string, password: string) {

    await this.loginPage.goto();

    // 画面が開けていないことを、ログインの失敗と取り違えないように、先に表示を確認する
    await this.loginPage.expectOnPage();

    await this.loginPage.login(username, password);
  }

  async expectLoginErrorMessage(message: string) {
    await this.loginPage.expectErrorMessage(message);
  }

  // ログインに失敗した後も、ユーザー名の入力値が残っていることを確認する
  async expectUsernameRetained(username: string) {
    await this.loginPage.expectUsernameValue(username);
  }

  // ログインに成功し、Products画面へ移っていることを確認する
  async expectLoginSuccess() {
    await this.inventoryPage.expectOnPage();
  }

  async expectOnLoginPage() {
    await this.loginPage.expectOnPage();
  }

  async expectNoLoginError() {
    await this.loginPage.expectNoError();
  }

  async expectLoginInputsEmpty() {
    await this.loginPage.expectInputsEmpty();
  }
}
