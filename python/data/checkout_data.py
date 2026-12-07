"""Checkout-Step-One画面で入力する氏名や郵便番号等の購入者情報。

値は両版共通のテストデータ（JSON）にある。
"""

from data.shared_data import load_shared_data

# 値は Checkout Step One画面のテストケースの「入力に使う値」と同じにする
CHECKOUT_DATA = load_shared_data("checkout.json")
