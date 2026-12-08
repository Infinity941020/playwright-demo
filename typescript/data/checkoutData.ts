// Checkout-Step-One画面で入力する氏名や郵便番号等の購入者情報。
// 購入者情報の項目名の表記は、
// スネークケース形式からキャメルケース形式に変換する。
// 例：first_name → firstName
import sharedCheckout from '../../shared/data/checkout.json' with { type: 'json' };

export type CheckoutInfo = {
  readonly firstName: string;
  readonly lastName: string;
  readonly postalCode: string;
};

export const checkoutData: CheckoutInfo = {
  firstName: sharedCheckout.first_name,
  lastName: sharedCheckout.last_name,
  postalCode: sharedCheckout.postal_code,
};
