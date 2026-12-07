// モックが返す認証情報・トークン・ユーザー情報・エラー文言などの値。
// モックの設定値の項目名の表記は、
// スネークケース形式からキャメルケース形式に変換する。
// 例：valid_email → validEmail
// ただしユーザー情報は、項目の追加時にレスポンスから漏れないように、項目名を変換せずそのまま渡す。
// モックの値の誤りに気付けるように、テストの期待値にはここの値を使用しない
import sharedApiMock from '../../shared/data/api_mock.json' with { type: 'json' };

export const mockData = {

  login: {
    validEmail: sharedApiMock.login.valid_email,
    validPassword: sharedApiMock.login.valid_password,
    token: sharedApiMock.login.token,
    userNotFoundError: sharedApiMock.login.user_not_found_error,
  },

  user: {
    existingUser: sharedApiMock.user.existing_user,
  },

  cart: {
    invalidPayloadError: sharedApiMock.cart.invalid_payload_error,
  },

  checkout: {
    invalidPayloadError: sharedApiMock.checkout.invalid_payload_error,
    callLimit: sharedApiMock.checkout.call_limit,
    callLimitError: sharedApiMock.checkout.call_limit_error,
    callLimitMessage: sharedApiMock.checkout.call_limit_message,
  },

  logout: {
    unauthorizedError: sharedApiMock.logout.unauthorized_error,
    invalidRequestError: sharedApiMock.logout.invalid_request_error,
  },

  server: {
    noHandlerError: sharedApiMock.server.no_handler_error,
  },
} as const;
