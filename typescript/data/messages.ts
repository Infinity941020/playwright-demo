// 画面に表示されるエラーの文言。
// エラー文言の項目名の表記は、
// スネークケース形式からキャメルケース形式に変換する。
// 例：username_required → usernameRequired
import sharedMessages from '../../shared/data/messages.json' with { type: 'json' };

export const messages: {
  readonly login: {
    readonly usernameRequired: string;
    readonly passwordRequired: string;
    readonly credentialsMismatch: string;
    readonly lockedOut: string;
    readonly notLoggedIn: string;
  };
  readonly checkout: {
    readonly firstNameRequired: string;
    readonly lastNameRequired: string;
    readonly postalCodeRequired: string;
  };
} = {

  login: {
    usernameRequired: sharedMessages.login.username_required,
    passwordRequired: sharedMessages.login.password_required,
    credentialsMismatch: sharedMessages.login.credentials_mismatch,
    lockedOut: sharedMessages.login.locked_out,

    // ログインせずに画面を開いたときの文言は、{path}の部分に、開いた画面のパスを入れて使う。
    // 例：/inventory.html
    notLoggedIn: sharedMessages.login.not_logged_in,
  },

  // Checkout-Step-One画面で、入力が足りないときの文言
  checkout: {
    firstNameRequired: sharedMessages.checkout.first_name_required,
    lastNameRequired: sharedMessages.checkout.last_name_required,
    postalCodeRequired: sharedMessages.checkout.postal_code_required,
  },
};
