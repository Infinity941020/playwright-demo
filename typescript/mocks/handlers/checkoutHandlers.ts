import { type Handler, type MockRequest, type MockResponse, hasValue, isObject } from '../handlerTypes';
import { mockData } from '../mockData';

// CheckoutのAPI。
// 呼び出し回数は、ハンドラーを作るたびに「0」から数え直す。
// サーバーはテストごとに新しく立てるため、テスト間で回数が引き継がれない
export function createCheckoutHandlers(): Handler[] {

  let checkoutCount = 0;

  function checkout(request: MockRequest): MockResponse {

    const body = request.json();

    checkoutCount += 1;

    // 呼び出し回数が上限に達した場合は、「401」を返す
    if (checkoutCount >= mockData.checkout.callLimit) {
      return {
        status: 401,
        body: { error: mockData.checkout.callLimitError, message: mockData.checkout.callLimitMessage },
      };
    }

    if (body === null) {
      return { status: 400, body: { error: mockData.checkout.invalidPayloadError } };
    }

    // cartId・userId・totalPriceのどれかが「0」の場合も、「値なし」と判定して、「400」を返す
    if (
      !isObject(body) ||
      !hasValue(body.cartId) ||
      !hasValue(body.userId) ||
      !hasValue(body.totalPrice)
    ) {
      return { status: 400, body: { error: mockData.checkout.invalidPayloadError } };
    }

    return {
      status: 201,
      body: {
        success: true,

        // checkoutIdには、呼び出した時刻をミリ秒で入れる
        checkoutId: Date.now(),

        cartId: body.cartId,
        userId: body.userId,
        totalPrice: body.totalPrice,
      },
    };
  }

  return [{ method: 'POST', path: '/api/checkout', resolver: checkout }];
}
