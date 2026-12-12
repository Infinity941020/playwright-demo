"""UserのAPIの返事を確認する。"""

from playwright.sync_api import APIResponse

from utils.api_assertions.common_assertions import expect_same_value, expect_status

_STATUS_OK = 200
_STATUS_NOT_FOUND = 404


def expect_single_user_response(response: APIResponse, user: dict) -> None:
    """ユーザーの情報を取得できたことを確認する（200、dataの項目と値が期待値と同じ）。"""
    expect_status(response, _STATUS_OK)
    expect_same_value(response.json()["data"], user)


def expect_user_not_found(response: APIResponse) -> None:
    """存在しないユーザーとして、「404」と空のオブジェクトが返ったことを確認する。"""
    expect_status(response, _STATUS_NOT_FOUND)
    expect_same_value(response.json(), {})
