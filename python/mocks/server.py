"""APIのテストが通信する、モックのサーバー。

- ほかのプログラムとぶつからないように、127.0.0.1の空いているポートで立て、別のスレッドで動かす
- テスト間で状態が引き継がれないように、テストごとにサーバーおよびハンドラーを新規作成する
"""

import json
import threading
from collections.abc import Callable
from http.server import BaseHTTPRequestHandler, HTTPServer

from mocks.handler_types import Handler, MockRequest, MockResponse
from mocks.handlers.cart_handlers import create_cart_handlers
from mocks.handlers.checkout_handlers import create_checkout_handlers
from mocks.handlers.login_handlers import create_login_handlers
from mocks.handlers.logout_handlers import create_logout_handlers
from mocks.handlers.user_handlers import create_user_handlers
from mocks.mock_data import MOCK_DATA

_REQUEST_TIMEOUT_SECONDS = 5


class MockServer:
    def __init__(self) -> None:
        # 各APIのハンドラー。サーバーを作るたびに、新しい状態で作る
        self._handlers: list[Handler] = [
            *create_login_handlers(),
            *create_user_handlers(),
            *create_cart_handlers(),
            *create_checkout_handlers(),
            *create_logout_handlers(),
        ]
        self._server: HTTPServer | None = None
        self._thread: threading.Thread | None = None

    @property
    def base_url(self) -> str:
        """接続先。起動した後に使う。

        例：http://127.0.0.1:50123
        """
        if self._server is None:
            raise RuntimeError("MockServer is not started")
        host, port = self._server.server_address[:2]
        return f"http://{host}:{port}"

    def start(self) -> None:
        """ポートに「0」を指定して、空いているポートを割り当ててもらって起動する。"""
        # 状態の読み書きが重ならないように、リクエストを1つずつ順に処理するサーバーを使う
        self._server = HTTPServer(("127.0.0.1", 0), self._create_request_handler())
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)
        self._thread.start()

    def stop(self) -> None:
        if self._server is not None:
            self._server.shutdown()
            self._server.server_close()
        if self._thread is not None:
            self._thread.join()
        self._server = None
        self._thread = None

    def _resolve(self, request: MockRequest) -> MockResponse:
        for handler in self._handlers:
            params = _match_path(handler.path, request.path)
            if handler.method == request.method and params is not None:
                request.params = params
                try:
                    return handler.resolver(request)
                except Exception as error:
                    # ハンドラーの中で起きた例外は、「500」を返す。
                    # 例：JSONとして読めない本文
                    return MockResponse(500, {"error": f"{type(error).__name__}: {error}"})
        # 登録されていないメソッド・パスには、「404」を返す。外の通信には流さない
        return MockResponse(404, {"error": MOCK_DATA["server"]["no_handler_error"]})

    def _create_request_handler(self) -> type[BaseHTTPRequestHandler]:
        resolve = self._resolve

        class _RequestHandler(BaseHTTPRequestHandler):
            # 本文が届かないリクエストで待ち続けて、サーバーを止められなくならないように、
            # 1つのリクエストを読む時間に上限を付ける。上限を過ぎたら、そのリクエストをあきらめる
            timeout = _REQUEST_TIMEOUT_SECONDS

            # 登録されていないメソッドにも「404」を返すため、メソッドの種類によらず、すべてのリクエストを同じ処理に渡す
            def __getattr__(self, name: str) -> Callable[[], None]:
                if name.startswith("do_"):
                    return self._handle
                raise AttributeError(name)

            def _handle(self) -> None:
                length = int(self.headers.get("Content-Length") or 0)
                request = MockRequest(
                    method=self.command,
                    path=self.path.split("?", 1)[0],
                    headers={name.lower(): value for name, value in self.headers.items()},
                    body=self.rfile.read(length) if length > 0 else b"",
                )
                response = resolve(request)
                payload = json.dumps(response.body).encode("utf-8")
                self.send_response(response.status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                # HEADのリクエストへの返事には本文を付けない決まりのため、本文は書き出さない
                if self.command != "HEAD":
                    self.wfile.write(payload)

            def log_message(self, format: str, *args: object) -> None:
                # テストの結果の表示が読みにくくならないように、アクセスログを出力しない
                pass

        return _RequestHandler


def _match_path(pattern: str, path: str) -> dict[str, str] | None:
    """パスがパターンに当てはまれば、{名前}の部分の値を返す。当てはまらなければ「None」を返す。

    例：/api/cart/{id}
    """
    pattern_parts = pattern.strip("/").split("/")
    path_parts = path.strip("/").split("/")
    if len(pattern_parts) != len(path_parts):
        return None
    params: dict[str, str] = {}
    for pattern_part, path_part in zip(pattern_parts, path_parts, strict=True):
        if pattern_part.startswith("{") and pattern_part.endswith("}"):
            params[pattern_part[1:-1]] = path_part
        elif pattern_part != path_part:
            return None
    return params
