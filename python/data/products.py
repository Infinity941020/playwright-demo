"""Products画面に表示される商品と、ソートの選択肢。

値は両版共通のテストデータ（JSON）にある。
"""

from data.shared_data import load_shared_data

_PRODUCTS_DATA = load_shared_data("products.json")

# Products画面の初期表示における表示順はName (A to Z)である。
# 商品詳細画面のURLの後ろに付くidは、各商品の番号となる。
# 例：inventory-item.html?id=4
PRODUCTS = _PRODUCTS_DATA["products"]

# ソートの選択肢（画面に表示される文言）
SORT_OPTIONS = _PRODUCTS_DATA["sort_options"]
