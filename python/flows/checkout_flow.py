"""Checkoutの画面での操作と、その結果の確認を、利用者の操作の単位でまとめる。

- ボタンやアイコンを押す操作では移った先の画面を確認しないため、表示確認は呼び出す側で行う
- 前提の状態を作る操作は、開いた画面が表示されたことまで確認する
"""

from playwright.sync_api import Page

from pages.cart_page import CartPage
from pages.checkout_page import CheckoutCompletePage, CheckoutStepOnePage, CheckoutStepTwoPage
from pages.header_component import HeaderComponent
from pages.inventory_page import InventoryPage


class CheckoutFlow:
    def __init__(self, page: Page) -> None:
        self._step_one_page = CheckoutStepOnePage(page)
        self._step_two_page = CheckoutStepTwoPage(page)
        self._complete_page = CheckoutCompletePage(page)
        self._header = HeaderComponent(page)
        # 前提の状態を作るためと、操作の後に移るCart画面の表示を確認するために使う
        self._cart_page = CartPage(page)
        # 操作の後に移るProducts画面・商品詳細画面の表示を確認するために使う
        self._inventory_page = InventoryPage(page)

    def open_step_one_with(self, products: list[dict]) -> None:
        """渡した商品がカートに入った状態で、Checkout-Step-One画面をURLで開く。

        Products画面の不具合で、Checkoutの各画面のテストまで失敗しないように、
        カートの中身は、ブラウザの保存領域への直接書き込みで作る。
        保存領域はサイトごとに分かれるため、ログイン済みの画面（SauceDemoの画面を開いた状態）から呼ぶ。
        Cart画面からの遷移は、その画面のテストで確認しているため、Checkout-Step-One画面はURLで開く。
        Checkout-Step-One画面には商品の行がなく、カートが空でも先へ進めるため、
        開いた後に、バッジの件数が入れた件数と同じことを確認する。
        商品は、商品のデータにある1商品分のまとまりを渡す。
        """
        self._cart_page.set_cart_contents([product["id"] for product in products])
        self._step_one_page.goto()
        self._step_one_page.expect_on_page()
        self._header.expect_badge_count(len(products))

    def access_step_one_directly(self) -> None:
        """Checkout-Step-One画面のURLを開く。

        ログインしていないときの確認に使う。
        ログインしていないときに開くとLogin画面が表示されるため、表示は確認しない。
        """
        self._step_one_page.goto()

    def reload_step_one(self) -> None:
        """再読み込みして、Checkout-Step-One画面のままであることを確認する。

        再読み込みでLogin画面へ戻された場合などに、別の画面のまま後の処理へ進まないように、
        Checkout-Step-One画面であることを確認する。
        """
        self._step_one_page.reload()
        self._step_one_page.expect_on_page()

    def fill_checkout_info(self, first_name: str, last_name: str, postal_code: str) -> None:
        self._step_one_page.fill_info(first_name, last_name, postal_code)

    def proceed_to_overview_step(self) -> None:
        """Continueを押す。入力が足りないときは、画面は移らない。"""
        self._step_one_page.click_continue()

    def cancel_from_step_one(self) -> None:
        self._step_one_page.click_cancel()

    def close_error(self) -> None:
        self._step_one_page.close_error()

    def expect_on_step_one_page(self) -> None:
        self._step_one_page.expect_on_page()

    def expect_step_one_page_layout(self) -> None:
        """タイトル・3つの入力欄のプレースホルダー・Cancel・Continueが表示されていることを確認する。

        バッジはヘッダーの確認で行うため、ここでは確認しない。
        """
        self._step_one_page.expect_page_layout()

    def expect_error_message(self, message: str) -> None:
        self._step_one_page.expect_error_message(message)

    def expect_no_error(self) -> None:
        self._step_one_page.expect_no_error()

    def expect_info_values(self, first_name: str, last_name: str, postal_code: str) -> None:
        self._step_one_page.expect_info_values(first_name, last_name, postal_code)

    def open_step_two_with(self, products: list[dict], checkout_info: dict) -> None:
        """渡した商品と購入者情報で、Checkout-Step-Two画面を開く。

        渡した商品がカートに入った状態で、Checkout-Step-One画面から購入者情報を入れてContinueを押す。
        Checkout-Step-Two画面のURLを直接開けることは、意図された仕様か不具合かを判断できない挙動のため、
        前提の状態を作るときには使わない。
        購入者情報は、first_name・last_name・postal_codeを持つまとまりを渡す。
        """
        self.open_step_one_with(products)
        self.fill_checkout_info(checkout_info["first_name"], checkout_info["last_name"], checkout_info["postal_code"])
        self.proceed_to_overview_step()
        self._step_two_page.expect_on_page()

    def access_step_two_directly(self) -> None:
        """Checkout-Step-Two画面のURLを開く。

        ログインしていないときの確認に使う。
        ログインしていないときに開くとLogin画面が表示されるため、表示は確認しない。
        """
        self._step_two_page.goto()

    def reload_step_two(self) -> None:
        """再読み込みして、Checkout-Step-Two画面のままであることを確認する。

        再読み込みでLogin画面へ戻された場合などに、別の画面のまま後の処理へ進まないように、
        Checkout-Step-Two画面であることを確認する。
        """
        self._step_two_page.reload()
        self._step_two_page.expect_on_page()

    def complete_purchase(self) -> None:
        """Finishを押して購入を確定する。"""
        self._step_two_page.click_finish()

    def cancel_from_step_two(self) -> None:
        self._step_two_page.click_cancel()

    def open_product_detail(self, product_name: str) -> None:
        self._step_two_page.click_product_name(product_name)

    def expect_on_step_two_page(self) -> None:
        self._step_two_page.expect_on_page()

    def expect_step_two_page_layout(self) -> None:
        """タイトル・見出し・支払い／配送情報・金額の見出し・Cancel・Finishが表示されていることを確認する。

        商品の行と金額、バッジは、それぞれ別の確認で行うため、ここでは確認しない。
        """
        self._step_two_page.expect_page_layout()

    def expect_step_two_items_displayed(self, products: list[dict]) -> None:
        """Checkout-Step-Two画面の商品の表示を確認する（行数、各行の表示項目、商品名と価格の組み合わせ）。"""
        self._step_two_page.expect_item_count(len(products))
        self._step_two_page.expect_all_item_elements_visible()
        for product in products:
            self._step_two_page.expect_item_price(product["name"], product["price"])

    def expect_step_two_item_names_in_order(self, product_names: list[str]) -> None:
        self._step_two_page.expect_item_names(product_names)

    def expect_step_two_item_count(self, count: int) -> None:
        self._step_two_page.expect_item_count(count)

    def expect_step_two_item_listed(self, product_name: str) -> None:
        """Checkout-Step-Two画面に、渡した商品の行があることを確認する。並び順は問わない。"""
        self._step_two_page.expect_item_listed(product_name)

    def expect_step_two_amounts(self, item_total: str, tax: str, total: str) -> None:
        self._step_two_page.expect_amounts(item_total, tax, total)

    def open_complete_with(self, products: list[dict], checkout_info: dict) -> None:
        """渡した商品で購入を完了し、Checkout-Complete画面を開く。

        渡した商品がカートに入った状態から、Checkout-Step-One画面・Checkout-Step-Two画面を経て購入を完了する。
        Checkout-Complete画面のURLを直接開けることは、意図された仕様か不具合かを判断できない挙動のため、
        前提の状態を作るときには使わない。
        購入者情報は、first_name・last_name・postal_codeを持つまとまりを渡す。
        """
        self.open_step_two_with(products, checkout_info)
        self.complete_purchase()
        self._complete_page.expect_on_page()

    def access_complete_directly(self) -> None:
        """Checkout-Complete画面のURLを開く。

        ログインしていないときの確認に使う。
        ログインしていないときに開くとLogin画面が表示されるため、表示は確認しない。
        """
        self._complete_page.goto()

    def back_home(self) -> None:
        """Back Homeを押してProducts画面へ戻る。"""
        self._complete_page.click_back_home()

    def expect_on_checkout_complete_page(self) -> None:
        self._complete_page.expect_on_page()

    def expect_complete_page_layout(self) -> None:
        """タイトル・見出し・本文・画像・Back Home・Generate PDF orderが表示されていることを確認する。

        バッジはヘッダーの確認で行うため、ここでは確認しない。
        """
        self._complete_page.expect_page_layout()

    def open_cart(self) -> None:
        """カートアイコンからCart画面を開く。"""
        self._header.click_cart_icon()

    def expect_badge_count(self, count: int) -> None:
        self._header.expect_badge_count(count)

    def expect_on_inventory_page(self) -> None:
        self._inventory_page.expect_on_page()

    def expect_on_product_detail_page(self, product_id: int) -> None:
        self._inventory_page.expect_on_product_detail_page(product_id)

    def expect_on_cart_page(self) -> None:
        self._cart_page.expect_on_page()

    def expect_cart_item_count(self, count: int) -> None:
        self._cart_page.expect_item_count(count)

    def expect_in_cart(self, product_name: str) -> None:
        """カートに、渡した商品の行があることを確認する。並び順は問わない。"""
        self._cart_page.expect_item_listed(product_name)
