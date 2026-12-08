"""ログインの異常系のテスト。

入力値の保持のテストを除き、ログインに失敗することのテストは、
エラーの文言の全体と、Login画面のままであることを、この順に確認する。
Login画面のままであることは押す前から成り立つため、先にエラーの文言で、押した結果を確認する。
入力値の保持のテストは、エラーの表示の後に、ユーザー名の入力値が残っていることを確認する。
"""

import pytest
from playwright.sync_api import Page

from data.messages import MESSAGES
from data.users import USERS
from flows.login_flow import LoginFlow
from utils.ui_assertions.login_assertions import (
    expect_login_error_message,
    expect_on_login_page,
    expect_username_retained,
)

_USERNAME_REQUIRED_MESSAGE = MESSAGES["login"]["username_required"]
_PASSWORD_REQUIRED_MESSAGE = MESSAGES["login"]["password_required"]
_CREDENTIALS_MISMATCH_MESSAGE = MESSAGES["login"]["credentials_mismatch"]
_LOCKED_OUT_MESSAGE = MESSAGES["login"]["locked_out"]


class TestLoginFailure:
    """ログインの異常系を確認する。"""

    def test_missing_username(self, page: Page) -> None:
        """TC-LOGIN-002: ユーザー名を入力せずにログインすると、失敗すること。"""
        login_flow = LoginFlow(page)

        login_flow.login("", USERS["standard"]["password"])

        expect_login_error_message(login_flow, _USERNAME_REQUIRED_MESSAGE)
        expect_on_login_page(login_flow)

    def test_missing_password(self, page: Page) -> None:
        """TC-LOGIN-003: パスワードを入力せずにログインすると、失敗すること。"""
        login_flow = LoginFlow(page)

        login_flow.login(USERS["standard"]["username"], "")

        expect_login_error_message(login_flow, _PASSWORD_REQUIRED_MESSAGE)
        expect_on_login_page(login_flow)

    def test_missing_username_and_password(self, page: Page) -> None:
        """TC-LOGIN-004: ユーザー名・パスワードの両方が空だと、ユーザー名のエラーでログインに失敗すること。"""
        login_flow = LoginFlow(page)

        login_flow.login("", "")

        expect_login_error_message(login_flow, _USERNAME_REQUIRED_MESSAGE)
        expect_on_login_page(login_flow)

    # ユーザー名だけ・パスワードだけが誤っている2つの組は、同じエラーの文言になるため、同じ方法で確認する
    @pytest.mark.parametrize(
        "user_key",
        ["wrong_username_only", "wrong_password_only"],
        ids=["TC-LOGIN-005", "TC-LOGIN-006"],
    )
    def test_single_field_wrong(self, page: Page, user_key: str) -> None:
        """TC-LOGIN-005/006: ユーザー名・パスワードのどちらか片方だけが誤っていると、ログインに失敗すること。"""
        login_flow = LoginFlow(page)

        login_flow.login(USERS[user_key]["username"], USERS[user_key]["password"])

        expect_login_error_message(login_flow, _CREDENTIALS_MISMATCH_MESSAGE)
        expect_on_login_page(login_flow)

    def test_locked_out_user(self, page: Page) -> None:
        """TC-LOGIN-007: ロックされたユーザーでは、ログインに失敗すること。"""
        login_flow = LoginFlow(page)

        login_flow.login(USERS["locked"]["username"], USERS["locked"]["password"])

        expect_login_error_message(login_flow, _LOCKED_OUT_MESSAGE)
        expect_on_login_page(login_flow)

    def test_username_retained_after_failure(self, page: Page) -> None:
        """TC-LOGIN-008: ログイン失敗後、ユーザー名の入力値が保持されること。"""
        login_flow = LoginFlow(page)
        username = USERS["standard"]["username"]

        login_flow.login(username, "")

        # 入力欄の値はボタンを押す前から同じため、先にエラーの文言で、ログインに失敗したことを確認する
        expect_login_error_message(login_flow, _PASSWORD_REQUIRED_MESSAGE)
        expect_username_retained(login_flow, username)
