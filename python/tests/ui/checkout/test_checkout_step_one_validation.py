"""Checkout-Step-One画面の入力チェックのテスト。

入力が足りないときは、エラーの文言の全体と、Checkout-Step-One画面のままであることを、この順に確認する。
画面のままであることは押す前から成り立つため、先にエラーの文言で、押した結果を確認する。
"""

import pytest
from playwright.sync_api import Page

from data.checkout_data import CHECKOUT_DATA
from data.messages import MESSAGES
from data.products import PRODUCTS
from flows.checkout_flow import CheckoutFlow
from utils.ui_assertions.checkout_assertions import (
    expect_checkout_error_message,
    expect_on_checkout_step_one_page,
    expect_on_checkout_step_two_page,
)

_FIRST_NAME_REQUIRED_MESSAGE = MESSAGES["checkout"]["first_name_required"]
_LAST_NAME_REQUIRED_MESSAGE = MESSAGES["checkout"]["last_name_required"]
_POSTAL_CODE_REQUIRED_MESSAGE = MESSAGES["checkout"]["postal_code_required"]


class TestCheckoutStepOneValidation:
    """入力チェックを確認する。"""

    def test_all_fields_blank(self, logged_page: Page) -> None:
        """TC-CO1-002: 3項目すべて未入力のとき、名のエラーだけが表示されること。"""
        checkout_flow = CheckoutFlow(logged_page)

        checkout_flow.open_step_one_with([PRODUCTS["backpack"]])

        checkout_flow.proceed_to_overview_step()

        expect_checkout_error_message(checkout_flow, _FIRST_NAME_REQUIRED_MESSAGE)
        expect_on_checkout_step_one_page(checkout_flow)

    # 1項目だけを空欄にする3通りで、同じ方法で確認する
    @pytest.mark.parametrize(
        ("first_name", "last_name", "postal_code", "error_message"),
        [
            (
                "",
                CHECKOUT_DATA["last_name"],
                CHECKOUT_DATA["postal_code"],
                _FIRST_NAME_REQUIRED_MESSAGE,
            ),
            (
                CHECKOUT_DATA["first_name"],
                "",
                CHECKOUT_DATA["postal_code"],
                _LAST_NAME_REQUIRED_MESSAGE,
            ),
            (
                CHECKOUT_DATA["first_name"],
                CHECKOUT_DATA["last_name"],
                "",
                _POSTAL_CODE_REQUIRED_MESSAGE,
            ),
        ],
        ids=["TC-CO1-003", "TC-CO1-004", "TC-CO1-005"],
    )
    def test_single_field_blank(
        self,
        logged_page: Page,
        first_name: str,
        last_name: str,
        postal_code: str,
        error_message: str,
    ) -> None:
        """TC-CO1-003/004/005: 1項目だけ未入力のとき、その項目のエラーが表示されること。"""
        checkout_flow = CheckoutFlow(logged_page)

        checkout_flow.open_step_one_with([PRODUCTS["backpack"]])

        checkout_flow.fill_checkout_info(first_name, last_name, postal_code)
        checkout_flow.proceed_to_overview_step()

        expect_checkout_error_message(checkout_flow, error_message)
        expect_on_checkout_step_one_page(checkout_flow)

    def test_error_switches_until_all_fields_filled(self, logged_page: Page) -> None:
        """TC-CO1-006: 再度Continueを押すと、エラーが切り替わり、すべて入力すれば次の画面へ進めること。"""
        checkout_flow = CheckoutFlow(logged_page)

        checkout_flow.open_step_one_with([PRODUCTS["backpack"]])

        # 3項目とも空欄のときのエラーは、別のテストで確認するため、ここでは確認しない
        checkout_flow.proceed_to_overview_step()

        checkout_flow.fill_checkout_info(CHECKOUT_DATA["first_name"], "", "")
        checkout_flow.proceed_to_overview_step()

        expect_checkout_error_message(checkout_flow, _LAST_NAME_REQUIRED_MESSAGE)
        expect_on_checkout_step_one_page(checkout_flow)

        checkout_flow.fill_checkout_info(
            CHECKOUT_DATA["first_name"], CHECKOUT_DATA["last_name"], CHECKOUT_DATA["postal_code"]
        )
        checkout_flow.proceed_to_overview_step()

        expect_on_checkout_step_two_page(checkout_flow)
