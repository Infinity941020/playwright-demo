"""Products画面に表示される商品と、ソートの選択肢。"""

from data.shared_data import load_shared_data

_PRODUCTS_DATA = load_shared_data("products.json")

# 商品詳細画面のURLの後ろに付くidは、各商品の番号となる。
# 例：inventory-item.html?id=4
PRODUCTS = _PRODUCTS_DATA["products"]

# Products画面の初期表示の順に並べた商品の一覧。並べ替えの初期値は「Name (A to Z)」である。
# 商品を定義した順は、Products画面の初期表示と一致するとは限らないため、
# 並び順の確認と、全件を使うテストでは、この一覧を使用する。
PRODUCTS_IN_DISPLAY_ORDER = [
    PRODUCTS["backpack"],
    PRODUCTS["bike_light"],
    PRODUCTS["bolt_t_shirt"],
    PRODUCTS["fleece_jacket"],
    PRODUCTS["onesie"],
    PRODUCTS["red_t_shirt"],
]

# 画面に表示されるソートの選択肢の文言
SORT_OPTIONS = _PRODUCTS_DATA["sort_options"]
