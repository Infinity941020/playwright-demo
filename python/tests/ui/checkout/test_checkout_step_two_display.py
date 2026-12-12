"""Checkout-Step-Two画面の表示のテスト"""

from playwright.sync_api import Page

from data.checkout_data import CHECKOUT_DATA
from data.products import PRODUCTS, PRODUCTS_IN_DISPLAY_ORDER
from flows.checkout_flow import CheckoutFlow
from utils.ui_assertions.checkout_assertions import (
    expect_badge_count,
    expect_checkout_step_two_page_layout,
    expect_step_two_item_names_in_order,
    expect_step_two_items_displayed,
)


class TestCheckoutStepTwoDisplay:
    """Checkout-Step-Two画面の表示を確認する。"""

    def test_page_displayed_as_spec(self, logged_page: Page) -> None:
        """TC-CO2-001: 画面が仕様どおりに表示されること。"""
        checkout_flow = CheckoutFlow(logged_page)

        checkout_flow.open_step_two_with([PRODUCTS["backpack"], PRODUCTS["bike_light"]], CHECKOUT_DATA)

        expect_checkout_step_two_page_layout(checkout_flow)
        expect_badge_count(checkout_flow, 2)

    def test_all_products_displayed_as_spec(self, logged_page: Page) -> None:
        """TC-CO2-002: 全商品をカートに入れたとき、全商品が仕様どおりに表示されること。"""
        checkout_flow = CheckoutFlow(logged_page)
        all_products = PRODUCTS_IN_DISPLAY_ORDER

        checkout_flow.open_step_two_with(all_products, CHECKOUT_DATA)

        expect_step_two_items_displayed(checkout_flow, all_products)

    def test_items_listed_in_cart_order(self, logged_page: Page) -> None:
        """TC-CO2-003: カートに追加した順に表示されること。"""
        checkout_flow = CheckoutFlow(logged_page)
        # 商品名・商品の番号・価格のどの順（昇順・降順）にもならない並びにして、
        # カートの順で並んでいることを区別できるようにする。
        # 入れる商品の番号は0→4→2
        products = [PRODUCTS["bike_light"], PRODUCTS["backpack"], PRODUCTS["onesie"]]

        checkout_flow.open_step_two_with(products, CHECKOUT_DATA)

        expect_step_two_item_names_in_order(checkout_flow, [product["name"] for product in products])
