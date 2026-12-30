import { type Handler, type MockRequest, type MockResponse, hasValue, isObject, toNumber } from '../handlerTypes';
import { mockData } from '../mockData';

type CartItem = {
  id: number;
  productId: unknown;
  quantity: unknown;
};

// CartのAPI（一覧・追加・削除）。
// カートの中身とidの連番は、ハンドラーを作るたびに新しく用意する。
// サーバーはテストごとに新しく立てるため、テスト間で状態が引き継がれない
export function createCartHandlers(): Handler[] {

  const cart: CartItem[] = [];
  let nextId = 1;

  function getCart(_request: MockRequest): MockResponse {
    return { status: 200, body: { items: cart } };
  }

  function addCart(request: MockRequest): MockResponse {

    const body = request.json();

    if (body === null) {
      return { status: 400, body: { error: mockData.cart.invalidPayloadError } };
    }

    // productIdが指定されていないときは「400」を返す。
    // productIdが「0」の場合も、「値なし」と判定して、「400」を返す
    if (!isObject(body) || !hasValue(body.productId)) {
      return { status: 400, body: { error: mockData.cart.invalidPayloadError } };
    }

    const item: CartItem = {
      id: nextId,
      productId: body.productId,

      // quantityが指定されていなければ「1」にする。「null」も指定なしと判定する
      quantity: body.quantity !== undefined && body.quantity !== null ? body.quantity : 1,
    };

    nextId += 1;
    cart.push(item);

    return { status: 201, body: item };
  }

  // 存在しないidを指定した場合も、「200」を返す
  function deleteCart(request: MockRequest): MockResponse {

    const cartId = toNumber(request.params.id);
    const remaining = cart.filter((item) => item.id !== cartId);

    cart.splice(0, cart.length, ...remaining);

    return { status: 200, body: { success: true } };
  }

  return [
    { method: 'GET', path: '/api/cart', resolver: getCart },
    { method: 'POST', path: '/api/cart', resolver: addCart },
    { method: 'DELETE', path: '/api/cart/{id}', resolver: deleteCart },
  ];
}
