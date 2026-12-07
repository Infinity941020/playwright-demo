"""CheckoutのAPIテスト時に、リクエストで送信するカートの番号・ユーザーの番号・合計金額。

「0」は「値なし」と判定されるため、値に「0」を使わない。
"""

API_CHECKOUT = {
    # 正しい内容で購入する値（TC-API-CHECKOUT-001）
    "valid_checkout": {"cartId": 1, "userId": 2, "totalPrice": 3000},
    # 必須項目を1つずつ省いて送る値（TC-API-CHECKOUT-002〜004）
    "input_patterns": {
        "missing_cart_id": {"userId": 2, "totalPrice": 3000},
        "missing_user_id": {"cartId": 1, "totalPrice": 3000},
        "missing_total_price": {"cartId": 1, "userId": 2},
    },
}
