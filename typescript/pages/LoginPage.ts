import { Page, Locator, expect } from '@playwright/test';
import { urls } from '../utils/urls';

// Login画面の入力欄・ボタンへの操作と、画面の表示の確認をまとめる。
// - 画面を開く操作では表示を確認しない。表示確認は呼び出す側で行う
// - ログアウトした後のブラウザの「戻る」も、ここで押す
export class LoginPage {

  private readonly page: Page;
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;

  constructor(page: Page) {

    this.page = page;

    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async goto() {
    await this.page.goto(urls.login);
  }

  async goBack() {
    await this.page.goBack();
  }

  async enterUsername(username: string) {
    await this.usernameInput.fill(username);
  }

  async enterPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async clickLogin() {
    await this.loginButton.click();
  }

  // ユーザー名とパスワードを入力して、ログインボタンを押す。空文字を渡すと、その欄は空欄になる
  async login(username: string, password: string) {

    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  // エラー文言全体が、指定した文言と一致することを確認する。空白の数や前後の空白の違いは区別しない
  async expectErrorMessage(message: string) {
    await expect(this.errorMessage).toHaveText(message);
  }

  // エラー表示の要素そのものが画面にないことを確認する。
  // エラーがないときは、エラー表示の要素が作られないため、要素がないことで確認する
  async expectNoError() {
    await expect(this.errorMessage).toHaveCount(0);
  }

  async expectUsernameValue(username: string) {
    await expect(this.usernameInput).toHaveValue(username);
  }

  async expectInputsEmpty() {

    await expect(this.usernameInput).toHaveValue('');
    await expect(this.passwordInput).toHaveValue('');
  }

  // Login画面が表示されていることを確認する。
  // 画面の描画を待つため、入力欄とボタンが表示されていることも確認する
  async expectOnPage() {

    await expect(this.page).toHaveURL(urls.login);
    await expect(this.loginButton).toBeVisible();
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
  }
}
