# Playwright 自動テストデモ（ECサイトE2Eテスト）

Playwright + TypeScript によるECサイト向けE2E自動テストポートフォリオです。

ログイン / カート / Checkout(購入) / ログアウト を対象に、保守性・拡張性・CI運用まで意識して実装しています。
単体の画面操作ではなく、業務フロー・状態変化を軸に設計することで、UI変更に強く長期運用しやすいテスト構成を目指しています。

**UI E2E + API Testing 対応 / GitHub Actions による CI自動実行対応**

---

## プロジェクトの強み

- Checkout APIで発生した仕様ドリフト（`id`と`checkoutId`の不一致）を発見・修正した実例など、実運用で起こりうる問題への対応経験
- テストごとに 127.0.0.1 に立てるモックのサーバーで、テスト同士の状態が混ざらない APIテストの実装
- 業務フロー単位で整理されたテスト構造による高い可読性と保守性
- UI / API / Mock を分離した責務設計による安定したテスト実行
- CI（GitHub Actions）による継続的な品質担保と自動化

---

## テスト規模

- UIテスト：234件（78件 × 3ブラウザ〈Chromium・Firefox・WebKit〉。78件はテストケース77件と、ログイン状態を再利用する準備の動作を確かめるテスト1件）
- APIテスト：18件
- Visual Regression：6件（UI回帰検知のためのスナップショット比較。機能検証とは異なる観点で運用）
- 合計：258件（CI で実行）

---

## 使用技術

