// Checkout の API のテストで送る値。
// 値は API のテストケースの操作の値と同じにする。値に 0 を使わない
// （モックは 0 を「値がない」と見なすため。API の仕様書の「判断できない挙動」）
export const apiCheckout = {

  // 正しい内容で購入する値（TC-API-CHECKOUT-001）
  validCheckout: { cartId: 1, userId: 2, totalPrice: 3000 },

  // 必須項目を1つずつ省いて送る値（TC-API-CHECKOUT-002〜004）
  inputPatterns: {
    missingCartId: { userId: 2, totalPrice: 3000 },
    missingUserId: { cartId: 1, totalPrice: 3000 },
    missingTotalPrice: { cartId: 1, userId: 2 },
  },
} as const;
