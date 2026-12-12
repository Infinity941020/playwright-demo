"""CheckoutのAPIの返事を確認する。"""

from playwright.sync_api import APIResponse

from utils.api_assertions.common_assertions import expect_same_value, expect_status

_STATUS_CREATED = 201
_STATUS_BAD_REQUEST = 400


def expect_checkout_success(response: APIResponse, cart_id: int, user_id: int, total_price: int) -> None:
    """購入できたことを確認する（201、successがtrue、checkoutIdが整数、ほかの項目が送った値と同じ）。"""
    expect_status(response, _STATUS_CREATED)
    body = response.json()
    assert body["success"] is True
    # Pythonでは真偽値も整数と判定されるため、真偽値は除く
    assert isinstance(body["checkoutId"], int) and not isinstance(body["checkoutId"], bool)
    expect_same_value(body["cartId"], cart_id)
    expect_same_value(body["userId"], user_id)
    expect_same_value(body["totalPrice"], total_price)


def expect_checkout_bad_request(response: APIResponse, error: str) -> None:
    """購入できなかったことを確認する（400、エラーの文言が期待値と同じ）。"""
    expect_status(response, _STATUS_BAD_REQUEST)
    expect_same_value(response.json()["error"], error)