- Playwright / TypeScript / Node.js
- GitHub Actions（CI自動実行）
- Page Object Model + Flow Layer Architecture など、責務分離を軸としたアーキテクチャ
- Fixture / storageState
- Data-driven testing
- テストごとに 127.0.0.1 に立てる小さなモックのサーバー（APIテスト用）
- Lint：Python版は Ruff（[python/README.md](python/README.md#lint-と整形)）。
  TS版は、typescript-eslint が TypeScript 7 に対応してから入れる
  （[判断の記録](python/decisions.md#論点7-lintformatツールが一切導入されていない)）

---

## テスト対象

**SauceDemo（テスト用デモサイト）**
<https://www.saucedemo.com/>

およびAPIテスト・状態制御検証用の、テストごとに 127.0.0.1 に立てるモックのサーバー

---

## Python版

本ポートフォリオを Playwright + Python（pytest）へ移植し、全画面の移植と、
APIテスト・見た目の比較テスト・CI への組み込みまで完了しています。
詳細・設計判断の記録は [python/README.md](python/README.md) を参照してください。

---

## 設計思想（概要）

状態変化を基準としたテスト設計と、UI / API責務分離を軸としたアーキテクチャ
（Page Object Model + Flow Layer など）を採用しています。

設計判断の背景・詳細は
[テスト設計方針（GitHub Wiki）](https://github.com/Infinity941020/playwright-demo/wiki/%E3%83%86%E3%82%B9%E3%83%88%E8%A8%AD%E8%A8%88%E6%96%B9%E9%87%9D%EF%BC%88%E8%A9%B3%E7%B4%B0%E8%A8%AD%E8%A8%88%EF%BC%89)
にまとめています。

API構成・モックの設計・フォルダ構成を含む全仕様一覧は
[GitHub Wiki トップ](https://github.com/Infinity941020/playwright-demo/wiki)
から辿れます。

---

## 動作環境

- Node.js 22 以上（CI環境：Node.js 22 / Ubuntu）
- npm（Node.js付属のもので可）
- OS：macOS / Linux / Windows（ローカル環境）

---

## セットアップ

初めての方へ:以下の手順でインストール後、「実行方法」のコマンドをそのまま
実行すれば動作確認できます。

TS版のファイルは typescript/ にあります。テストデータ（ログインユーザー・商品・購入者情報・URL・エラーの文言・APIテストのモックが返す値）は、Python版と共通の shared/data/ にあります。リポジトリ直下から次のように実行します。

```bash
cd typescript
npm install
npx playwright install
```

## 実行方法

typescript/ ディレクトリで実行します（セットアップの `cd typescript` の後）。

### 全テスト実行

```bash
npx playwright test
```

### UIモード

```bash
npx playwright test --ui
```

### UIテストのみ実行

```bash
npx playwright test tests/ui --reporter=list
```

### APIテストのみ実行

```bash
npx playwright test tests/api --reporter=list
```

### 特定ファイル実行（例：Checkout Complete画面の表示）

```bash
npx playwright test tests/ui/checkout/checkout-complete-display.spec.ts --reporter=list
```

---

## CI（GitHub Actions）

mainブランチへのpush / Pull Request時に、TS版の4ジョブ（UI / API / Visual Regression / 型の確認）と
Python版の4ジョブ（UI / API / Visual Regression / Lint）の計8ジョブを自動実行し、継続的な品質確認を行っています。

実行結果はSlackへ自動通知されます（通知も1つのジョブとして動くため、プルリクエストのチェックは9つです）。
通知の見出しは、どれかのジョブが失敗したら ❌、失敗はないが全部は成功していない（取り消しなど）ときは ⏹️、
全部が成功したら ✅ です。
`.md` のファイルだけの変更では、CI を動かしません（CI のジョブが読む `.md` のファイルはないため）。

失敗したテストは、両版とも CI で最大2回まで再実行します（手元では再実行しません）。
Python版を TS版の設定（最大2回）にそろえたもので、再実行で成功したテスト（flaky）の件数がたまったら、
ジョブ・ブラウザごとの件数を見て、回数を見直します。
flaky は、Slack の通知にテストのジョブごとの件数を、各ジョブの要約に名前の一覧を出します
（結果を読めなかったとき・動いたテストが1件もないときは、0 ではなく「flaky 不明」と出します）。

依存の更新は、Dependabot が毎週土曜 10:00（日本時間）に調べ、プルリクエストで知らせます
（対象：TS版の npm、Python版の pip、GitHub Actions。公開から7日たった版だけ〈脆弱性の修正を除く〉）。

- 小さな更新（マイナー・パッチ）は種類ごとに1つのプルリクエストにまとめ、メジャーは1つずつ別のプルリクエストにします
- 自動でマージするのは、npm と pip の小さな更新のまとめだけです。
  CI が成功したらマージし、そのあと main の CI を動かします。
  main への push・手動の起動による、最後の結果の出た CI（取り消された実行は飛ばす）が成功でないときは、マージしません。
  止まったまとめは、main を直した後に、そのプルリクエストの CI を再実行すると、もう一度マージを試します
- Actions のまとめ、メジャー、ruff、脆弱性の修正のプルリクエストは、人が見てマージします
  （Actions はメジャーの tag で指しているため、まとめに来るのは、細かい版で指したもの〈setup-uv など〉が主になります）
- 更新どうしの組み合わせは、マージの後の main の CI で確かめます。落ちたら人が戻します
- Playwright の関係は対象から外しているので、脆弱性の修正のプルリクエストも開きません。
  Dependabot alerts を見て、両版の Playwright と CI のイメージを一緒に上げ、「基準画像の撮り直し」の手順で人が上げます
- Slack の通知の宛先（SLACK_WEBHOOK_URL）は、Actions と Dependabot の両方の秘密の値に、同じ名前で登録します
  （Dependabot のプルリクエストの CI でも通知するため）
- 人のマージが必要な Dependabot のプルリクエストは、CI の Slack の通知の Branch に 🔴 が付きます。
  npm・pip のまとめの CI が成功しなかったとき（見出しが ❌ か ⏹️ のとき）は、
  Branch に「⚠️ <ブランチ名>（CI が成功していない。自動マージしない）」と出ます
- 毎週土曜 15:07（日本時間）に、開いたままの Dependabot のプルリクエストと、開いている Dependabot alerts の一覧を
  Slack に送ります（どちらも0件の週は送りません）。
  🔴 は人のマージ待ち、⚠️ は自動でマージされるはずのまとめが残っているもの
  （CI の失敗・途中、自動マージの条件に合わない など）、
  🛡️ は alerts、☠️ は悪いパッケージの alerts、
  ❗ は alerts を読めなかったときと、alerts の一覧が上限に届いたときの印です。
  修正のプルリクエストが開いている alert は、🔴 のプルリクエストと 🛡️ の alert の両方に並びます
- npm・pip のまとめの CI が落ちたときは、CI の通知の Branch の ⚠️ と、次の土曜 15:07 の一覧の ⚠️ で気づけます
- alerts も一覧に並べるのは、プルリクエストが来ない alerts（直った版がない・Playwright の関係・悪いパッケージ）にも、
  Slack で気づくためです
- alerts の中身は Slack にだけ送り、Actions の実行の要約とログには書きません。このリポジトリは公開で、
  要約とログは誰でも見られますが、alerts は持ち主などにだけ見える情報なので、
  直していない脆弱性や悪いパッケージを、外に知らせないためです
- alerts を読むトークン（DEPENDABOT_ALERTS_TOKEN。Actions の秘密の値）は、このリポジトリだけを対象にした
  fine-grained のトークンで、権限は Dependabot alerts の読み取り（と、必ず付く Metadata の読み取り）だけです。
  期限は1年で、切れたら作り直します（切れると、一覧の最後に「alerts を読めなかった」と出て、実行が失敗になります）
- 一覧が届かない週は、0件か、実行が失敗しています（失敗は GitHub のメールでも届きます）。
  止まっていないかは、Actions の Dependabot Pending Pull Requests の実行で確かめます

Python版の CI の詳細は [python/README.md の「CI」](python/README.md#ci) を参照してください。

CIの詳細設定（retry / worker制御 / キャッシュ戦略等）は
[CI設計（GitHub Wiki）](https://github.com/Infinity941020/playwright-demo/wiki/CI%E8%A8%AD%E8%A8%88%EF%BC%88GitHub-Actions%E3%80%80Playwright%E9%81%8B%E7%94%A8%EF%BC%89)
を参照してください。

---

## 基準画像の撮り直し

見た目の比較（Visual Regression）の基準画像は、両版で共通の1組を、リポジトリ直下の shared/visual/ に置いています。
実行する環境によって描画が少しずつ違うため、基準画像には CI（Linux）で撮ったものだけを使います。
画面の下の帯の著作権の文（年を含む）は、年が変わるたびに画像が変わるのを避けるため、塗りつぶして撮ります。

### 撮り直すとき

- 画面が変わって、見た目の比較のテストが落ちたとき：失敗したときの差分の画像を見て、意図した変更か、
  テストの対象のサイト（SauceDemo）の側の変更だけなら撮り直します。表示崩れのときは撮り直しません
- Playwright の版を上げたとき

画面（テスト）を消すときは、先に shared/visual/ のその画像を消してコミットしてから、撮影用の実行を動かします
（コミット済みの名前の画像が撮れないと、撮影用の実行が失敗するため）。

### 手順

1. GitHub の Actions の画面で、Visual Baselines（[.github/workflows/visual-baselines.yml](.github/workflows/visual-baselines.yml)）を手動で動かします。
   「Use workflow from」で、変更を入れるブランチを選びます。
   両版で撮り、2組が、画像の名前の組と、大きさと全画素まで同じかを比べます
2. 成功したら、Artifact の visual-baselines をダウンロードし、shared/visual/ に置きます。
   これは Python版のジョブで撮った画像で、両版の画像が全画素同じときだけ出ます。
   ジョブの要約の「コミット済みの画像との比較」で、どの画像が変わったかが分かります
   （変わった画像の差分の画像は、Artifact の visual-baselines-comparison に入ります）。
   失敗したときは、ジョブの要約と、Artifact の visual-baselines-comparison の差分の画像で確かめます
3. プルリクエストで出し、GitHub の画像の差分の表示で、変わった所を確かめます
4. プルリクエストの CI で、Visual Tests (TS)・Visual Tests (Python) が成功することを確かめます

### 年の初めの確かめ

年の文は塗りつぶしているので、年のためには撮り直さなくてかまいません。
ただし、許容値より小さい変化は普段のテストでは捕まらないため、
年の初めに一度、小さな違いが積み重なっていないかを確かめます。

1. 撮影用の実行を動かし、ジョブの要約の「コミット済みの画像との比較」を見ます
2. Cart と Checkout Complete の塗りつぶしの端だけが変わったときは、
   その画像に置き換えて、プルリクエストでコミットします。
   コミット済みとの比較を「同じ」に戻し、次の撮り直しで本当の変化だけが出るようにするためです。
   年が変わると、年の数字の幅で文の長さがわずかに変わって塗りつぶしの端がずれるため、
   この2枚は少し変わったと出ることがあります
   （この違いは普段のテストの許容値の中なので、年が変わってもテストは落ちません）
3. それ以外に変わった画像があれば、差分の画像を見て、意図した変化か表示崩れかを判断してから入れます

### 両版の画像が合わなかったとき

ジョブの要約と、Artifact の visual-baselines-comparison の差分の画像（違う画素を赤で塗ったもの）・両版の画像を見て、次のように進めます。

- 要約の「差が51を超える画素」の割合が 0.01% 以下なら、文字の縁のぼかしの違いとして、撮影用の実行をもう一度動かします。
  もう一度動かすのは2回までにします
- それでも合わないときや、0.01% を超えるときは、もう一度動かさずに原因を調べます

文字の縁のぼかしは、ブラウザを起動するたびに、ときどき少し変わることがあるためです。
この違いは、普段のテストの許容値の中に十分収まります。

- 51 は、Python版の比べ方で、違う画素とみなす差のしきい値です（TS版の比べ方の threshold 0.2 に合わせた値）
- 0.01% は、普段のテストの許容値（1%）よりずっと小さい値として決めたものです

### 手元で撮るとき

両版とも、手元でも撮れます。ただし描画が CI と違うため、手元で撮った画像は基準画像にしません。

- TS版：typescript/ で `npx playwright test --project=chromium-visual --update-snapshots=all`
- Python版：venv を有効にした状態で、python/ で `pytest tests/visual -m visual --update-snapshots`

手元で撮ると shared/visual/ のコミット済みの画像が置き換わるので、撮った後は `git restore shared/visual/` で戻します。

撮影用の実行が何を確かめるかは、
[visual_spec.md](specs/visual_spec.md) の「基準画像の作り方・作り直し方」を参照してください。

---

## 作成者

テスト自動化の学習を通じて、実務に近い設計・運用を意識しながら作成した
Playwright E2Eテストポートフォリオです。

画面操作を記録するだけの自動化ではなく、保守性・責務分離・CI運用・API補助
検証まで含めて、長く運用できるテスト構成を目指しました。
今後もAPIテスト対象範囲の拡張やテストデータ管理の改善を続けていく予定です。