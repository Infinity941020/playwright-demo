"""マージの前に外す一時的なテスト。

1回目だけ失敗させ、CI で再実行で成功したテスト（flaky）が、要約と Slack の通知に1件として出ることを確かめる。
"""

_attempts: list[int] = []


def test_temp_flaky_passes_on_rerun() -> None:
    """一時的なテスト：1回目だけ失敗し、再実行で成功すること（マージの前に外す）。"""
    _attempts.append(1)
    assert len(_attempts) > 1, "1回目だけ失敗させる"
