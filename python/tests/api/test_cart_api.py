"""CartのAPIのテスト"""

import pytest
from playwright.sync_api import APIRequestContext

from data.api.api_carts import API_CARTS
from utils.api_assertions.cart_assertions import (
    expect_add_cart_success,
    expect_cart_bad_request,
    expect_delete_cart_success,
    expect_get_cart_list_success,
)
from utils.api_helper import (
    execute_add_cart_api,
    execute_delete_cart_api,
    execute_get_cart_api,
)

# レスポンスで返ってくるエラー文言の誤りに気付けるように、期待値のエラー文言は直接記述する
_INVALID_PAYLOAD_MESSAGE = "invalid payload"


class TestCartApi:
    """CartのAPIを確認する。"""

    def test_add_cart(self, api_request_context: APIRequestContext) -> None:
        """TC-API-CART-001: カートに追加すると、送った内容で行が作られること。"""
        payload = API_CARTS["valid_cart"]

        response = execute_add_cart_api(api_request_context, payload)

        expect_add_cart_success(response, payload["productId"], payload["quantity"])

    # 送る本文だけを切り替えて、同じ方法で確認する
    @pytest.mark.parametrize(
        "payload",
        [API_CARTS["input_patterns"]["missing_product_id"], None],
        ids=["TC-API-CART-002", "TC-API-CART-003"],
    )
    def test_add_cart_bad_request(self, api_request_context: APIRequestContext, payload: dict | None) -> None:
        """TC-API-CART-002/003: productIdがない、または本文がないと、400とエラーが返ること。"""
        # 送る値が「None」のときは、本文なしで送る
        response = execute_add_cart_api(api_request_context, payload)

        expect_cart_bad_request(response, _INVALID_PAYLOAD_MESSAGE)

    def test_add_cart_without_quantity(self, api_request_context: APIRequestContext) -> None:
        """TC-API-CART-004: quantityを省略すると、quantityが1になること。"""
        payload = API_CARTS["input_patterns"]["missing_quantity"]

        response = execute_add_cart_api(api_request_context, payload)

        expect_add_cart_success(response, payload["productId"], 1)

    def test_get_cart_list(self, api_request_context: APIRequestContext) -> None:
        """TC-API-CART-005: 一覧に、追加した行だけが返ること。"""
        items = API_CARTS["list_items"]

        for item in items:
            execute_add_cart_api(api_request_context, item)
        response = execute_get_cart_api(api_request_context)

        # 追加していない行が一覧に混ざらないことも、行の数で確認する
        expect_get_cart_list_success(response, items)

    def test_delete_cart(self, api_request_context: APIRequestContext) -> None:
        """TC-API-CART-006: 削除すると、一覧からその行がなくなること。"""
        first_item, second_item = API_CARTS["delete_items"]

        first_add_response = execute_add_cart_api(api_request_context, first_item)
        # 追加できていないと、削除する行のidを取り出せないため、先に追加できたことを確認する
        expect_add_cart_success(first_add_response, first_item["productId"], first_item["quantity"])
        first_id = first_add_response.json()["id"]
        execute_add_cart_api(api_request_context, second_item)
        delete_response = execute_delete_cart_api(api_request_context, first_id)
        list_response = execute_get_cart_api(api_request_context)

        expect_delete_cart_success(delete_response)
        expect_get_cart_list_success(list_response, [{"productId": second_item["productId"]}])
