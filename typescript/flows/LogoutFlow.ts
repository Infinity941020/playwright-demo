import { Page } from '@playwright/test';
import { MenuPage } from '../pages/MenuPage';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

// 左上のメニューでの操作（開閉・ログアウト・All Items）と、その結果の確認を、利用者の操作の単位でまとめる。
// - メニューの項目を押す操作は、必ずメニューを開き、開いたことを確認してから押す
// - ログアウトする操作は、Login画面へ戻ったことまで確認する
// - ほかの押す操作では移った先の画面を確認しないため、表示確認は呼び出す側で行う
export class LogoutFlow {

  private readonly menu: MenuPage;

  // ログアウトした後に移るLogin画面の表示を確認するためと、ブラウザの「戻る」を押すために使う
  private readonly loginPage: LoginPage;

  // All Itemsを押した後に移る、Products画面の表示を確認するために使う
  private readonly inventoryPage: InventoryPage;

  constructor(page: Page) {

    this.menu = new MenuPage(page);
    this.loginPage = new LoginPage(page);
    this.inventoryPage = new InventoryPage(page);
  }

  // メニューを開き、開いたことを確認する。
  // メニューを閉じるテストが、開かなかったときにも成功してしまわないように、開いたことまで確認する
  async openMenu() {

    await this.menu.waitUntilMenuClosed();
    await this.menu.clickMenuButton();
    await this.menu.expectMenuOpened();
  }

  async closeMenuWithButton() {
    await this.menu.clickCloseButton();
  }

  async closeMenuWithEscape() {
    await this.menu.pressEscape();
  }

  // メニューを開いてLogoutを押し、Login画面へ戻ったことを確認する。
  // ログアウトできていない画面のまま後の処理へ進まないように、Login画面へ戻ったことまで確認する
  async logout() {

    await this.openMenu();
    await this.menu.clickLogout();
    await this.loginPage.expectOnPage();
  }

  async openAllItems() {

    await this.openMenu();
    await this.menu.clickAllItems();
  }

  async goBackInBrowser() {
    await this.loginPage.goBack();
  }

  async expectMenuClosed() {
    await this.menu.expectMenuClosed();
  }

  async expectMenuItems() {
    await this.menu.expectMenuItems();
  }

  async expectOnInventoryPage() {
    await this.inventoryPage.expectOnPage();
  }
}
