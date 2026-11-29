"""マージの前に外す一時的なテスト。

1回目だけ失敗させ、CI で再実行で成功したテスト（flaky）が、要約と Slack の通知に1件として出ることと、
1回目の失敗のトレースとスクリーンショットが成果物に残ることを確かめる。
"""

from playwright.sync_api import Page, expect

from utils.urls import URLS

_attempts: list[int] = []


class TestTempFlaky:
    def test_temp_flaky_passes_on_rerun(self, page: Page) -> None:
        """一時的なテスト：1回目だけ失敗し、再実行で成功すること（マージの前に外す）。"""
        page.goto(URLS["login"])
        expect(page).to_have_url(URLS["login"])
        _attempts.append(1)
        assert len(_attempts) > 1, "1回目だけ失敗させる"
