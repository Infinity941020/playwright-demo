# Playwright自動テストデモ（ECサイトのE2Eテスト）

E2Eテスト（画面を通して、利用者の操作を最初から最後までたどる方式）を、Playwright（ブラウザを自動で操作するテストの道具）のTypeScript版とPython版の2つで実装し、確認の内容と結果をそろえたポートフォリオです。
言語が変わっても、設計と確認の考え方を変えずに作れることを示すため、両方の版をそろえています。

---

## プロジェクトの強み

- 2つの言語の版で、テストケース・確認の内容・結果をそろえた実装
- 1件ごとに、テストを動かすマシンの中に立てるモック（本物の代わりに、決まった返事を返す小さなサーバー）による、互いの状態が混ざらないAPIのテスト
- 機能ごとに分けたテストと部品の構成による、読みやすさと直しやすさ
- CI（GitHub Actions。変更のたびにテストを自動で動かす仕組み）による継続的な品質の確認と、依存の更新の自動化

---

## このリポジトリでしていること

| | TypeScript版 | Python版 |
|---|---|---|
| フォルダ | [typescript/](typescript/) | [python/](python/) |
| テストの対象 | [SauceDemo](https://www.saucedemo.com/)（テスト用のデモのECサイト）と、APIのテスト用のモックのサーバー | 同左 |
| テストの実行 | Playwright Test（Node.js 22） | pytest・pytest-playwright（Python 3.14） |
| 画面のテストのブラウザ | Chromium・Firefox・WebKit | Chromium |
| APIのモック | Node.jsの標準のhttpで作ったサーバー | Pythonの標準のhttp.serverで作ったサーバー |
| 見た目の比較（画面を撮り、正しいとした画像と比べるテスト） | PlaywrightのtoHaveScreenshot | Pillowで作った比べる部品 |
| Lint（書き方の決まりに合っているかの自動の確認）・型の確認 | TypeScriptの型の確認（tsc） | Ruff |
| CI | GitHub Actions（両版のジョブを1つの流れで動かす） | 同左 |

Python版をChromiumだけにした理由は[大事な判断の要約](design/decisions.md#1-両版を同じ確認同じ結果にそろえる)にあります。

- SauceDemoのログイン・商品の一覧・カート・購入・ログアウトの画面を対象にします。
  利用者はstandard_userで、ロックの確認にはlocked_out_userを使います。
- APIのテストは外部に接続せず、1件ごとに127.0.0.1に立てるモックへ通信します（[API仕様書](specs/api_spec.md)）。
  本物のAPIの品質ではなく、状態コード・入力の誤り・テストどうしの独立といった、テストの組み立て方を示すためのものです。
- 両版で共通のもの：仕様書とテストケース（[specs/](specs/)）、テストデータ（[shared/data/](shared/data/)）、見た目の比較の基準画像（比べる元にする、正しいとした画面の画像。[shared/visual/](shared/visual/)）。

---

## テスト規模

| 種類 | テストの数 | TS版の実行数 | Python版の実行数 |
|---|---|---|---|
| 画面のテスト | 78件（テストケース77件と、ログイン状態を使い回す部品の動作確認1件） | 234件（3つのブラウザ） | 78件 |
| APIのテスト | 18件 | 18件 | 18件 |
| 見た目の比較 | 6件 | 6件 | 6件 |
| 合計 | 102件 | 258件 | 102件 |

Python版の普段のpytestでは、見た目の比較を除く96件を実行します。見た目の比較は、`-m visual`を付けたときだけ実行します。

<details>
<summary>内訳と仕様書</summary>

- Login画面：8件と、部品の動作確認1件（[仕様書](specs/login_spec.md)／[テストケース](specs/login_testcases.md)）
- Products画面：14件（[仕様書](specs/products_spec.md)／[テストケース](specs/products_testcases.md)）
- Cart画面：11件（[仕様書](specs/cart_spec.md)／[テストケース](specs/cart_testcases.md)）
- Checkout-Step-One画面（購入者情報の入力）：13件（[仕様書](specs/checkout_step_one_spec.md)／[テストケース](specs/checkout_step_one_testcases.md)）
- Checkout-Step-Two画面（注文内容の確認）：14件（[仕様書](specs/checkout_step_two_spec.md)／[テストケース](specs/checkout_step_two_testcases.md)）
- Checkout-Complete画面（購入完了）：6件（[仕様書](specs/checkout_complete_spec.md)／[テストケース](specs/checkout_complete_testcases.md)）
- Logout（左上のメニュー）：10件（[仕様書](specs/logout_spec.md)／[テストケース](specs/logout_testcases.md)）
- 通しの購入（商品の追加から購入完了まで）：1件（[テストケース](specs/purchase_flow_testcases.md)）
- APIのテスト：LoginのAPI 2件、UserのAPI 2件、CartのAPI 6件、CheckoutのAPI 5件、LogoutのAPI 3件
  （[仕様書](specs/api_spec.md)／[テストケース](specs/api_testcases.md)）
- 見た目の比較：Login画面からCheckout-Complete画面までの6つの画面で、各1件（[仕様書](specs/visual_spec.md)／[テストケース](specs/visual_testcases.md)）

</details>

---

## 設計の考え方

画面の操作そのものではなく、操作で変わる状態（カートの中身・バッジ・移った先の画面など）を基準にテストを作ります。
部品の役割は、次のように分けています。

| 層 | 役割 | TS版 | Python版 |
|---|---|---|---|
| テスト | テストケースごとの手順と期待結果を書く | tests/ | tests/ |
| 確認の部品 | テストから呼ぶ画面の確認をまとめる | utils/uiAssertions/ | utils/ui_assertions/ |
| Flow | 機能ごとに、利用者の操作の単位で、Page Objectの呼び出しと結果の確認をまとめた部品 | flows/ | flows/ |
| Page Object | 画面ごとの要素の探し方と、1つずつの操作をまとめた部品 | pages/ | pages/ |
| Fixture | テストの前の準備（ログインした状態、APIのモックなど）を用意する部品 | fixtures/ | fixtures/ |

- 画面のテストは利用者の操作と表示の状態を、APIのテストはその裏の通信の決まり（返事の状態コードと中身）を確認し、役割を分けます。
- 画面を開く操作は移動だけにし、表示の確認は別の部品で行います。同じ確認は1か所にまとめます。
- ログインした状態は保存して使い回します。
- 各画面のテストは、画面での追加そのものを確認するテストを除き、前提（カートの中身など）をブラウザの保存領域への書き込みやURLで作ります。
  画面どうしのつながりは、購入までを通すテストで確認します。
- テストデータは[shared/data/](shared/data/)のJSONにまとめ、両版から読みます。

主な判断と理由は、[大事な判断の要約](design/decisions.md)にまとめています。

---

## CIと品質の確認

- mainへのプルリクエストとpushのたびに、GitHub Actionsで両版のテストを動かします。
  TS版は画面・API・見た目の比較・型の確認、Python版は画面・API・見た目の比較・Lintの、合わせて8つのジョブです。
  結果はSlackに通知し、このためのジョブを含めて、プルリクエストのチェックは9つです。
- 失敗したテストは、両版ともCIで最大2回まで再実行します。
  再実行で成功したテスト（flaky。結果が安定しないテスト）の件数を数え、Slackの通知と各ジョブの要約に書きます。
- 依存の更新は、Dependabot（ライブラリの新しい版を調べ、プルリクエストを作るGitHubの機能）で受け取ります。
  npmとpipの小さな更新だけは、条件を満たすときに自動でマージします。
- 詳しい動きは、[運用](#運用)の章に書いています。

---

## 始め方

どちらの版も、リポジトリの直下から始めます。

基準画像はCI（Linux）で撮ったものです。CIと違う環境では、描画の違いで見た目の比較が失敗することがあります。
Python版は、手元では見た目の比較を普段の実行から外しています。TS版で外すときは、下の「画面とAPIのテスト」のコマンドを使います。

### TypeScript版

動作環境：Node.js 22以上、npm（Node.jsに付属のもの）。OSはmacOS・Linux・Windowsのどれでも動きます。

セットアップ：

```bash
cd typescript
npm install
npx playwright install
```

実行方法（typescript/で実行します）：

```bash
# 全テスト（画面・API・見た目の比較）
npx playwright test

# 画面を見ながら実行する（UIモード）
npx playwright test --ui

# 画面のテストだけ
npx playwright test tests/ui --reporter=list

# APIのテストだけ
npx playwright test tests/api --reporter=list

# 画面とAPIのテスト（見た目の比較を除く）
npx playwright test tests/ui tests/api --reporter=list

# 1つのファイルだけ（例：Checkout-Complete画面の表示）
npx playwright test tests/ui/checkout/checkout-complete-display.spec.ts --reporter=list
```

### Python版

動作環境：Python 3.14以上（Lintの対象の版も3.14）。

テストを動かすための依存は[requirements.txt](python/requirements.txt)、開発の道具（ruff）は[requirements-dev.txt](python/requirements-dev.txt)にあり、どちらも版を固定しています。

セットアップ（OSごとの手順）：

<details>
<summary>Windows</summary>

```powershell
cd python
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
playwright install chromium
```

</details>

<details>
<summary>macOS・Linux</summary>

```bash
cd python
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
playwright install chromium
```

</details>

実行方法（venvを有効にした状態で、python/で実行します。コマンドはどのOSでも同じです）：

```bash
# 普段のテスト（見た目の比較を除く96件）
pytest

# 画面ごと（例：Cart画面）
pytest tests/ui/cart -v

# APIのテストだけ
pytest tests/api -v

# 見た目の比較だけ
pytest tests/visual -m visual

# 失敗したときのトレース（操作の記録）を残す
pytest --tracing retain-on-failure
```

---

## Lintと整形・型の確認

TypeScript版（typescript/で実行します）：

```bash
npm run typecheck
```

- 型の確認（`tsc --noEmit`）を行います。CIの型の確認のジョブも、同じコマンドを使います。
- Lintは、typescript-eslintがTypeScript 7に対応してから入れます。

Python版（venvを有効にした状態で、python/で実行します）：

```bash
ruff check . ../.github/scripts
ruff format . ../.github/scripts
```

- 決まりは、E・W（書き方）、F（誤り）、I（読み込みの並び）、B（誤りになりやすい書き方）、UP（古い書き方）、
  SIM（簡単にできる書き方）です。1行は画面での幅で120まで（全角は2）とします。設定は[python/ruff.toml](python/ruff.toml)です。
- `ruff check --fix`で、自動で直せる指摘を直します。CIは`ruff check`と`ruff format --check`で確認するだけで、コードは書き換えません。
- [基準画像の撮り直し](#基準画像の撮り直し)で使うスクリプト（[.github/scripts/](.github/scripts/)）も、この環境で動かすため、同じ決まりで確認します。

---

## ディレクトリ構成

```text
playwright-demo/
├── .github/
│   ├── workflows/            # CI、基準画像の撮影、Dependabotの自動マージと週の一覧
│   ├── scripts/              # CIで使うスクリプト（flakyの数え方、両版の基準画像の比較）
│   └── dependabot.yml        # 依存の更新の設定
├── design/
│   └── decisions.md          # 大事な判断の要約
├── shared/
│   ├── data/                 # 両版で共通のテストデータ（JSON）
│   └── visual/               # 両版で共通の、見た目の比較の基準画像
├── specs/                    # 画面ごと・APIの仕様書とテストケース（両版で共通）
├── typescript/               # TypeScript版
├── python/                   # Python版
├── README.md                 # このファイル
└── UPDATELOG.md              # 作業の記録
```

TypeScript版：

```text
typescript/
├── playwright.config.ts      # プロジェクト（ブラウザ・種類ごとの実行の単位）、タイムアウト、再実行の設定
├── package.json              # 依存と、テスト・型の確認のコマンド
├── tsconfig.json
├── data/                     # テストデータ
│   ├── users.ts・products.ts・checkoutData.ts・messages.ts  # shared/data/のJSONを読み込んで渡す
│   └── apiUsers.ts・apiCarts.ts・apiCheckout.ts           # APIのテストで送る値
├── fixtures/
│   ├── loginFixture.ts       # ログイン状態の作成・作り直しと、ログイン済みの画面（loggedPage）
│   └── apiFixture.ts         # モックのサーバーの起動・停止と、APIのテストの準備（テストごと）
├── mocks/                    # APIのテスト用のモックのサーバー
│   ├── server.ts             # 127.0.0.1の空いているポートで起動・停止
│   ├── handlerTypes.ts       # リクエスト・レスポンス・ハンドラーの型
│   ├── mockData.ts           # モックが返す値（shared/data/api_mock.jsonを読み込む）
│   └── handlers/             # APIごとの返事（login・user・cart・checkout・logout）
├── pages/                    # Page Object（LoginPage・InventoryPage・CartPage・CheckoutPage・MenuPage・HeaderComponent）
├── flows/                    # Flow（Login・Inventory・Cart・Checkout・Logout）
├── utils/
│   ├── urls.ts               # 画面のURL（shared/data/urls.jsonを読み込む）
│   ├── timeouts.ts           # テストのタイムアウトと、確認の待機時間
│   ├── regExp.ts             # 正規表現の部品
│   ├── apiHelper.ts          # APIの呼び出し
│   ├── uiAssertions/         # テストから呼ぶ画面の確認
│   ├── apiAssertions/        # APIごとの確認
│   └── visualAssertions/     # 見た目の比較
└── tests/
    ├── ui/                   # 画面のテスト（login・inventory〈Products画面〉・cart・checkout・logout・flow〈通しの購入〉）
    ├── api/                  # APIのテスト（APIごとに1ファイル）
    └── visual/               # 見た目の比較（画面ごとに1ファイル）
```

Python版：

```text
python/
├── conftest.py               # fixtureのモジュールの登録、確認の待機時間の設定、APIの確認の部品のassertの書き換えの登録
├── pytest.ini                # pytestの設定（見た目の比較は、普段は実行しない）
├── requirements.txt          # テストを動かすための依存（版を固定）
├── requirements-dev.txt      # 開発の道具（ruff）の依存（版を固定）
├── ruff.toml                 # Lintと整形の決まり
├── data/                     # テストデータ
│   ├── shared_data.py        # shared/data/のJSONの読み込み（1か所にまとめる）
│   ├── users.py・products.py・checkout_data.py・messages.py  # shared/data/のJSONを読み込んで渡す
│   └── api/                  # APIのテストで送る値
├── fixtures/
│   ├── login_fixture.py      # ログイン状態の作成・使い回しと、ログイン済みの画面（logged_page）
│   └── api_fixture.py        # モックのサーバーの起動・停止と、APIのテストの準備（テストごと）
├── mocks/                    # APIのテスト用のモックのサーバー（server.py・handler_types.py・mock_data.py・handlers/）
├── pages/                    # Page Object（login_page.py・inventory_page.py・cart_page.py・checkout_page.py・menu_page.py・header_component.py）
├── flows/                    # Flow（login・inventory・cart・checkout・logout）
├── utils/
│   ├── urls.py               # 画面のURL（shared/data/urls.jsonを読み込む）
│   ├── timeouts.py           # 確認の待機時間
│   ├── api_helper.py         # APIの呼び出し
│   ├── ui_assertions/        # テストから呼ぶ画面の確認
│   ├── api_assertions/       # APIごとの確認
│   └── visual_assertions/    # 見た目の比較（撮影・比較・失敗したときの保存）
├── tests/
│   ├── ui/                   # 画面のテスト（TS版と同じ分け方）
│   ├── api/                  # APIのテスト（APIごとに1ファイル）
│   └── visual/               # 見た目の比較（画面ごとに1ファイル）
└── UPDATELOG.md              # Python版の過去の作業の記録（2026-11-16まで）
```

---

## 運用

### CIの詳しい動き

- 設定は[.github/workflows/playwright.yml](.github/workflows/playwright.yml)です。
  画面・API・見た目の比較のジョブは、Playwrightの公式のコンテナのイメージで動かし、OSはubuntu-24.04に固定しています。
- `.md`のファイルだけの変更では、CIを動かしません（CIのジョブが読む`.md`はないため）。
- Slackの通知の見出しは、どれかのジョブが失敗したら❌、失敗はないが全部は成功していない（取り消しなど）ときは⏹️、全部が成功したら✅です。
- 再実行は、TS版はplaywright.config.tsのretries、Python版は`--reruns 2`で行います。手元では再実行しません。
  flakyがたまったら、ジョブ・ブラウザごとの件数を見て、回数を見直します。
  結果を読めなかったとき・動いたテストが1件もないときは、0件ではなく「flaky 不明」と書きます。
- TS版は、CIでは同時に動かすテストを2つまでにします。CIの計算機の力には限りがあり、並べすぎると不安定になるためです。
- 失敗したときは、画面のテストのトレースとスクリーンショット、見た目の比較の基準画像・今の画像・差分の画像を、Artifact（7日間）に残します。

### 依存の更新（Dependabot）

依存の更新は、Dependabotが毎週土曜10:00（日本時間）に調べ、プルリクエストで知らせます
（対象：TS版のnpm、Python版のpip、GitHub Actions。公開から7日たった版だけ。脆弱性の修正は除く）。

- 小さな更新（マイナー・パッチ）は種類ごとに1つのプルリクエストにまとめ、メジャーは1つずつ別のプルリクエストにします。
- 自動でマージするのは、npmとpipの小さな更新のまとめだけです。
  そのプルリクエストのCIが成功したらマージし、その後にmainのCIを動かします。
  mainへのpush・手動の起動による最後のCI（取り消された実行は飛ばす）が成功でないときは、マージしません。
  自動マージされなかったまとめは、mainを直した後に、そのプルリクエストのCIを再実行すると、もう一度試みます。
- Actionsのまとめ、メジャー、ruff、脆弱性の修正のプルリクエストは、人が見てマージします。
  Actionsはメジャーのtagで指しているため、まとめに来るのは、細かい版で指したもの（setup-uvなど）が主です。
- 更新どうしの組み合わせは、マージの後のmainのCIで確認します。失敗したら、人が戻します。
- Playwrightの関係は対象から外しているため、脆弱性の修正のプルリクエストも開きません。
  Dependabot alertsを見て、両版のPlaywrightとCIのイメージを一緒に上げ、[基準画像の撮り直し](#基準画像の撮り直し)の手順で撮り直します。
- Slackの通知の宛先（SLACK_WEBHOOK_URL）は、ActionsとDependabotの両方の秘密の値に、同じ名前で登録します
  （DependabotのプルリクエストのCIでも通知するため）。
- 人のマージが必要なDependabotのプルリクエストは、CIのSlackの通知のBranchに🔴が付きます。
  npm・pipのまとめのCIが成功しなかったとき（見出しが❌か⏹️のとき）は、Branchに「⚠️ <ブランチ名>（CI が成功していない。自動マージしない）」と書きます。
- 毎週土曜15:07（日本時間）に、開いたままのDependabotのプルリクエストと、開いているDependabot alertsの一覧をSlackに送ります（どちらも0件の週は送りません）。
  🔴は人のマージが必要なもの、⚠️は自動でマージされるはずのまとめが残っているもの（CIの失敗・途中、条件に合わないなど）、
  🛡️はalerts、☠️は悪いパッケージのalerts、❗はalertsを読めなかったときと、alertsの一覧が上限に届いたときの印です。
  修正のプルリクエストが開いているalertは、🔴のプルリクエストと🛡️のalertの両方に並びます。
- npm・pipのまとめのCIが失敗したときは、CIの通知のBranchの⚠️と、次の土曜15:07の一覧の⚠️でわかります。
- alertsも一覧に並べるのは、プルリクエストが来ないalerts（直った版がない・Playwrightの関係・悪いパッケージ）も、Slackでわかるようにするためです。
- alertsの中身はSlackにだけ送り、Actionsの実行の要約とログには書きません。
  このリポジトリは公開で、要約とログは誰でも読めますが、alertsは持ち主などに限られた情報のため、直していない脆弱性や悪いパッケージを、外に知らせないようにします。
- alertsを読むトークン（DEPENDABOT_ALERTS_TOKEN。Actionsの秘密の値）は、このリポジトリだけを対象にしたfine-grainedのトークンで、
  権限はDependabot alertsの読み取り（と、必ず付くMetadataの読み取り）だけです。
  期限は1年で、切れたら作り直します（切れると、一覧の最後に「alerts を読めなかった」と書き、実行が失敗になります）。
- 一覧が届かない週は、0件か、実行が失敗しています（その知らせはGitHubのメールでも届きます）。
  動いているかは、ActionsのDependabot Pending Pull Requestsの実行で確認します。

### 基準画像の撮り直し

見た目の比較の基準画像は、両版で共通の1組を、リポジトリの直下の[shared/visual/](shared/visual/)に置いています。
実行する環境によって描画が少しずつ違うため、基準画像にはCI（Linux）で撮ったものだけを使います。
画面の下の帯の著作権の文（年を含む）は、年が変わるたびに画像が変わらないように、塗りつぶして撮ります。

#### 撮り直すとき

- 画面が変わって、見た目の比較のテストが失敗したとき：差分の画像を見て、意図した変更か、
  テストの対象のサイト（SauceDemo）の側の変更だけなら撮り直します。表示崩れのときは撮り直しません。
- Playwrightの版を上げたとき

画面（テスト）を消すときは、先にshared/visual/のその画像を消してコミットしてから、撮影用の実行を動かします
（コミット済みの名前の画像が撮れないと、撮影用の実行が失敗するため）。

#### 手順

1. GitHubのActionsの画面で、Visual Baselines（[.github/workflows/visual-baselines.yml](.github/workflows/visual-baselines.yml)）を手動で動かします。
   「Use workflow from」で、変更を入れるブランチを選びます。
   両版で撮り、2組が、画像の名前の組と、大きさと全画素まで同じかを比べます。
2. 成功したら、Artifactのvisual-baselinesをダウンロードし、shared/visual/に置きます。
   これはPython版のジョブで撮った1組で、両版の画像が全画素同じときだけ作られます。
   ジョブの要約の「コミット済みの画像との比較」で、どれが変わったかがわかります
   （変わったものの差分の画像は、Artifactのvisual-baselines-comparisonに入ります）。
   失敗したときは、ジョブの要約と、Artifactのvisual-baselines-comparisonの差分の画像で原因を調べます。
3. プルリクエストを作り、GitHubの画像の差分の表示で、変わった所を確認します。
4. プルリクエストのCIで、Visual Tests (TS)・Visual Tests (Python)が成功することを確認します。

#### 年の初めの確認

年の文は塗りつぶしており、年が変わっても撮り直す必要はありません。
ただし、許容値より小さい変化は普段のテストでは捕まらないため、年の初めに一度、小さな違いが積み重なっていないかを確認します。

1. 撮影用の実行を動かし、ジョブの要約の「コミット済みの画像との比較」を見ます。
2. Cart画面とCheckout-Complete画面の塗りつぶしの端だけが変わったときは、その画像に置き換えて、プルリクエストでコミットします。
   コミット済みとの比較を「同じ」に戻し、次の撮り直しで本当の変化だけがわかるようにするためです。
   年の数字の幅で文の長さがわずかに変わると、塗りつぶしの端がずれ、この2枚は少し変わったと判定されることがあります
   （この違いは普段のテストの許容値の中にあり、年が変わっても失敗しません）。
3. それ以外に変わった画像があれば、その差分を見て、意図した変化か表示崩れかを判断してから入れます。

#### 両版の画像が合わなかったとき

ジョブの要約と、Artifactのvisual-baselines-comparisonの差分の画像（違う画素を赤で塗ったもの）・両版の画像を見て、次のように進めます。

- 要約の「差が51を超える画素」の割合が0.01%以下なら、文字の縁のぼかしの違いとして、撮影用の実行をもう一度動かします。
  もう一度動かすのは2回までにします。
- それでも合わないときや、0.01%を超えるときは、もう一度動かさずに原因を調べます。

文字の縁のぼかしは、ブラウザを起動するたびに、ときどき少し変わることがあるためです。
この違いは、普段のテストの許容値の中に十分収まります。

- 51は、Python版の比べ方で、違う画素とみなす差のしきい値です（TS版の比べ方のthreshold 0.2に合わせた値）。
- 0.01%は、普段のテストの許容値（1%）よりずっと小さい値として決めたものです。

#### 手元で撮るとき

両版とも、手元でも撮れます。ただし描画がCIと違うため、手元で撮った画像は基準画像にしません。

- TS版：typescript/で`npx playwright test --project=chromium-visual --update-snapshots=all`
- Python版：venvを有効にした状態で、python/で`pytest tests/visual -m visual --update-snapshots`

手元で撮るとshared/visual/のコミット済みの画像が置き換わるため、撮った後は`git restore shared/visual/`で戻します。

撮影用の実行の確認の中身は、[visual_spec.md](specs/visual_spec.md)の「基準画像の作り方・作り直し方」にあります。

---

## 開発の進め方

- 設計・決まりづくり・レビューの結果についての判断は作成者が、実装と調査はAI（Claude）が担当しています。
- 変更ごとに、別のAIによる独立したレビューを受け、必須の指摘がなくなるまで直してからマージします。
- マージの前に、作成者がCIの結果と差分を確認します。
- 主な判断と理由は、[大事な判断の要約](design/decisions.md)にまとめています。

---

## 関連する文書

specs/には確認の内容を、design/には作り方を書いています。

| 文書 | 内容 |
|---|---|
| [specs/](specs/) | 画面ごと・APIの仕様書とテストケース（両版で共通） |
| [design/decisions.md](design/decisions.md) | 大事な判断の要約 |
| [UPDATELOG.md](UPDATELOG.md) | 作業の記録（Python版の2026-11-16までの記録は[python/UPDATELOG.md](python/UPDATELOG.md)） |
| [GitHubのWiki](https://github.com/Infinity941020/playwright-demo/wiki) | 設計の詳しい説明 |

---

## このポートフォリオについて

テスト自動化の学習を通じて、実務に近い設計と運用を目指して組み立てたポートフォリオです。
設計と決まりは作成者が判断し、AI（Claude）が実装と調査をした変更を、差分とCIの結果で確認してからマージしました。
