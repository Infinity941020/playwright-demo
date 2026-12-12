# 画面仕様書：Checkout-Step-Two画面（注文内容の確認）

## ■ 画面概要
ECサイト（SauceDemo）の購入手続きの2画面目。カートの商品、支払い・配送の情報、
小計・税・合計を表示し、購入を確定（Finish）するか、取りやめる（Cancel）かを選ぶ。
本画面は認証済みであることが前提であり、未認証状態ではアクセスできない。

対象URL：https://www.saucedemo.com/checkout-step-two.html
対象ユーザー：standard_user
（problem_user等の特殊ユーザーは本仕様の対象外。今後の拡張候補とする）

対応するコード：
- TS版：`typescript/pages/CheckoutPage.ts`（CheckoutStepTwoPage）、`typescript/flows/CheckoutFlow.ts`、
  `typescript/utils/uiAssertions/checkoutAssertions.ts`、テストは `typescript/tests/ui/checkout/checkout-step-two-*.spec.ts`
- Python版：`python/pages/checkout_page.py`（CheckoutStepTwoPage）、`python/flows/checkout_flow.py`、
  `python/utils/ui_assertions/checkout_assertions.py`、テストは `python/tests/ui/checkout/test_checkout_step_two_*.py`

実行するブラウザ：TS版は Chromium・Firefox・WebKit、Python版は Chromium
（テストケースの14件は、TS版で Chromium・Firefox・WebKit の3つで確かめている。そのほかの実機確認（金額の組み合わせ63通り・判断できない挙動など）は、Firefox・WebKit では確かめていない）

実機確認：2026-11-09（Playwright調査用スクリプトにて確認）

---

## ■ 項目一覧

| 項目名 | 種別 | 表示内容 |
|---|---|---|
| 画面タイトル | テキスト | Checkout: Overview |
| 一覧の見出し | テキスト | QTY ／ Description |
| 数量 | テキスト | 1（常に1） |
| 商品名 | テキスト（リンク） | 商品名 |
| 商品説明 | テキスト | 商品の説明文 |
| 価格 | テキスト | $xx.xx 形式 |
| 支払い情報 | テキスト | 見出し「Payment Information:」／ 値「SauceCard #31337」 |
| 配送情報 | テキスト | 見出し「Shipping Information:」／ 値「Free Pony Express Delivery!」 |
| 金額の見出し | テキスト | Price Total |
| 小計 | テキスト | 「Item total: $xx.xx」形式 |
| 税 | テキスト | 「Tax: $x.xx」形式 |
| 合計 | テキスト | 「Total: $xx.xx」形式 |
| キャンセルボタン | ボタン | Cancel |
| 購入確定ボタン | ボタン | Finish |
| カートアイコン | アイコン（リンク） | 右上に表示。カート内件数をバッジで表示（0件のときは非表示） |

※ 商品の行には、商品画像と Remove ボタンは表示されない。
※ Checkout-Step-One画面 で入力した名前・郵便番号は、本画面には表示されない（実機確認済み）。
※ 数量・商品名・説明・価格は、カート内の商品1件ごとに1行で表示される。
※ ヘッダーのメニュー（ハンバーガーメニュー）はLogout機能で扱うため、本仕様の対象外とする。

---

## ■ 表示

- カート内の商品が、カートに追加した順に表示される
- 商品名と価格は、Products画面の表示（products_spec.md「表示商品」）と同じである
  （実機確認済み（2026-11-09））

---

## ■ 金額の計算

| 項目 | 計算方法 |
|---|---|
| 小計（Item total） | カート内の商品価格の合計 |
| 税（Tax） | 小計 × 8%（小数第2位まで。端数処理は「■ 端数処理について」参照） |
| 合計（Total） | 小計 ＋ 税 |

### 実機で確認した値（例）

| カートの中身 | Item total | Tax | Total |
|---|---|---|---|
| Sauce Labs Onesie（$7.99） | $7.99 | $0.64 | $8.63 |
| Sauce Labs Fleece Jacket（$49.99） | $49.99 | $4.00 | $53.99 |
| Sauce Labs Backpack ＋ Sauce Labs Bike Light | $39.98 | $3.20 | $43.18 |
| Sauce Labs Bolt T-Shirt ＋ Test.allTheThings() T-Shirt (Red)（同じ価格） | $31.98 | $2.56 | $34.54 |
| 全6商品 | $129.94 | $10.40 | $140.34 |

