"""画面に表示されるエラーの文言。

ログインせずに画面を開いたときの文言は、{path}の部分に、開いた画面のパスを入れて使う。
例：/cart.html
"""

from data.shared_data import load_shared_data

MESSAGES = load_shared_data("messages.json")
