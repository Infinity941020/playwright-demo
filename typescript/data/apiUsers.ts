// LoginのAPIテスト時に、リクエストで送信する認証情報。
export const apiUsers = {

  // 正しい認証情報
  validUser: {
    email: 'test@example.com',
    password: 'password123',
  },

  // 誤った認証情報
  invalidUser: {
    email: 'invalid@test.com',
    password: 'wrong-password',
  },
} as const;
