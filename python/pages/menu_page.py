"""左上のメニューの操作と、メニューの開閉・項目の確認をまとめる。

- URLで開いた直後は、メニューが閉じる動きが終わるまで、閉じている項目も表示されていると判定されるため、
  開閉はメニュー領域のaria-hidden属性で判定する
- メニューが閉じていると項目は押せないため、項目を押す操作は、メニューが開いている前提で行う
"""

from playwright.sync_api import Locator, Page, expect


class MenuPage:
    def __init__(self, page: Page) -> None:
        self.page: Page = page
        # 開くボタンと閉じるボタンにはdata-test属性がないため、id属性で探す
        self.menu_button: Locator = page.locator("#react-burger-menu-btn")
        self.close_button: Locator = page.locator("#react-burger-cross-btn")
        # メニュー領域にはid属性もdata-test属性もないため、class属性の値で探す
        self.menu_area: Locator = page.locator(".bm-menu-wrap")
        # Dynamic Catalogを開くと表示される子の項目を含めないように、
        # data-test属性の値が「-sidebar-link」で終わる項目だけを探す
        self.menu_items: Locator = page.locator('[data-test$="-sidebar-link"]')
        self.all_items_link: Locator = page.locator('[data-test="inventory-sidebar-link"]')
        self.logout_link: Locator = page.locator('[data-test="logout-sidebar-link"]')

    def wait_until_menu_closed(self) -> None:
        """閉じたメニューの項目が表示されなくなるまで待機する。

        閉じる動きの途中で開くと、開いた判定でも項目が隠れたままになるため、閉じ終わるまで待機する。
        メニューが閉じている前提で呼ぶ。
        """
        expect(self.menu_items.first).to_be_hidden()

    def click_menu_button(self) -> None:
        self.menu_button.click()

    def click_close_button(self) -> None:
        self.close_button.click()

    def press_escape(self) -> None:
        self.page.keyboard.press("Escape")

    def click_all_items(self) -> None:
        self.all_items_link.click()

    def click_logout(self) -> None:
        self.logout_link.click()

    def expect_menu_opened(self) -> None:
        """メニューが開いていることを、aria-hidden属性と最初の項目の表示の両方で確認する。

        aria-hidden属性が「false」で開いた判定でも、項目が隠れたままのことがあるため、
        最初の項目が表示されることも確認する。
        """
        expect(self.menu_area).to_have_attribute("aria-hidden", "false")
        expect(
            self.menu_items.first,
            "メニューは開いた判定だが、項目が表示されない。仕様か不具合か判断できない挙動",
        ).to_be_visible()

    def expect_menu_closed(self) -> None:
        expect(self.menu_area).to_have_attribute("aria-hidden", "true")

    def expect_menu_items(self, item_names: list[str]) -> None:
        """メニューの「項目」が渡した順に並び、すべて表示されていることを確認する。"""
        expect(self.menu_items).to_have_text(item_names)
        for item in self.menu_items.all():
            expect(item).to_be_visible()
