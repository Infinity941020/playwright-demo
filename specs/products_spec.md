# 画面仕様書：Products画面（商品一覧）

## ■ 画面概要
ECサイト（SauceDemo）のProducts画面。ログイン成功後に最初に表示される画面。
商品の一覧表示、並び替え（ソート）、カートへの追加・削除、
商品詳細画面およびCart画面への遷移を行う。
本画面は認証済みであることが前提であり、未認証状態ではアクセスできない。

対象URL：https://www.saucedemo.com/inventory.html
対象ユーザー：standard_user
（problem_user等の特殊ユーザーは本仕様の対象外。今後の拡張候補とする）

対応するコード：
- TS版：`typescript/pages/InventoryPage.ts`、`typescript/pages/HeaderComponent.ts`、`typescript/flows/InventoryFlow.ts`、
  `typescript/utils/uiAssertions/inventoryAssertions.ts`、テストは `typescript/tests/ui/inventory/`
- Python版：`python/pages/inventory_page.py`、`python/pages/header_component.py`、`python/flows/inventory_flow.py`、
  `python/utils/ui_assertions/inventory_assertions.py`、テストは `python/tests/ui/inventory/`

実行するブラウザ：TS版は Chromium・Firefox・WebKit、Python版は Chromium
（テストケースの14件は、TS版で Chromium・Firefox・WebKit の3つで確かめている。そのほかの実機確認（同じ価格の商品の並び順の観測など）は、Firefox・WebKit では確かめていない）

TS版の Wiki では、Products画面は今は独立した画面として扱っておらず、Cart仕様の中に含まれている。Wiki の見直しは後の作業で行う。

実機確認：2026-10-07（Playwright調査用スクリプトにて確認）

---

## ■ 項目一覧

| 項目名 | 種別 | 表示ラベル／内容 |
|---|---|---|
| ソート選択 | プルダウン | 4種（「ソート」参照） |
| 商品画像 | 画像（リンク） | 商品ごとの画像 |
| 商品名 | テキスト（リンク） | 商品名 |
| 商品説明 | テキスト | 商品の説明文 |
| 価格 | テキスト | $xx.xx 形式 |
| カート追加／削除ボタン | ボタン | Add to cart ／ Remove（状態により切替） |
| カートアイコン | アイコン（リンク） | 右上に表示。カート内件数をバッジで表示 |

※ ヘッダーのメニュー（ハンバーガーメニュー）はLogout機能で扱うため、本仕様の対象外とする。

---

## ■ 表示商品（初期表示順）

| No | 商品名 | 価格 |
|---|---|---|
| 1 | Sauce Labs Backpack | $29.99 |
| 2 | Sauce Labs Bike Light | $9.99 |
| 3 | Sauce Labs Bolt T-Shirt | $15.99 |
| 4 | Sauce Labs Fleece Jacket | $49.99 |
| 5 | Sauce Labs Onesie | $7.99 |
| 6 | Test.allTheThings() T-Shirt (Red) | $15.99 |

- 表示件数：6件
- 各商品に「画像／商品名／説明／価格／カート追加ボタン」の5項目が表示される

---

## ■ ソート

| 選択肢（表示文言） | 並び順 |
|---|---|
| Name (A to Z) | 商品名の昇順（上記「表示商品」の表の順） ※初期選択 |
| Name (Z to A) | 商品名の降順（上記「表示商品」の表の逆順） |
| Price (low to high) | 価格の昇順 |
| Price (high to low) | 価格の降順 |

- 同じ価格の商品どうしの並び順は、仕様として規定しない
  （実機では Bolt T-Shirt → Test.allTheThings() T-Shirt (Red) の順を観測したが、
  保証された仕様かは不明なため）

---

## ■ カートへの追加・削除（本画面上の操作）

| 操作 | ボタンの変化 | カートバッジの変化 |
|---|---|---|
| Add to cart を押下 | 「Remove」に変わる | 件数が1増える |
| Remove を押下 | 「Add to cart」に戻る | 件数が1減る |
| カートが0件になる | － | バッジ自体が表示されなくなる |

---

## ■ 画面遷移

| 操作 | 遷移先 |
|---|---|
| 商品名をクリック | 商品詳細画面（/inventory-item.html?id=商品ID） |
| 商品画像をクリック | 商品詳細画面（/inventory-item.html?id=商品ID） |
| カートアイコンをクリック | Cart画面（/cart.html） |

※ 商品IDの例：Sauce Labs Backpack は id=4（実機確認済み）
※ 商品詳細画面そのものは本仕様の対象外（今後の拡張候補）。本仕様では「遷移すること」までを扱う。

---

## ■ 状態の保持

| 状態 | ページ再読み込み後 |
|---|---|
| カートの内容（ボタン表示・バッジ件数） | 保持される |
| ソートの選択 | 保持されない（Name (A to Z) に戻る） |

---

## ■ 未ログイン時

- 未ログイン状態で /inventory.html に直接アクセスした場合、
  Login画面（https://www.saucedemo.com/）へ戻され、以下のエラーメッセージが表示される
- 商品一覧は表示されない

| ケース | メッセージ文言 |
|---|---|
| 未ログインでのアクセス | Epic sadface: You can only access '/inventory.html' when you are logged in. |

---

## ■ 業務ルール

- 本画面はログイン済みのユーザーのみ利用できる
- ある商品の追加・削除は、他の商品のボタン表示に影響しない
- カートに追加した内容は、ページを再読み込みしても保持される
- ソートの選択はその場限りで、保持されない
