"""pytest の結果のファイル（JUnit XML）から、再実行で成功したテスト（flaky）を数え、CI のジョブの出力と要約に書く。

使い方：python count_flaky_junit.py <結果のファイル>
同じテストの記録が2つ以上あり、最後の記録が成功のものを flaky として数える。
結果のファイルを読めなかったときは、件数を unknown とする（0件と区別するため）。
TS版の count_flaky_playwright.mjs に対応。
"""

import os
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

_UNKNOWN = "unknown"
_NOT_PASSED_TAGS = ("failure", "error", "skipped")


def find_flaky(path: Path) -> list[str] | None:
    """flaky のテストの名前を返す。結果のファイルを読めなければ None を返す。"""
    try:
        root = ET.parse(path).getroot()
    except OSError, ET.ParseError:
        return None
    records: dict[str, list[ET.Element]] = {}
    for case in root.iter("testcase"):
        name = f"{case.get('classname')}::{case.get('name')}"
        records.setdefault(name, []).append(case)
    return [name for name, cases in records.items() if len(cases) > 1 and _passed(cases[-1])]


def _passed(case: ET.Element) -> bool:
    return all(case.find(tag) is None for tag in _NOT_PASSED_TAGS)


def _summary(names: list[str] | None, path: Path) -> str:
    lines = ["### 再実行で成功したテスト（flaky）", ""]
    if names is None:
        lines.append(f"結果のファイル（{path}）を読めなかったため、件数は不明")
    elif not names:
        lines.append("なし")
    else:
        lines.append(f"{len(names)}件")
        lines.append("")
        lines.extend(f"- {name}" for name in names)
    return "\n".join(lines)


def _append(env_name: str, text: str) -> None:
    target = os.environ.get(env_name)
    if target:
        with open(target, "a", encoding="utf-8") as file:
            file.write(text)


def main() -> None:
    path = Path(sys.argv[1])
    names = find_flaky(path)
    count = _UNKNOWN if names is None else str(len(names))
    summary = _summary(names, path)
    print(summary)
    _append("GITHUB_OUTPUT", f"flaky={count}\n")
    _append("GITHUB_STEP_SUMMARY", summary + "\n")


if __name__ == "__main__":
    main()
