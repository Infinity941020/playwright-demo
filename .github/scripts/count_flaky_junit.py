"""pytest の結果のファイル（JUnit XML）から、再実行で成功したテスト（flaky）を数え、CI のジョブの出力と要約に書く。

使い方：python count_flaky_junit.py <結果のファイル>
同じテストの記録が2つ以上あり、最後の記録が成功のものを flaky として数える。
結果のファイルを読めなかったとき・テストが1件も入っていないときは、件数を unknown とする（0件と区別するため）。
"""

import os
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

_UNKNOWN = "unknown"
_NOT_PASSED_TAGS = ("failure", "error", "skipped")


class UnknownCountError(Exception):
    """件数を決められないこと。メッセージに理由を持つ。"""


def find_flaky(path: Path) -> list[str]:
    """flaky のテストの名前を返す。件数を決められなければ UnknownCountError を出す。"""
    try:
        root = ET.parse(path).getroot()
    except (OSError, ET.ParseError) as error:
        raise UnknownCountError(f"結果のファイル（{path}）を読めなかった") from error
    records: dict[str, list[ET.Element]] = {}
    for case in root.iter("testcase"):
        name = f"{case.get('classname')}::{case.get('name')}"
        records.setdefault(name, []).append(case)
    if not records:
        raise UnknownCountError(f"結果のファイル（{path}）に、テストが1件も入っていない")
    return [name for name, cases in records.items() if len(cases) > 1 and _passed(cases[-1])]


def _passed(case: ET.Element) -> bool:
    return all(case.find(tag) is None for tag in _NOT_PASSED_TAGS)


def _summary(names: list[str] | None, reason: str) -> str:
    lines = ["### 再実行で成功したテスト（flaky）", ""]
    if names is None:
        lines.append(f"{reason}ため、件数は不明")
    elif not names:
        lines.append("なし")
    else:
        lines.append(f"{len(names)}件")
        lines.append("")
        lines.extend(f"- `{name}`" for name in names)
    return "\n".join(lines)


def _append(env_name: str, text: str) -> None:
    target = os.environ.get(env_name)
    if target:
        with open(target, "a", encoding="utf-8") as file:
            file.write(text)


def main() -> None:
    path = Path(sys.argv[1])
    names: list[str] | None
    reason = ""
    try:
        names = find_flaky(path)
    except UnknownCountError as error:
        names, reason = None, str(error)
    count = _UNKNOWN if names is None else str(len(names))
    summary = _summary(names, reason)
    print(summary)
    _append("GITHUB_OUTPUT", f"flaky={count}\n")
    _append("GITHUB_STEP_SUMMARY", summary + "\n")


if __name__ == "__main__":
    main()
