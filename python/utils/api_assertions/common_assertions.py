"""複数のAPIで共通に使う確認。

値が一致すれば型も一致するため、レスポンスの項目は、形ではなく値で確認する。
値を決められないidなどは、整数であることだけを確認する。真偽値は除く。
"""

from typing import Any

from playwright.sync_api import APIResponse


def expect_status(response: APIResponse, expected_status: int) -> None:
    assert response.status == expected_status


def expect_same_value(actual: Any, expected: Any) -> None:
    """値が期待値と一致することを確認する。

    Pythonの「==」は真偽値と数を同一と判定するため、両者を別の値として比較する。
    例：「True」と「1」は違う値、「4.0」と「4」は同じ値
    辞書と一覧は、中身を同じ規則で比較する。
    """
    assert _is_same_value(actual, expected), f"実際の値：{actual!r}、期待値：{expected!r}"


def _is_same_value(actual: Any, expected: Any) -> bool:
    if isinstance(actual, bool) or isinstance(expected, bool):
        return type(actual) is type(expected) and actual == expected
    if isinstance(actual, dict) and isinstance(expected, dict):
        return actual.keys() == expected.keys() and all(_is_same_value(actual[key], expected[key]) for key in expected)
    if isinstance(actual, list) and isinstance(expected, list):
        return len(actual) == len(expected) and all(
            _is_same_value(actual_item, expected_item)
            for actual_item, expected_item in zip(actual, expected, strict=True)
        )
    if isinstance(actual, (dict, list)) or isinstance(expected, (dict, list)):
        return False
    return actual == expected
