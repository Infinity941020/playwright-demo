"""Products画面に表示される商品と、ソートの選択肢。"""

from data.shared_data import load_shared_data

_PRODUCTS_DATA = load_shared_data("products.json")

# 並び順の確認に使うため、商品は、Products画面の初期表示の順に並ぶ。初期表示の順はName (A to Z)である。
# 商品詳細画面のURLの後ろに付くidは、各商品の番号となる。
# 例：inventory-item.html?id=4
PRODUCTS = _PRODUCTS_DATA["products"]

# 画面に表示されるソートの選択肢の文言
SORT_OPTIONS = _PRODUCTS_DATA["sort_options"]
