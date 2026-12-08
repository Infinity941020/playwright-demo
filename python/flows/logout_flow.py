"""左上のメニューでの操作（開閉・ログアウト・All Items）と、その結果の確認を、利用者の操作の単位でまとめる。

- メニューの項目を押す操作は、必ずメニューを開き、開いたことを確認してから押す
- ログアウトする操作は、Login画面へ戻ったことまで確認する
- ほかの押す操作では移った先の画面を確認しないため、表示確認は呼び出す側で行う
"""

from playwright.sync_api import Page

from pages.inventory_page import InventoryPage
from pages.login_page import LoginPage
from pages.menu_page import MenuPage


class LogoutFlow:
    def __init__(self, page: Page) -> None:
        self._menu_page = MenuPage(page)
        # ログアウトした後に移るLogin画面の表示を確認するためと、ブラウザの「戻る」を押すために使う
        self._login_page = LoginPage(page)
        # All Itemsを押した後に移る、Products画面の表示を確認するために使う
        self._inventory_page = InventoryPage(page)

    def open_menu(self) -> None:
        """メニューを開き、開いたことを確認する。

        閉じたことを確認するテストが、開かなかったときにも成功してしまわないように、開いたことまで確認する。
        """
        self._menu_page.wait_until_menu_closed()
        self._menu_page.click_menu_button()
        self._menu_page.expect_menu_opened()

    def close_menu_with_button(self) -> None:
        """×ボタンでメニューを閉じる。"""
        self._menu_page.click_close_button()

    def close_menu_with_escape(self) -> None:
        """Escキーでメニューを閉じる。"""
        self._menu_page.press_escape()

    def logout(self) -> None:
        """メニューを開いてLogoutを押し、Login画面へ戻ったことを確認する。

        ログアウトした後の確認が、ログアウトできていない画面のまま進まないように、Login画面へ戻ったことまで確認する。
        """
        self.open_menu()
        self._menu_page.click_logout()
        self._login_page.expect_on_login_page()

    def open_all_items(self) -> None:
        """メニューを開いてAll Itemsを押す。"""
        self.open_menu()
        self._menu_page.click_all_items()

    def go_back_in_browser(self) -> None:
        """ログアウト後に、ブラウザの「戻る」を押す。"""
        self._login_page.go_back()

    def expect_menu_closed(self) -> None:
        self._menu_page.expect_menu_closed()

    def expect_menu_items(self, item_names: list[str]) -> None:
        self._menu_page.expect_menu_items(item_names)

    def expect_on_inventory_page(self) -> None:
        self._inventory_page.expect_on_page()
