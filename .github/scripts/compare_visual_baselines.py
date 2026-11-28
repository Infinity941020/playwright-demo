"""撮影用の実行で、両版が撮った基準画像を比べる。

両版の画像は、名前の組と、大きさと全画素が同じでなければならない（両版で1組の基準画像を共通に使うため）。
- 片方の版だけにある画像や、コミット済みの名前にあるのに撮れなかった画像があれば、名前を書いて失敗にする
- コミット済みにない新しい名前の画像は、失敗にせず「新しい画像」として書く（画面を足したときのため）
- 違う画像があれば、ファイルごとの違いを書き、違う所に色を付けた差分の画像を作って、失敗にする
- 両版が同じときは、コミット済みの画像と比べた結果も、同じ形で書き、違う画像には差分の画像を作る。
  撮り直しで変わった画像を、コミットの前に分かるようにするため
- 結果は標準出力と、GitHub Actions のジョブの要約（GITHUB_STEP_SUMMARY）に書く
両版を対等に比べるため、どちらの版のテストのコードも使わない。

使い方：python compare_visual_baselines.py
  <TS版の画像のフォルダ> <Python版の画像のフォルダ> <コミット済みの画像のフォルダ>
  <両版の差分の画像の出力先> <コミット済みとの差分の画像の出力先>
"""

import os
import sys
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageChops

# Python版の比べ方で、違う画素とみなす差のしきい値（TS版の比べ方の threshold 0.2 に合わせた値）。
# 赤・緑・青の差の最大値がこれを超えた画素の数と割合を書く
_PIXEL_THRESHOLD = 51

# しきい値を超えた画素の割合が、これ以下なら、文字の縁のぼかしの違いとみなして、もう一度動かす
# （手順は README.md の「基準画像の撮り直し」）。普段のテストの許容値（1%）よりずっと小さい値として決めた
_BLUR_RATIO_LIMIT = 0.0001

# 差分の画像で、違う画素を塗る色（赤）
_DIFF_COLOR = (255, 0, 0)


@dataclass(frozen=True)
class _Difference:
    """2枚の違いの説明。"""

    summary: str


def _load(path: Path) -> Image.Image:
    with Image.open(path) as file:
        return file.convert("RGB")


def _size_text(image: Image.Image) -> str:
    return f"{image.size[0]}×{image.size[1]}"


def _compare(first_path: Path, second_path: Path, labels: tuple[str, str], diff_path: Path) -> _Difference | None:
    """2枚が同じなら None を、違えば違いを返し、差分の画像を作る。名前は、大きさが違うときの説明に使う。"""
    first = _load(first_path)
    second = _load(second_path)

    if first.size != second.size:
        return _Difference(
            f"大きさが違う（{labels[0]} {_size_text(first)}、{labels[1]} {_size_text(second)}）"
        )

    difference = ImageChops.difference(first, second)
    box = difference.getbbox()
    if box is None:
        return None

    red, green, blue = difference.split()
    max_channel_diff = ImageChops.lighter(ImageChops.lighter(red, green), blue)
    changed = max_channel_diff.point(lambda value: 255 if value > 0 else 0)
    changed_pixels = changed.histogram()[255]
    over_threshold = sum(max_channel_diff.histogram()[_PIXEL_THRESHOLD + 1:])
    over_ratio = over_threshold / (first.size[0] * first.size[1])
    limit_text = "以下" if over_ratio <= _BLUR_RATIO_LIMIT else "を超える"

    white = Image.new("RGB", first.size, (255, 255, 255))
    background = Image.blend(first.convert("L").convert("RGB"), white, 0.7)
    diff_path.parent.mkdir(parents=True, exist_ok=True)
    Image.composite(Image.new("RGB", first.size, _DIFF_COLOR), background, changed).save(diff_path)

    left, top, right, bottom = box
    red_max, green_max, blue_max = (channel.getextrema()[1] for channel in (red, green, blue))
    return _Difference(
        f"違う画素 {changed_pixels}、範囲 x={left}〜{right - 1}・y={top}〜{bottom - 1}、"
        f"差の最大値 赤 {red_max}・緑 {green_max}・青 {blue_max}、"
        f"差が{_PIXEL_THRESHOLD}を超える画素 {over_threshold}（{over_ratio:.4%}。{_BLUR_RATIO_LIMIT:.2%}{limit_text}）"
    )


def _diff_path(folder: Path, name: str) -> Path:
    return folder / f"{Path(name).stem}-diff.png"


def _png_names(folder: Path) -> set[str]:
    return {path.name for path in folder.glob("*.png")}


def _join(names: set[str]) -> str:
    return "、".join(sorted(names))


def main() -> int:
    if len(sys.argv) != 6:
        print(__doc__)
        return 2

    ts_dir, py_dir, committed_dir, diff_dir, committed_diff_dir = (Path(arg) for arg in sys.argv[1:])
    ts_names, py_names, committed_names = _png_names(ts_dir), _png_names(py_dir), _png_names(committed_dir)

    lines = ["## 両版の画像の比較", ""]
    problems = []

    if not ts_names and not py_names:
        problems.append("画像が1枚もない")
    if ts_names - py_names:
        problems.append(f"TS版だけにある（Python版で撮れなかった）：{_join(ts_names - py_names)}")
    if py_names - ts_names:
        problems.append(f"Python版だけにある（TS版で撮れなかった）：{_join(py_names - ts_names)}")
    if committed_names - ts_names:
        problems.append(f"コミット済みにあるのに、TS版で撮れなかった：{_join(committed_names - ts_names)}")
    if committed_names - py_names:
        problems.append(f"コミット済みにあるのに、Python版で撮れなかった：{_join(committed_names - py_names)}")
    lines += [f"- {problem}" for problem in problems]

    new_names = (ts_names | py_names) - committed_names
    if new_names:
        lines.append(f"- 新しい画像（コミット済みにない名前）：{_join(new_names)}")
    if problems or new_names:
        lines.append("")

    both_names = sorted(ts_names & py_names)
    rows = []
    for name in both_names:
        difference = _compare(ts_dir / name, py_dir / name, ("TS版", "Python版"), _diff_path(diff_dir, name))
        rows.append((name, difference))
    mismatched = [(name, difference) for name, difference in rows if difference is not None]

    if mismatched:
        lines += ["| ファイル | 結果（TS版と Python版） |", "|---|---|"]
        lines += [f"| {name} | {difference.summary if difference else '同じ'} |" for name, difference in rows]
        lines += ["", "違う画像がある。差分の画像（違う画素を赤で塗ったもの）を成果物で確かめること"]
    elif both_names:
        lines.append(f"両版の{len(both_names)}枚とも同じ（大きさと全画素）：" + "、".join(both_names))

    failed = bool(problems or mismatched)
    if not failed:
        lines += ["", "### コミット済みの画像との比較", "", "| ファイル | 結果（コミット済みと今回） |", "|---|---|"]
        for name in sorted(committed_names):
            difference = _compare(
                committed_dir / name, py_dir / name, ("コミット済み", "今回"), _diff_path(committed_diff_dir, name)
            )
            lines.append(f"| {name} | {'同じ' if difference is None else '変わった：' + difference.summary} |")

    report = "\n".join(lines) + "\n"
    print(report)
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as file:
            file.write(report)

    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
