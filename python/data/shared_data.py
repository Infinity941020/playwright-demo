"""テストデータのJSONを読み込む。

pytestを実行する場所に左右されないように、JSONの場所は、このファイルの場所から求める。
"""

import json
from pathlib import Path
from typing import Any

_SHARED_DATA_DIR = Path(__file__).resolve().parents[2] / "shared" / "data"


def load_shared_data(file_name: str) -> Any:
    """テストデータのJSONを、ファイル名を指定して読み込む。"""
    with (_SHARED_DATA_DIR / file_name).open(encoding="utf-8") as file:
        return json.load(file)
