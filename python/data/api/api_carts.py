"""CartのAPIテスト時に、リクエストで送信する商品の番号と個数。

「0」は「値なし」と判定されるため、productIdに「0」を使わない。
"""

API_CARTS = {
    # 正しい内容で追加する値（TC-API-CART-001）
    "valid_cart": {"productId": 4, "quantity": 2},
    # 項目を省いて送る値（TC-API-CART-002・004）
    "input_patterns": {
        "missing_product_id": {"quantity": 1},
        "missing_quantity": {"productId": 4},
    },
    # 一覧を確かめるために追加する行（TC-API-CART-005）
    "list_items": [
        {"productId": 4, "quantity": 1},
        {"productId": 1, "quantity": 3},
    ],
    # 削除を確かめるために追加する行（TC-API-CART-006）
    "delete_items": [
        {"productId": 4, "quantity": 1},
        {"productId": 1, "quantity": 1},
    ],
}
