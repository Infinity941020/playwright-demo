"""Products画面の操作と、画面の表示確認をまとめる。

- 並べ替えで並び順が変わっても同じ商品を操作できるように、
  商品ごとの部分は、商品名で商品のカードを探してから、その中で探す。
  例：ボタン・価格
- ログインしていないときに開くと、その画面ではなくLogin画面が表示されるため、
  画面を開く操作では表示を確認しない。表示確認は呼び出す側で行う
"""

import re

from playwright.sync_api import Locator, Page, expect

from utils.urls import URLS


class InventoryPage:
    def __init__(self, page: Page) -> None:
        self.page: Page = page
        self.inventory_list: Locator = page.locator('[data-test="inventory-list"]')
        self.inventory_items: Locator = page.locator('[data-test="inventory-item"]')
        self.item_names: Locator = page.locator('[data-test="inventory-item-name"]')
        self.item_prices: Locator = page.locator('[data-test="inventory-item-price"]')
        self.sort_select: Locator = page.locator('[data-test="product-sort-container"]')
        self.active_sort_option: Locator = page.locator('[data-test="active-option"]')

    def _item(self, product_name: str) -> Locator:
        """商品名が完全に一致する商品のカード。

        名前の一部が同じ別の商品を選ばないように、商品名が完全に一致する商品のカードを選ぶ。
        """
        name_pattern = re.compile(rf"^{re.escape(product_name)}$")
        return self.inventory_items.filter(
            has=self.page.locator('[data-test="inventory-item-name"]', has_text=name_pattern)
        )

    # ボタンのdata-test属性には商品ごとに違う名前が入るため、カードの中でボタンの文言で探す。
    # 文言で、追加済みかどうかも区別できる
    def _add_to_cart_button(self, product_name: str) -> Locator:
        return self._item(product_name).get_by_role("button", name="Add to cart", exact=True)

    def _remove_button(self, product_name: str) -> Locator:
        return self._item(product_name).get_by_role("button", name="Remove", exact=True)

    # 文言の確認では、カードの中のボタンを、表示名を指定せずにbutton要素として探す。
    # 商品名と画像のリンクにもrole属性の「button」が付くため、button要素に限定する。
    # ボタンが2つあると1つに決まらずに確認が失敗するため、Add to cartとRemoveの両方が表示される不具合も検出できる
    def _item_button(self, product_name: str) -> Locator:
        return self._item(product_name).locator("button")

    def goto(self) -> None:
        self.page.goto(URLS["inventory"])

    def goto_product_detail(self, product_id: int) -> None:
        self.page.goto(f"{URLS['inventory_item']}?id={product_id}")

    def reload(self) -> None:
        self.page.reload()

    def select_sort(self, option_label: str) -> None:
        self.sort_select.select_option(label=option_label)

    def add_to_cart(self, product_name: str) -> None:
        self._add_to_cart_button(product_name).click()

    def remove_from_cart(self, product_name: str) -> None:
        self._remove_button(product_name).click()

    def click_product_name(self, product_name: str) -> None:
        self._item(product_name).locator('[data-test="inventory-item-name"]').click()

    def click_product_image(self, product_name: str) -> None:
        # 商品画像と画像のリンクのdata-test属性には、商品ごとに違う名前が入るため、名前の終わりの部分で探す
        self._item(product_name).locator('a[data-test$="-img-link"]').click()

    def expect_on_page(self) -> None:
        """Products画面が表示されていることを、URLの完全な一致と、商品一覧の表示で確認する。"""
        expect(self.page).to_have_url(URLS["inventory"])
        expect(self.inventory_list).to_be_visible()

    def expect_product_count(self, count: int) -> None:
        expect(self.inventory_items).to_have_count(count)

    def expect_all_product_elements_visible(self) -> None:
        """すべての商品に、画像・商品名・説明・価格・Add to cartボタンが表示されていることを確認する。"""
        # 商品がまだ表示されていないと、何も確認せずに終わってしまうため、最初の商品の表示を待機する
        expect(self.inventory_items.first).to_be_visible()
        for item in self.inventory_items.all():
            expect(item.locator('img[data-test$="-img"]')).to_be_visible()
            expect(item.locator('[data-test="inventory-item-name"]')).to_be_visible()
            expect(item.locator('[data-test="inventory-item-desc"]')).to_be_visible()
            expect(item.locator('[data-test="inventory-item-price"]')).to_be_visible()
            expect(item.locator("button")).to_be_visible()
            expect(item.locator("button")).to_have_text("Add to cart")

    def expect_product_price(self, product_name: str, price: str) -> None:
        expect(self._item(product_name).locator('[data-test="inventory-item-price"]')).to_have_text(price)

    def expect_product_names(self, product_names: list[str]) -> None:
        """商品名が、渡した順に並んでいることを確認する。"""
        expect(self.item_names).to_have_text(product_names)

    def expect_product_prices(self, prices: list[str]) -> None:
        """価格が、渡した順に並んでいることを確認する。"""
        expect(self.item_prices).to_have_text(prices)

    def expect_selected_sort(self, option_label: str) -> None:
        expect(self.active_sort_option).to_have_text(option_label)

    def expect_add_to_cart_button(self, product_name: str) -> None:
        expect(self._item_button(product_name)).to_be_visible()
        expect(self._item_button(product_name)).to_have_text("Add to cart")

    def expect_remove_button(self, product_name: str) -> None:
        expect(self._item_button(product_name)).to_be_visible()
        expect(self._item_button(product_name)).to_have_text("Remove")

    def expect_on_product_detail_page(self, product_id: int) -> None:
        """商品詳細画面へ移ったことを確認する。画面の中身は確認しない。"""
        expect(self.page).to_have_url(f"{URLS['inventory_item']}?id={product_id}")
