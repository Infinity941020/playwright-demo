# 大事な判断の要約

このリポジトリの作りを決めた、大事な判断をまとめる。
各項目には、何を決めたかと、その理由を短く書く。

1. [両版を同じ確認・同じ結果にそろえる](#1-両版を同じ確認同じ結果にそろえる)
2. [APIのテストは、テストごとにモックのサーバーを立てる](#2-apiのテストはテストごとにモックのサーバーを立てる)
3. [ログインした状態を保存して使い回す](#3-ログインした状態を保存して使い回す)
4. [画面を開く操作と表示の確認を分け、同じ確認は1か所にまとめる](#4-画面を開く操作と表示の確認を分け同じ確認は1か所にまとめる)
5. [前提は保存領域やURLで作り、通しのテストを1件置く](#5-前提は保存領域やurlで作り通しのテストを1件置く)
6. [メニューの開閉はaria-hidden属性で判定する](#6-メニューの開閉はaria-hidden属性で判定する)
7. [返事の形を調べる道具は入れず、値を型まで含めて比較する](#7-返事の形を調べる道具は入れず値を型まで含めて比較する)
8. [見た目の比較の基準画像は、CIで撮った1組を両版で使う](#8-見た目の比較の基準画像はciで撮った1組を両版で使う)
9. [テストデータなどをshared/data/のJSONにまとめ、両版から読む](#9-テストデータなどをshareddataのjsonにまとめ両版から読む)
10. [CIはPlaywrightの公式のイメージで動かし、OSの版を固定する](#10-ciはplaywrightの公式のイメージで動かしosの版を固定する)
11. [依存の更新の自動化](#11-依存の更新の自動化)
12. [再実行とflaky](#12-再実行とflaky)
13. [部品を層に分け、画面の要素の探し方はPage Objectだけに置く](#13-部品を層に分け画面の要素の探し方はpage-objectだけに置く)

---

## 1. 両版を同じ確認・同じ結果にそろえる

- 何を決めたか：TypeScript版とPython版は、同じテストケースを同じ手順で確認し、同じ結果になるようにそろえる。
  両版の違いは、言語やライブラリの作りの違いで避けられない所と、理由を決めて選んだ所だけにし、その理由は仕様書とこの文書に書く。
  選んだ所は、次の2つ。
  - Python版の画面のテストは、Chromiumだけで動かす（見た目の比較は、TS版もChromiumだけ）。
    ブラウザごとの違いはTS版の3つのブラウザで確認しているため、Python版は同じ確認を別の言語で再現することに絞り、CIの時間も抑える。
  - Python版の見た目の比較は、普段のpytestでは動かさず、-m visualを付けたときだけ動かす。
    基準画像はCI（Linux）で撮っており、Python版の比べ方では、手元で描画の違いによって失敗することがあるため。
    TS版の比べ方は、Python版と色の差の測り方が異なり、手元のWindowsで確認した範囲では違いが許容値の中に収まるため、普段の実行に含める。
- 理由：言語が変わっても、同じ設計・同じ確認の考え方で作れることを示すため。
  一方の版で直した点は、もう一方にも反映する。
- 関係するフォルダ：[typescript/](../typescript/)、[python/](../python/)、[specs/](../specs/)

## 2. APIのテストは、テストごとにモックのサーバーを立てる

- 何を決めたか：APIのテストは外部に接続せず、1件ごとに127.0.0.1の空いているポートで小さなモックのサーバーを立て、そこへ通信する。
  両版のモックは同じ作りにし、返す値は[shared/data/api_mock.json](../shared/data/api_mock.json)から読む。
- 理由：外部のAPIは、相手の仕様の変更で動かなくなったことがあるため、返事を自分で決められる形にする。
  Playwrightの通信の横取り（route）は、APIRequestContextの通信には効かない。そのため、両版とも、実際に通信を受ける小さなサーバーを立てる形にそろえる。
  1件ごとに新しいサーバーを使うため、テスト同士で状態が混ざらない。
- 関係するフォルダ：[typescript/mocks/](../typescript/mocks/)、[python/mocks/](../python/mocks/)、
  [specs/api_spec.md](../specs/api_spec.md)

## 3. ログインした状態を保存して使い回す

- 何を決めたか：画面のテストは、ログインした状態をファイルに保存して使い回す。
  TS版は同時に動く担当（worker）ごとに用意し、8分を過ぎたら作り直す。Python版は実行全体で1回だけ作る。
- 理由：テストのたびにログインすると、実行が遅くなるため。
  SauceDemoのログイン状態は約10分で無効になる。
  TS版は3つのブラウザで動かし、手元では1つの担当（worker）の実行が10分近くになり、ログイン状態が切れるおそれがあるため、期限の前に作り直す。
  Python版はChromiumだけで動かし、CIの画面のジョブは2分ほどで終わるため、1回で足りる。
- 関係するフォルダ：[typescript/fixtures/](../typescript/fixtures/)、[python/fixtures/](../python/fixtures/)

## 4. 画面を開く操作と表示の確認を分け、同じ確認は1か所にまとめる

- 何を決めたか：画面を開く操作（goto()）は移動だけにし、表示の確認はexpect_on_xxx()（TS版はexpectOnXxx()）に分ける。
  同じ確認は1か所にまとめる。
  たとえばProducts画面の表示は、InventoryPageの1つの部品で、URLの完全な一致とdata-test属性によって確認する。
- 理由：同じ名前の操作に、移動するものとしないものが混ざると、読み違いの原因になるため。
  開く操作に確認を入れると、ログインしていないときの動きを調べるテストが作れないため。
  同じ確認が複数の場所に分かれると、条件がそろわなくなるため。
- 関係するフォルダ：[typescript/pages/](../typescript/pages/)、[python/pages/](../python/pages/)

## 5. 前提は保存領域やURLで作り、通しのテストを1件置く

- 何を決めたか：各画面のテストは、画面での追加そのものを確認するテストを除き、カートの中身をブラウザの保存領域へ直接書き込んだり、URLで直接開いたりして、前提の状態を作る。
  そのかわりに、商品の追加から購入完了までを、画面の操作だけで通すテストを1件置く。
- 理由：前の画面の不具合で、後に続くテストまで失敗しないようにするため。
  画面どうしのつながりは、通しのテストで確認する。
  保存領域への書き込みはSauceDemoの中の保存名と形に頼るため、書き込む処理は1か所にまとめる。
- 関係するフォルダ：[typescript/tests/ui/flow/](../typescript/tests/ui/flow/)、[python/tests/ui/flow/](../python/tests/ui/flow/)、
  [specs/purchase_flow_testcases.md](../specs/purchase_flow_testcases.md)

## 6. メニューの開閉はaria-hidden属性で判定する

- 何を決めたか：左上のメニュー（ハンバーガーメニュー）が開いているかどうかは、表示の有無ではなく、aria-hidden属性で判定する。
- 理由：URLで開いた直後の画面では、閉じているメニューの項目も表示中と判断されることがあり、
  表示の有無では開閉を正しく区別できないため。
- 関係するフォルダ：[typescript/pages/](../typescript/pages/)、[python/pages/](../python/pages/)（MenuPage）

## 7. 返事の形を調べる道具は入れず、値を型まで含めて比較する

- 何を決めたか：APIの返事の形を調べる道具（zod・pydanticなど）は入れず、テストケースの期待結果にある項目を、値で直接比較する。
  比較では型も区別し、真偽値と数値は別の値とする。4.0と4は同じ値とする。
  UserのAPIの返事のうち、ユーザーの情報のdataと、ユーザーが見つからないときの空の返事は、全体を比べるため、
  期待結果にない項目があっても失敗する（形の確認も含まれる）。
  そのほかの返事は、期待結果にある項目だけを比べ、ほかの項目の有無は調べない。
- 理由：テストケースの期待結果にある項目を値で比べれば、確認には足りるため。両版で同じ道具をそろえる手間も省ける。
  Pythonの==では真偽値と整数が等しくなるため、両版で同じ厳しさになるように、型も比べる部品を使う。
- 関係するフォルダ：[typescript/utils/apiAssertions/](../typescript/utils/apiAssertions/)、
  [python/utils/api_assertions/](../python/utils/api_assertions/)

## 8. 見た目の比較の基準画像は、CIで撮った1組を両版で使う

- 何を決めたか：見た目の比較（Visual Regression。画面を撮り、正しいとした画像と比べる）の基準画像は、
  CI（Linux）で撮った1組を[shared/visual/](../shared/visual/)に置き、両版で使う。
  TS版はPlaywrightのtoHaveScreenshotで比べる。Python版はPillowで比べる部品を作り、違う画素とみなすしきい値をTS版に合わせる。
  色の差の測り方は同じではないため、違う画素の割合は両版で少し異なることがあり、許容値の境目に近いときは、判定が分かれうる。
  年を含む著作権の文は、塗りつぶして比べる。
- 理由：実行する環境によって描画が少しずつ違うため、基準をCIの1組に決める。
  Python版のPlaywrightには画像を比べる機能がないため、部品を作る。
- 関係する文書：[specs/visual_spec.md](../specs/visual_spec.md)、[READMEの「基準画像の撮り直し」](../README.md#基準画像の撮り直し)

## 9. テストデータなどをshared/data/のJSONにまとめ、両版から読む

- 何を決めたか：ログインユーザー・商品・購入者情報・URL・エラーの文言・モックの返す値を、
  [shared/data/](../shared/data/)のJSONにまとめ、両版から読む。
  JSONの項目名はPythonの書き方（first_nameなど）にし、TS版は読み込むファイルでTSの書き方に変える。
- 理由：両版で同じ値を使い、値を変えるときに直す所を1つにするため。
- 関係するフォルダ：[typescript/data/](../typescript/data/)、[python/data/](../python/data/)

## 10. CIはPlaywrightの公式のイメージで動かし、OSの版を固定する

- 何を決めたか：CIの画面・API・見た目の比較のジョブは、Playwrightの公式のコンテナのイメージで動かす。
  実行するOSは、ubuntu-24.04に固定する。
- 理由：毎回ブラウザの部品を取り込むと時間が長くなり、CIが10分を超えることが続いたため。
  OSの版が自動で新しくなったときに、Playwrightが対応していない期間があり、CIが動かなくなったため。
  APIのジョブも、画面のジョブと同じイメージで動かし、準備の手順と依存の版をそろえる。
- 関係するファイル：[.github/workflows/playwright.yml](../.github/workflows/playwright.yml)

## 11. 依存の更新の自動化

- 何を決めたか：依存の更新は、Dependabotが毎週調べ、プルリクエストで知らせる（TS版のnpm、Python版のpip、GitHub Actions）。
  小さな更新（マイナー・パッチ）は種類ごとに1つのプルリクエストにまとめる。
  npmとpipのまとめだけは、そのプルリクエストのCIと、mainの最後のCIが成功しているときに、自動でマージする。
  Actionsのまとめ、メジャーの更新、Ruff、脆弱性の修正は、人が見てマージする。Playwrightは対象から外し、手で上げる。
- 理由：小さな更新は人の手をかけずに取り込み、ふるまいが変わりうるものだけを人が見るため。
  公開から7日たった版だけを対象にし、すぐに取り下げられる版を避ける。
  Ruffは0.xの間、マイナーの更新でも規則や整形が変わるため、まとめに入れず、人が見る。
  Actionsのまとめは、ワークフローのファイルを書き換えるため、自動ではマージしない。
  Playwrightは、CIのイメージと基準画像も一緒に変える必要があるため、手で上げる。
- 関係するファイル：[.github/dependabot.yml](../.github/dependabot.yml)、
  [.github/workflows/dependabot-auto-merge.yml](../.github/workflows/dependabot-auto-merge.yml)

## 12. 再実行とflaky

- 何を決めたか：失敗したテストは、両版ともCIで最大2回まで再実行する。手元では再実行しない。
  再実行で成功したテスト（flaky。結果が安定しないテスト）を数え、Slackの通知にジョブごとの件数を、各ジョブの要約に名前の一覧を書く。
  結果を読めなかったときと、動いたテストが1件もないときは、0件とせずに不明と書く。
- 理由：一時的な失敗でCIが落ちないようにしつつ、安定しないテストを見落とさないため。
  flakyがたまったら、ジョブ・ブラウザごとの件数を見て、再実行の回数を見直す。
- 関係するファイル：[typescript/playwright.config.ts](../typescript/playwright.config.ts)、
  [.github/workflows/playwright.yml](../.github/workflows/playwright.yml)、[.github/scripts/](../.github/scripts/)

## 13. 部品を層に分け、画面の要素の探し方はPage Objectだけに置く

- 何を決めたか：部品を、テスト・確認の部品・Flow・Page Object・Fixtureの層に分ける。
  画面のテストは確認の部品とFlowを呼び、Page Objectを直接は呼ばない。画面の要素の探し方は、Page Objectだけに置く。
  Flowは機能ごと（Login・Inventory・Cart・Checkout・Logout）に作る。
  次の画面へ移る操作も含め、利用者の操作の単位で、Page Objectの呼び出しと結果の確認をまとめる。
  Fixtureは、ログインした状態とAPIのモックのサーバーを用意する。
- 理由：画面が変わったときに直す所を、Page Objectに限るため。
  テストを利用者の操作の言葉で書き、テストケースと対応づけて読めるようにするため。
- 関係するフォルダ：[typescript/flows/](../typescript/flows/)・[python/flows/](../python/flows/)、
  [typescript/pages/](../typescript/pages/)・[python/pages/](../python/pages/)、
  [typescript/utils/uiAssertions/](../typescript/utils/uiAssertions/)・[python/utils/ui_assertions/](../python/utils/ui_assertions/)、
  [typescript/fixtures/](../typescript/fixtures/)・[python/fixtures/](../python/fixtures/)
