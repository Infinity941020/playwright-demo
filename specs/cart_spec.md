# 画面仕様書：Cart画面（カート）

## ■ 画面概要
ECサイト（SauceDemo）のCart画面。カートに入れた商品の一覧を確認し、
商品の削除、買い物の継続（Products画面へ戻る）、購入手続き（Checkout）への遷移を行う。
本画面は認証済みであることが前提であり、未認証状態ではアクセスできない。

対象URL：https://www.saucedemo.com/cart.html
対象ユーザー：standard_user
（problem_user等の特殊ユーザーは本仕様の対象外。今後の拡張候補とする）

対応するコード：
- TS版：`typescript/pages/CartPage.ts`、`typescript/flows/CartFlow.ts`、`typescript/utils/uiAssertions/cartAssertions.ts`、
  テストは `typescript/tests/ui/cart/`
- Python版：`python/pages/cart_page.py`、`python/flows/cart_flow.py`、`python/utils/ui_assertions/cart_assertions.py`、
  テストは `python/tests/ui/cart/`

実行するブラウザ：TS版は Chromium・Firefox・WebKit、Python版は Chromium
（テストケースの11件は、TS版で Chromium・Firefox・WebKit の3つで確かめている。そのほかの実機確認（判断できない挙動など）は、Firefox・WebKit では確かめていない）

TS版の Wiki「Cart仕様」には、本画面のカートの状態（商品リスト・バッジ）に関する挙動が含まれている。Wiki の見直しは後の作業で行う。

実機確認：2026-10-07（Playwright調査用スクリプトにて確認）

---

## ■ 項目一覧

| 項目名 | 種別 | 表示ラベル／内容 |
|---|---|---|
| 画面タイトル | テキスト | Your Cart |
| 一覧の見出し | テキスト | QTY ／ Description |
| 数量 | テキスト | 1（常に1。変更する手段はない） |
| 商品名 | テキスト（リンク） | 商品名 |
| 商品説明 | テキスト | 商品の説明文 |
| 価格 | テキスト | $xx.xx 形式 |
| 削除ボタン | ボタン | Remove |
| 買い物継続ボタン | ボタン | Continue Shopping |
| 購入手続きボタン | ボタン | Checkout |
| カートアイコン | アイコン（リンク） | 右上に表示。カート内件数をバッジで表示 |

※ 商品画像は表示されない。
※ 数量・商品名・説明・価格・Removeボタンは、カート内の商品1件ごとに1行で表示される。
※ ヘッダーのメニュー（ハンバーガーメニュー）はLogout機能で扱うため、本仕様の対象外とする。

---

## ■ 表示

### カートが空のとき
- 表示される：画面タイトル、一覧の見出し、Continue Shopping ボタン、Checkout ボタン
- 表示されない：商品の行、カートバッジ

### カートに商品があるとき
- カート内の商品1件につき1行表示される
- 各行に「数量（1）／商品名／説明／価格／Removeボタン」が表示される
- 商品名と価格は、Products画面の表示（products_spec.md「表示商品」）と同じである
  （実機確認済み（2026-10-07））

### 並び順
- カートに追加した順に表示される（商品ID順・商品名順ではない）

| Products画面で追加した順（実機確認例） | Cart画面での表示順 |
|---|---|
| Backpack → Bike Light → Onesie | Backpack → Bike Light → Onesie |
| Onesie → Bike Light → Backpack | Onesie → Bike Light → Backpack |
| Bike Light → Backpack → Onesie | Bike Light → Backpack → Onesie |

（Bike Light → Backpack → Onesie の行は、2026-11-21 に手元で TC-CART-003 を実行して確かめた。TS版は Chromium・Firefox・WebKit、Python版は Chromium）

---

## ■ 操作

| 操作 | 一覧の変化 | カートバッジの変化 |
|---|---|---|
| Remove を押下 | 押した商品の行が一覧から消える（他の商品の行は残る） | 件数が1減る |
| 最後の1件を Remove | 商品の行がなくなる（見出し・Checkoutボタンは残る） | バッジ自体が表示されなくなる |

---

## ■ 画面遷移

| 操作 | 遷移先 |
|---|---|
| Continue Shopping を押下 | Products画面（/inventory.html） |
| Checkout を押下 | Checkout-Step-One画面（/checkout-step-one.html） |
| 商品名をクリック | 商品詳細画面（/inventory-item.html?id=商品ID） |

※ 商品IDは両版共通の shared/data/products.json の定義を参照（例：Sauce Labs Bike Light は id=0）
※ 遷移先の画面（Products画面／Checkout-Step-One画面／商品詳細画面）の中身は本仕様の対象外。本仕様では「遷移すること」までを対象とする。
※ カートが空の状態でも Checkout ボタンは押下でき、/checkout-step-one.html に遷移する（実機確認済み。エラーや制止はない）。
  意図された仕様か不具合かを判断できないため、事実として記録するのみとし、テストの対象外とする（今後の拡張候補）。

---

## ■ Products画面との連動

- Cart画面で Remove した商品は、Products画面に戻ると「Add to cart」ボタンに戻っている
- Remove していない商品は、Products画面で「Remove」ボタンのまま

---

## ■ 状態の保持

| 状態 | ページ再読み込み後 |
|---|---|
| カートの内容（商品の行・バッジ件数） | 保持される |

---

## ■ 未ログイン時

- 未ログイン状態で /cart.html に直接アクセスした場合、
  Login画面（https://www.saucedemo.com/）へ戻され、以下のエラーメッセージが表示される

| ケース | メッセージ文言 |
|---|---|
| 未ログインでのアクセス | Epic sadface: You can only access '/cart.html' when you are logged in. |

---

## ■ 業務ルール

- 本画面はログイン済みのユーザーのみ利用できる
- 画面操作では、同じ商品をカートに2つ以上入れることはできない（Products画面で追加するとボタンが Remove に変わるため）
- ある商品の削除は、他の商品のカート内の状態に影響しない
- カートの内容は、ページを再読み込みしても保持される
- Cart画面での削除は、Products画面の表示にも反映される

---

## ■ 本仕様の対象外

| 項目 | 理由 |
|---|---|
| ハンバーガーメニュー | Logout機能で扱う |
| Checkoutの各画面・商品詳細画面の中身 | それぞれの画面の仕様で扱う（商品詳細画面は今後の拡張候補） |
| 特殊ユーザー（problem_user等） | 今後の拡張候補 |
| カートが空の状態での Checkout | 意図された仕様か不具合かを判断できないため（今後の拡張候補） |
| 存在しない商品IDや同じ商品IDがカートに入った状態 | 画面操作では作れない状態のため。ブラウザの保存領域（localStorage）を直接書き換えた場合に限り発生する（実機確認：一覧とバッジの件数がずれる、同じ商品が2行に分かれる） |
