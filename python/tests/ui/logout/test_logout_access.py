"""ログアウトした後に、ログインが必要な画面へ戻れないことのテスト"""

from collections.abc import Callable

import pytest
from playwright.sync_api import Page

from data.messages import MESSAGES
from data.products import PRODUCTS
from flows.inventory_flow import InventoryFlow
from flows.login_flow import LoginFlow
from flows.logout_flow import LogoutFlow
from utils.ui_assertions.login_assertions import expect_login_error_message, expect_on_login_page

_INVENTORY_NOT_LOGGED_IN_MESSAGE = MESSAGES["login"]["not_logged_in"].format(path="/inventory.html")
# エラーの文言には、商品の番号は含まれない。
# 例：?id=4
_PRODUCT_DETAIL_NOT_LOGGED_IN_MESSAGE = MESSAGES["login"]["not_logged_in"].format(path="/inventory-item.html")


def _access_backpack_detail(inventory_flow: InventoryFlow) -> None:
    inventory_flow.access_product_detail_directly(PRODUCTS["backpack"]["id"])


class TestLogoutAccess:
    """ログアウト後のアクセス制限を確認する。"""

    # 開く画面と、期待するエラーの文言だけを切り替えて、同じ方法で確認する
    @pytest.mark.parametrize(
        ("access_directly", "error_message"),
        [
            (InventoryFlow.access_inventory_directly, _INVENTORY_NOT_LOGGED_IN_MESSAGE),
            (_access_backpack_detail, _PRODUCT_DETAIL_NOT_LOGGED_IN_MESSAGE),
        ],
        ids=["TC-LOGOUT-007", "TC-LOGOUT-008"],
    )
    def test_direct_access_after_logout(
        self,
        logged_page: Page,
        access_directly: Callable[[InventoryFlow], None],
        error_message: str,
    ) -> None:
        """TC-LOGOUT-007/008: ログアウト後に直接アクセスすると、Login画面へ戻されること。"""
        logout_flow = LogoutFlow(logged_page)
        inventory_flow = InventoryFlow(logged_page)
        login_flow = LoginFlow(logged_page)

        logout_flow.logout()
        access_directly(inventory_flow)

        # ログアウトした直後もLogin画面のため、画面の確認だけでは直接開いた結果を確認できない。
        # 戻された後に表示されるエラーの文言を先に確認する
        expect_login_error_message(login_flow, error_message)
        expect_on_login_page(login_flow)

    def test_browser_back_after_logout(self, logged_page: Page) -> None:
        """TC-LOGOUT-009: ログアウト後にブラウザの「戻る」を押しても、ログイン後の画面に戻れないこと。"""
        logout_flow = LogoutFlow(logged_page)
        login_flow = LoginFlow(logged_page)

        logout_flow.logout()
        logout_flow.go_back_in_browser()

        # ログアウトした直後もLogin画面のため、画面の確認だけでは「戻る」の結果を確認できない。
        # 戻された後に表示されるエラーの文言を先に確認する
        expect_login_error_message(login_flow, _INVENTORY_NOT_LOGGED_IN_MESSAGE)
        expect_on_login_page(login_flow)
