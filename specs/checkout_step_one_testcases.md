# Checkout-Step-One画面 テストケース

共通の前提：standard_user でログイン済み。カートに「Sauce Labs Backpack」が1件入った状態で、
Checkout-Step-One画面（/checkout-step-one.html）を開いている
（TC-CO1-013 のみ未ログイン状態が前提）

前提状態の作り方：
- カートの中身は、Cart画面と同じく、ブラウザの保存領域（localStorage の cart-contents）への直接書き込みで作る（[大事な判断の要約の5](../design/decisions.md#5-前提は保存領域やurlで作り通しのテストを1件置く)）
  - 書き込みが効かずに空のカートのままテストが進まないように、Checkout-Step-One画面を開いた後に、カートアイコンのバッジの件数が入れた件数と同じことを確かめる
    （本画面には商品の行がなく、カートが空でも先へ進めるため）
- Checkout-Step-One画面は、URLで直接開く（Cart画面の Checkout ボタンからの遷移は TC-CART-007 で確認済みのため）

入力に使う値（特に記載がない場合）：
- 名：Taro ／ 姓：Yamada ／ 郵便番号：1000001

対応する仕様書：checkout_step_one_spec.md
対応するテスト：TS版は `typescript/tests/ui/checkout/checkout-step-one-*.spec.ts`、Python版は `python/tests/ui/checkout/test_checkout_step_one_*.py`
（両版とも同じ13件。下の「両版のテストとの対応」を参照）
実行するブラウザ：TS版は Chromium・Firefox・WebKit、Python版は Chromium

テストIDの付け方：Checkout は3画面あるため、Checkout-Step-One画面 を「TC-CO1」、Checkout-Step-Two画面 を「TC-CO2」、Checkout-Complete画面を「TC-CO3」とする

---

## ■ テスト観点

| 観点ID | 分類 | 観点 | 仕様書の該当箇所 |
|---|---|---|---|
| V-01 | 表示 | 画面タイトル、3つの入力欄（プレースホルダー）、Cancel・Continue ボタンが表示されること | 項目一覧 |
| V-02 | 表示 | カートアイコンのバッジに、カートの件数が表示されること | 項目一覧 |
| E-01 | 入力チェック | 名が未入力のとき、名のエラーが表示され、画面遷移しないこと | 入力チェック |
| E-02 | 入力チェック | 姓が未入力のとき、姓のエラーが表示され、画面遷移しないこと | 入力チェック |
| E-03 | 入力チェック | 郵便番号が未入力のとき、郵便番号のエラーが表示され、画面遷移しないこと | 入力チェック |
| E-04 | 入力チェック | 複数の項目が未入力のとき、優先順（名→姓→郵便番号）で最初の項目のエラーだけが表示されること | 入力チェック |
| E-05 | 入力チェック | エラー表示後に入力を修正して再度 Continue を押すと、残っている未入力項目のエラーに切り替わり、未入力がなくなれば次の画面へ進めること | 入力チェック |
| E-06 | エラー表示 | エラー表示の×ボタンを押すと、エラー表示が消えること | 入力チェック（エラー表示を閉じる） |
| K-01 | 入力値の保持 | エラー表示後、およびエラー表示を閉じた後も、入力値が保持されること | 入力チェック、入力値の保持 |
| K-02 | 入力値の保持 | 再読み込みすると、入力値が空に戻ること | 入力値の保持 |
| T-01 | 画面遷移 | 3項目を入力して Continue を押すと、Checkout-Step-Two画面へ遷移すること | 画面遷移 |
| T-02 | 画面遷移 | Cancel を押すと、Cart画面へ遷移すること | 画面遷移 |
| T-03 | 画面遷移 | カートアイコンを押すと、Cart画面へ遷移すること | 画面遷移 |
| L-01 | カートとの関係 | Cancel で Cart画面へ戻っても、カートの内容とバッジが変わらないこと | カートとの関係 |
| A-01 | 認証 | 未ログインで直接アクセスすると、Login画面へ戻され、エラーメッセージが表示されること | 未ログイン時 |

---

## TC-CO1-001
■ テスト内容：画面が仕様どおりに表示されること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. Checkout-Step-One画面の表示内容を確認する
■ 期待結果：
  - 画面タイトル「Checkout: Your Information」が表示される
  - プレースホルダーが「First Name」「Last Name」「Zip/Postal Code」の3つの入力欄が表示される
  - 「Cancel」ボタンと「Continue」ボタンが表示される
  - カートアイコンのバッジに「1」が表示される
  - エラー表示は表示されていない
■ 優先度：中

---

## TC-CO1-002
■ テスト内容：3項目すべて未入力のとき、名のエラーだけが表示されること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 3項目とも空欄のまま「Continue」ボタンを押す
■ 期待結果：
  - 「Error: First Name is required」が表示される（名が優先される）
  - 画面遷移しない（URLが /checkout-step-one.html のまま）
■ 優先度：高

---

## TC-CO1-003
■ テスト内容：名だけが未入力のとき、名のエラーが表示されること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 姓と郵便番号だけを入力し、名は空欄のまま「Continue」ボタンを押す
■ 期待結果：
  - 「Error: First Name is required」が表示される
  - 画面遷移しない（URLが /checkout-step-one.html のまま）
■ 優先度：高

---

## TC-CO1-004
■ テスト内容：姓だけが未入力のとき、姓のエラーが表示されること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 名と郵便番号だけを入力し、姓は空欄のまま「Continue」ボタンを押す
■ 期待結果：
  - 「Error: Last Name is required」が表示される
  - 画面遷移しない（URLが /checkout-step-one.html のまま）
■ 優先度：高

---

## TC-CO1-005
■ テスト内容：郵便番号だけが未入力のとき、郵便番号のエラーが表示されること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 名と姓だけを入力し、郵便番号は空欄のまま「Continue」ボタンを押す
■ 期待結果：
  - 「Error: Postal Code is required」が表示される
  - 画面遷移しない（URLが /checkout-step-one.html のまま）
■ 優先度：高

---

## TC-CO1-006
■ テスト内容：エラー表示後に入力を修正して再度 Continue を押すと、次の未入力項目のエラーに切り替わり、すべて入力すれば次の画面へ進めること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 3項目とも空欄のまま「Continue」ボタンを押す
     （補足：この時点で「Error: First Name is required」が表示される。本テストでは検証しない）
  2. 名だけを入力して、再度「Continue」ボタンを押す
  3. 姓と郵便番号も入力して、再度「Continue」ボタンを押す
■ 期待結果：
  - 手順2の時点で、「Error: Last Name is required」が表示され、画面遷移しない（URLが /checkout-step-one.html のまま）
  - 手順3の時点で、Checkout-Step-Two画面（/checkout-step-two.html）へ遷移する
■ 優先度：中

---

## TC-CO1-007
■ テスト内容：エラー表示後、入力値が保持され、エラー表示を閉じても保持されること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 名と姓だけを入力し、郵便番号は空欄のまま「Continue」ボタンを押す
  2. エラー表示が出た状態で、入力欄の値を確認する
  3. エラー表示の×ボタンを押す
  4. 入力欄の値とエラー表示を確認する
■ 期待結果：
  - 手順2の時点で、「Error: Postal Code is required」が表示され、名「Taro」・姓「Yamada」が入力欄に残っている
  - 手順4の時点で、エラー表示が表示されていない
  - 手順4の時点で、名「Taro」・姓「Yamada」が入力欄に残っている
■ 優先度：中

---

## TC-CO1-008
■ テスト内容：3項目を入力して Continue を押すと、Checkout-Step-Two画面へ遷移すること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 名・姓・郵便番号を入力し、「Continue」ボタンを押す
■ 期待結果：Checkout-Step-Two画面（/checkout-step-two.html）へ遷移する
■ 優先度：高

---

## TC-CO1-009
■ テスト内容：Cancel を押すと、Cart画面へ遷移すること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 「Cancel」ボタンを押す
■ 期待結果：Cart画面（/cart.html）へ遷移する
■ 優先度：高

---

## TC-CO1-010
■ テスト内容：カートアイコンを押すと、Cart画面へ遷移すること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 右上のカートアイコンを押す
■ 期待結果：Cart画面（/cart.html）へ遷移する
■ 優先度：低

---

## TC-CO1-011
■ テスト内容：再読み込みすると、入力値が空に戻ること
■ 前提条件：共通の前提のとおり
■ 操作手順：
  1. 名・姓・郵便番号を入力する
     （補足：入力が効いたこと（3つの入力欄に値が入っていること）を確かめてから再読み込みする。
     入力が効かなくても、再読み込みの後は空になるため）
  2. ページを再読み込みする
■ 期待結果：3つの入力欄がすべて空である
■ 優先度：低

---

## TC-CO1-012
■ テスト内容：Cancel で Cart画面へ戻っても、カートの内容とバッジが変わらないこと
■ 前提条件：standard_user でログイン済み。カートに「Sauce Labs Backpack」→「Sauce Labs Bike Light」の順で2件入った状態で、Checkout-Step-One画面を開いている
■ 操作手順：
  1. 名・姓・郵便番号を入力する
  2. 「Cancel」ボタンを押す
■ 期待結果：
  - Cart画面の商品の行が2件で、商品名が「Sauce Labs Backpack」と「Sauce Labs Bike Light」である
  - カートアイコンのバッジに「2」が表示される
■ 優先度：中

---

## TC-CO1-013
■ テスト内容：未ログインで直接アクセスすると、Login画面へ戻されること
■ 前提条件：未ログイン状態である（ログイン状態を引き継がないブラウザで実行する）
■ 操作手順：
  1. https://www.saucedemo.com/checkout-step-one.html を直接開く
■ 期待結果：
  - URLが https://www.saucedemo.com/ になる
  - ログインボタンが表示される
  - 「Epic sadface: You can only access '/checkout-step-one.html' when you are logged in.」が表示される
■ 優先度：高

---

## ■ サマリー表

| テストID | 分類 | 対応する観点 | 優先度 | 実装方針 |
|---|---|---|---|---|
| TC-CO1-001 | 表示 | V-01, V-02 | 中 | 個別実装 |
| TC-CO1-002 | 入力チェック（すべて未入力） | E-01, E-04 | 高 | 個別実装 |
| TC-CO1-003 | 入力チェック（名が未入力） | E-01 | 高 | TC-CO1-004・005 とデータを切り替えて共通化 |
| TC-CO1-004 | 入力チェック（姓が未入力） | E-02 | 高 | TC-CO1-003・005 とデータを切り替えて共通化 |
| TC-CO1-005 | 入力チェック（郵便番号が未入力） | E-03 | 高 | TC-CO1-003・004 とデータを切り替えて共通化 |
| TC-CO1-006 | 入力チェック（エラーの切り替わり） | E-05 | 中 | 個別実装 |
| TC-CO1-007 | エラー表示・入力値の保持 | E-06, K-01 | 中 | 個別実装 |
| TC-CO1-008 | 画面遷移（Continue） | T-01 | 高 | 個別実装 |
| TC-CO1-009 | 画面遷移（Cancel） | T-02 | 高 | TC-CO1-010 とデータを切り替えて共通化 |
| TC-CO1-010 | 画面遷移（カートアイコン） | T-03 | 低 | TC-CO1-009 とデータを切り替えて共通化 |
| TC-CO1-011 | 入力値の保持（再読み込み） | K-02 | 低 | 個別実装 |
| TC-CO1-012 | カートとの関係 | L-01 | 中 | 個別実装 |
| TC-CO1-013 | 認証 | A-01 | 高 | 個別実装 |

## ■ 対象外としたもの

| 項目 | 理由 |
|---|---|
| 未入力の組み合わせ8通りのうち、TC-CO1-002〜005 以外の3通り（名＋姓、名＋郵便番号、姓＋郵便番号が未入力） | 優先順は「すべて未入力」と「1項目だけ未入力」の確認で十分に裏付けられ、残りの組み合わせで結果が変わる可能性は低いため（Login画面の「無効×無効」除外と同じ考え方）。実機では8通りすべて確認済み |
| Checkout-Step-Two画面 からブラウザの「戻る」、Cancel 後の再入場で入力値が消えること | 「本画面を離れると保持されない」ことは再読み込み（TC-CO1-011）で確認する。ブラウザの「戻る」の挙動はブラウザのキャッシュの仕組みに左右されやすく、テストが不安定になるおそれがあるため |
| 空白のみの入力、Enter キーで Cancel が動くこと、エラー時に入力済みの欄も赤くなること、カートが空でも進めること | 意図された仕様か不具合かを判断できないため（仕様書の「判断できない挙動」参照） |
| 入力値の文字種・文字数の確認 | チェック自体が存在しない（仕様書「必須項目」参照） |
| 特殊ユーザー（problem_user等） | 今後の拡張候補 |
| ハンバーガーメニュー | Logout機能で扱う |
| Checkout-Step-Two画面・Cart画面の中身 | それぞれの画面の仕様で扱う |
| 見た目の比較（Visual Regression） | 見た目の比較のテストで扱う（visual_testcases.md） |
| 名だけ入力した途中の状態で Cancel を押すケース | 入力の有無で Cancel の動作は変わらないため、未入力（TC-CO1-009）と全項目入力（TC-CO1-012）の2通りで確認する |

## ■ 両版のテストとの対応

両版とも、テストケースの13件を実装している。

| テストID | TS版（typescript/tests/ui/checkout/） | Python版（python/tests/ui/checkout/） |
|---|---|---|
| TC-CO1-001 | checkout-step-one-display.spec.ts「TC-CO1-001：…」 | test_checkout_step_one_display.py `test_page_displayed_as_spec` |
| TC-CO1-002 | checkout-step-one-validation.spec.ts「TC-CO1-002：…」 | test_checkout_step_one_validation.py `test_all_fields_blank` |
| TC-CO1-003 | checkout-step-one-validation.spec.ts「TC-CO1-003：…」（TC-CO1-004・005 とデータを切り替える形） | test_checkout_step_one_validation.py `test_single_field_blank[TC-CO1-003]` |
| TC-CO1-004 | checkout-step-one-validation.spec.ts「TC-CO1-004：…」（TC-CO1-003・005 とデータを切り替える形） | test_checkout_step_one_validation.py `test_single_field_blank[TC-CO1-004]` |
| TC-CO1-005 | checkout-step-one-validation.spec.ts「TC-CO1-005：…」（TC-CO1-003・004 とデータを切り替える形） | test_checkout_step_one_validation.py `test_single_field_blank[TC-CO1-005]` |
| TC-CO1-006 | checkout-step-one-validation.spec.ts「TC-CO1-006：…」 | test_checkout_step_one_validation.py `test_error_switches_until_all_fields_filled` |
| TC-CO1-007 | checkout-step-one-persistence.spec.ts「TC-CO1-007：…」 | test_checkout_step_one_persistence.py `test_values_kept_after_error_and_close` |
| TC-CO1-008 | checkout-step-one-navigation.spec.ts「TC-CO1-008：…」 | test_checkout_step_one_navigation.py `test_continue_to_step_two` |
| TC-CO1-009 | checkout-step-one-navigation.spec.ts「TC-CO1-009：…」（TC-CO1-010 とデータを切り替える形） | test_checkout_step_one_navigation.py `test_navigation_to_cart[TC-CO1-009]` |
| TC-CO1-010 | checkout-step-one-navigation.spec.ts「TC-CO1-010：…」（TC-CO1-009 とデータを切り替える形） | test_checkout_step_one_navigation.py `test_navigation_to_cart[TC-CO1-010]` |
| TC-CO1-011 | checkout-step-one-persistence.spec.ts「TC-CO1-011：…」 | test_checkout_step_one_persistence.py `test_values_cleared_after_reload` |
| TC-CO1-012 | checkout-step-one-cart.spec.ts「TC-CO1-012：…」 | test_checkout_step_one_cart.py `test_cart_unchanged_after_cancel` |
| TC-CO1-013 | checkout-step-one-auth.spec.ts「TC-CO1-013：…」 | test_checkout_step_one_auth.py `test_redirect_to_login_when_not_logged_in` |
