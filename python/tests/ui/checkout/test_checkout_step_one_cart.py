"""Checkout-Step-One画面からCancelで戻ったときに、カートが変わらないことのテスト"""

from playwright.sync_api import Page

from data.checkout_data import CHECKOUT_DATA
from data.products import PRODUCTS
from flows.checkout_flow import CheckoutFlow
from utils.ui_assertions.checkout_assertions import (
    expect_badge_count,
    expect_cart_item_count,
    expect_in_cart,
    expect_on_cart_page,
)


class TestCheckoutStepOneCart:
    """カートとの関係を確認する。"""

    def test_cart_unchanged_after_cancel(self, logged_page: Page) -> None:
        """TC-CO1-012: CancelでCart画面へ戻っても、カートの内容とバッジが変わらないこと。"""
        checkout_flow = CheckoutFlow(logged_page)
        backpack = PRODUCTS["backpack"]
        bike_light = PRODUCTS["bike_light"]

        checkout_flow.open_step_one_with([backpack, bike_light])

        checkout_flow.fill_checkout_info(
            CHECKOUT_DATA["first_name"], CHECKOUT_DATA["last_name"], CHECKOUT_DATA["postal_code"]
        )
        checkout_flow.cancel_from_step_one()
        # 失敗したときに、画面が移らなかったのか、カートの内容が変わったのかを区別できるように、
        # 先にCart画面であることを確認する
        expect_on_cart_page(checkout_flow)

        # 並び順は別のテストで確認するため、ここでは確認しない
        expect_cart_item_count(checkout_flow, 2)
        expect_in_cart(checkout_flow, backpack["name"])
        expect_in_cart(checkout_flow, bike_light["name"])
        expect_badge_count(checkout_flow, 2)
