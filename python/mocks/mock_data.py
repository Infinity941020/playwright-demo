"""モックが返す認証情報・トークン・ユーザー情報・エラー文言などの値。

モックの値の誤りに気付けるように、テストの期待値にはここの値を使用しない。
"""

from data.shared_data import load_shared_data

MOCK_DATA = load_shared_data("api_mock.json")