- 税率8%と「合計＝小計＋税」は、商品の組み合わせ63通りすべてで実機の値と一致することを確認済み
- 全6商品は、カートに入れる順番を逆にしても同じ値になることを確認済み

### 端数処理について
- 切り捨てではない（切り捨てでは63通りすべてが実機の値と一致しない）
- 画面操作で作れるカートの状態では、すべての商品価格が「.99」で終わるため、四捨五入と切り上げのどちらでも同じ結果になり、区別できない
- 参考：画面操作では作れない状態（同じ商品を重複してカートに入れた状態）での確認結果は、四捨五入と一致した
- 本仕様では、端数処理の方式（四捨五入か切り上げか）は規定しない

---

## ■ 画面遷移

| 操作 | 遷移先 |
|---|---|
| Finish を押下 | Checkout-Complete画面（/checkout-complete.html） |
| Cancel を押下 | Products画面（/inventory.html） |
| 商品名をクリック | 商品詳細画面（/inventory-item.html?id=商品ID） |
| カートアイコンをクリック | Cart画面（/cart.html） |

※ Cancel の遷移先は、Checkout-Step-One画面（Cart画面へ戻る）と異なり、Products画面である（実機で確認済み。TC-CO2-008 で確かめている）。
※ 商品IDは、両版共通の shared/data/products.json の定義を参照（例：Sauce Labs Bike Light は id=0）。
※ 遷移先の画面（Checkout-Complete画面／Products画面／商品詳細画面／Cart画面）の中身は本仕様の対象外。本仕様では「遷移すること」までを扱う。

---

## ■ 状態

| 操作 | カートの中身・バッジ |
|---|---|
| Finish を押下 | カートが空になる（バッジは表示されなくなり、Products画面の全商品が「Add to cart」に戻る） |
| Cancel を押下 | 変わらない |
| 商品名・カートアイコンをクリック | 変わらない |
| ページを再読み込み | 変わらない（商品・金額・バッジの表示とも同じ） |

---

## ■ 未ログイン時

- 未ログイン状態で /checkout-step-two.html に直接アクセスした場合、
  Login画面（https://www.saucedemo.com/）へ戻され、以下のエラーメッセージが表示される

| ケース | メッセージ文言 |
|---|---|
| 未ログインでのアクセス | Epic sadface: You can only access '/checkout-step-two.html' when you are logged in. |

---

## ■ 業務ルール

- 本画面はログイン済みのユーザーのみ利用できる
- 税は小計の8%である
- 購入を確定（Finish）すると、カートは空になる
- 購入を取りやめる（Cancel）と、カートの中身は変わらずに Products画面へ戻る

---

## ■ 実機で確認したが、意図された仕様か不具合かを判断できない挙動

以下は事実として記録し、本仕様のテスト対象には含めない（扱いは別途判断）。

| 挙動 | 実機確認の結果 |
|---|---|
| 小計の桁あふれ | 商品の組み合わせによって、小計が丸められずに表示される（例：Sauce Labs Bike Light ＋ Sauce Labs Fleece Jacket で「Item total: $59.980000000000004」）。63通り中6通りで発生し、同じ商品でもカートの順番で表示が変わる。税と合計は常に小数第2位まで表示される |
| Checkout-Step-One画面 を経由しない表示・購入 | ログイン済みであれば、Checkout-Step-One画面 で購入者情報を入力しなくても本画面を表示でき、Finish で購入まで完了できる |
| カートが空のときの表示・購入 | 商品の行なしで表示され、$0 の注文として Finish で購入まで完了できる（cart_spec.md の「カートが空の状態での Checkout」と同じ扱い） |
| カートが空のときの小計の形式 | 「Item total: $0」のみ小数がない（税と合計は「$0.00」） |
| 購入完了後のブラウザの「戻る」 | 商品の行がない空の本画面が表示される |
| Checkout-Step-One画面 の入力値が表示されない | 確認画面であるが、購入者情報（名前・郵便番号）が表示されない |

---

## ■ 本仕様の対象外

| 項目 | 理由 |
|---|---|
| ハンバーガーメニュー | Logout機能で扱う |
| Checkout-Complete画面・Products画面・商品詳細画面・Cart画面の中身 | それぞれの画面の仕様で扱う（商品詳細は今後の拡張候補） |
| 特殊ユーザー（problem_user等） | 今後の拡張候補 |
| 上記「判断できない挙動」6件 | 意図された仕様か不具合かを判断できないため |
| 端数処理の方式（四捨五入か切り上げか） | 画面操作で作れる状態では区別できないため |
