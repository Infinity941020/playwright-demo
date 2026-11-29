"""Cart の API の返事を確かめる。"""

from playwright.sync_api import APIResponse

from utils.api_assertions.common_assertions import expect_status

_STATUS_OK = 200
_STATUS_CREATED = 201
_STATUS_BAD_REQUEST = 400


def expect_add_cart_success(response: APIResponse, product_id: int, quantity: int) -> None:
    """カートに追加できたことを確かめる（201、id が整数、productId・quantity が期待値と同じ）。"""
    expect_status(response, _STATUS_CREATED)
    body = response.json()
    # Python では真偽値も整数として扱われるため、真偽値は除く
    assert isinstance(body["id"], int) and not isinstance(body["id"], bool)
    assert body["productId"] == product_id
    assert body["quantity"] == quantity


def expect_cart_bad_request(response: APIResponse, error: str) -> None:
    """カートに追加できなかったことを確かめる（400、エラーの文言が期待値と同じ）。"""
    expect_status(response, _STATUS_BAD_REQUEST)
    assert response.json()["error"] == error


def expect_get_cart_list_success(response: APIResponse, expected_items: list[dict]) -> None:
    """カートの一覧を取得できたことを確かめる（200、行の数と、各行の指定した項目の値が期待値と同じ）。

    期待値の各行には、確かめたい項目だけを書く（例：{"productId": 1}）。行は追加した順に並ぶ。
    """
    expect_status(response, _STATUS_OK)
    items = response.json()["items"]
    assert len(items) == len(expected_items)
    for item, expected in zip(items, expected_items, strict=True):
        assert {key: item[key] for key in expected} == expected


def expect_delete_cart_success(response: APIResponse) -> None:
    """カートから削除できたことを確かめる（200、success が true）。"""
    expect_status(response, _STATUS_OK)
    assert response.json()["success"] is True
