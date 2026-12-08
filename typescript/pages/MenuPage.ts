import { Page, Locator, expect } from '@playwright/test';

// 左上のメニューの操作と、メニューの開閉・項目の確認をまとめる。
// - URLで開いた直後は、メニューが閉じる動きが終わるまで、閉じている項目も表示されていると判定されるため、
//   開閉はメニュー領域のaria-hidden属性で判定する
// - メニューが閉じていると項目は押せないため、項目を押す操作は、メニューが開いている前提で行う
export class MenuPage {

  private readonly page: Page;
  private readonly menuButton: Locator;
  private readonly closeButton: Locator;
  private readonly menuArea: Locator;
  private readonly menuItems: Locator;
  private readonly allItemsLink: Locator;
  private readonly logoutLink: Locator;

  constructor(page: Page) {

    this.page = page;

    // 開くボタンと閉じるボタンにはdata-test属性がないため、id属性で探す
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.closeButton = page.locator('#react-burger-cross-btn');

    // メニュー領域にはid属性もdata-test属性もないため、class属性の値で探す
    this.menuArea = page.locator('.bm-menu-wrap');

    // Dynamic Catalogを開くと表示される子の項目を含めないように、
    // data-test属性の値が「-sidebar-link」で終わる項目だけを探す
    this.menuItems = page.locator('[data-test$="-sidebar-link"]');
    this.allItemsLink = page.locator('[data-test="inventory-sidebar-link"]');
    this.logoutLink = page.locator('[data-test="logout-sidebar-link"]');
  }

  // 閉じる動きの途中で開くと、開いた判定でも項目が隠れたままになるため、
  // 閉じたメニューの項目が表示されなくなるまで待機する。
  // メニューが閉じている前提で呼ぶ
  async waitUntilMenuClosed() {
    await expect(this.menuItems.first()).toBeHidden();
  }

  async clickMenuButton() {
    await this.menuButton.click();
  }

  async clickCloseButton() {
    await this.closeButton.click();
  }

  async pressEscape() {
    await this.page.keyboard.press('Escape');
  }

  async clickAllItems() {
    await this.allItemsLink.click();
  }

  async clickLogout() {
    await this.logoutLink.click();
  }

  async expectMenuOpened() {

    await expect(this.menuArea).toHaveAttribute('aria-hidden', 'false');

    // aria-hidden属性が「false」で開いた判定でも、項目が隠れたままのことがあるため、
    // 最初の項目が表示されることも確認する
    await expect(
      this.menuItems.first(),
      'メニューは開いた判定だが、項目が表示されない。仕様か不具合か判断できない挙動',
    ).toBeVisible();
  }

  async expectMenuClosed() {
    await expect(this.menuArea).toHaveAttribute('aria-hidden', 'true');
  }

  // メニューの「項目」が決めた順に並び、すべて表示されていることを確認する
  async expectMenuItems() {

    await expect(this.menuItems).toHaveText(['All Items', 'Dynamic Catalog', 'About', 'Logout', 'Reset App State']);

    for (const item of await this.menuItems.all()) {
      await expect(item).toBeVisible();
    }
  }
}
