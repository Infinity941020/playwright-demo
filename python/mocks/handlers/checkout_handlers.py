"""CheckoutのAPI。

呼び出し回数は、ハンドラーを作るたびに「0」から数え直す。
サーバーはテストごとに新しく立てるため、テスト間で回数が引き継がれない。
"""

import time

from mocks.handler_types import Handler, MockRequest, MockResponse
from mocks.mock_data import MOCK_DATA

_CHECKOUT = MOCK_DATA["checkout"]


def create_checkout_handlers() -> list[Handler]:
    checkout_count = 0

    def checkout(request: MockRequest) -> MockResponse:
        nonlocal checkout_count
        body = request.json()

        checkout_count += 1

        # 呼び出し回数が上限に達した場合は、「401」を返す
        if checkout_count >= _CHECKOUT["call_limit"]:
            return MockResponse(
                401,
                {"error": _CHECKOUT["call_limit_error"], "message": _CHECKOUT["call_limit_message"]},
            )

        if body is None:
            return MockResponse(400, {"error": _CHECKOUT["invalid_payload_error"]})

        # cartId・userId・totalPriceのどれかが「0」の場合も、「値なし」と判定して、「400」を返す
        if not isinstance(body, dict) or not body.get("cartId") or not body.get("userId") or not body.get("totalPrice"):
            return MockResponse(400, {"error": _CHECKOUT["invalid_payload_error"]})

        return MockResponse(
            201,
            {
                "success": True,
                # checkoutIdには、呼び出した時刻をミリ秒で入れる
                "checkoutId": int(time.time() * 1000),
                "cartId": body["cartId"],
                "userId": body["userId"],
                "totalPrice": body["totalPrice"],
            },
        )

    return [Handler("POST", "/api/checkout", checkout)]
