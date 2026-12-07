"""LoginのAPIテスト時に、リクエストで送信する認証情報。"""

API_USERS = {
    # 正しい認証情報（TC-API-LOGIN-001）
    "valid_user": {
        "email": "test@example.com",
        "password": "password123",
    },
    # 誤った認証情報（TC-API-LOGIN-002）
    "invalid_user": {
        "email": "invalid@test.com",
        "password": "wrong-password",
    },
}
