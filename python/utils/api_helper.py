"""APIごとにリクエストを送る。

接続先のホストとポートは、テストごとに起動するモックのサーバーに合わせて、通信の部品の作成時に決める。
本文がないときの返事を確認するため、送る値に「None」を渡すと、本文なしで送る。
"""

from playwright.sync_api import APIRequestContext, APIResponse

_BASE_PATH = "/api"


def execute_login_api(request: APIRequestContext, payload: dict) -> APIResponse:
    return request.post(f"{_BASE_PATH}/login", data=payload)


def execute_get_user_api(request: APIRequestContext, user_id: int) -> APIResponse:
    """ユーザーの情報を取得するだけで、変更はしない。"""
    return request.get(f"{_BASE_PATH}/users/{user_id}")


def execute_add_cart_api(request: APIRequestContext, payload: dict | None) -> APIResponse:
    return request.post(f"{_BASE_PATH}/cart", data=payload)


def execute_get_cart_api(request: APIRequestContext) -> APIResponse:
    return request.get(f"{_BASE_PATH}/cart")


def execute_delete_cart_api(request: APIRequestContext, cart_id: int) -> APIResponse:
    return request.delete(f"{_BASE_PATH}/cart/{cart_id}")


def execute_checkout_api(request: APIRequestContext, payload: dict | None) -> APIResponse:
    return request.post(f"{_BASE_PATH}/checkout", data=payload)


def execute_logout_api(request: APIRequestContext, body: dict | None = None, token: str | None = None) -> APIResponse:
    """ログアウトのリクエストを送る。トークンを渡すとAuthorizationヘッダーに付け、本文を渡さなければ本文なしで送る。"""
    return request.post(
        f"{_BASE_PATH}/logout",
        data=body,
        headers={"Authorization": token} if token is not None else None,
    )
