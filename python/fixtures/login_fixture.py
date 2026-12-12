"""ログイン済みの画面（Products画面を開いた状態）をテストに渡す。

テストのたびに画面からログインすると遅くなるため、standard_userでログインした状態（Cookieなどの保存内容）を、
テストの実行全体で1回だけ作ってファイルに保存し、各テストで読み込む。
"""

from collections.abc import Iterator
from pathlib import Path

import pytest
from playwright.sync_api import Browser, Page
from pytest_playwright import CreateContextCallback

from data.users import USERS
from pages.inventory_page import InventoryPage
from pages.login_page import LoginPage

_STORAGE_STATE_PATH = Path(__file__).resolve().parent.parent / ".auth" / "standard_user.json"


@pytest.fixture(scope="session")
def standard_user_storage_state(browser: Browser) -> Iterator[Path]:
    """standard_userでログインした状態を、テストの実行全体で1回だけ作って保存し、そのファイルの場所を渡す。"""
    _STORAGE_STATE_PATH.parent.mkdir(parents=True, exist_ok=True)

    # テストで使う閲覧環境とは切り離した、ログインしていない一時的な閲覧環境でログインし、保存したら閉じる
    context = browser.new_context()
    try:
        page = context.new_page()

        login_page = LoginPage(page)
        login_page.goto()
        login_page.expect_on_login_page()
        login_page.login(USERS["standard"]["username"], USERS["standard"]["password"])
        # ログインに失敗した状態を保存しないように、保存の前にProducts画面が表示されていることを確認する
        InventoryPage(page).expect_on_page()

        context.storage_state(path=str(_STORAGE_STATE_PATH))
    finally:
        context.close()

    yield _STORAGE_STATE_PATH


@pytest.fixture
def logged_page(new_context: CreateContextCallback, standard_user_storage_state: Path) -> Iterator[Page]:
    """standard_userでログイン済みの画面を渡す。

    実行時に指定した、画面の保存・記録（トレース）・録画の設定を、このテストにも効かせるため、
    閲覧環境は、pytest-playwrightが用意する作り方で作る。
    """
    context = new_context(storage_state=str(standard_user_storage_state))
    page = context.new_page()

    inventory_page = InventoryPage(page)
    inventory_page.goto()
    inventory_page.expect_on_page()

    yield page
