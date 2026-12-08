"""複数のAPIで共通に使う確認。

値が一致すれば型も一致するため、レスポンスの項目は、形ではなく値で確認する。
ただしPythonの比べ方では、「True」と「1」、「4.0」と「4」を同じと判定するため、その違いは見分けない。
値を決められないidなどは、整数であることだけを確認する。真偽値は除く。
"""

from playwright.sync_api import APIResponse


def expect_status(response: APIResponse, expected_status: int) -> None:
    assert response.status == expected_status
