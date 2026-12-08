// Playwrightの結果のファイル（JSON）から、再実行で成功したテスト（flaky）を数え、CIのジョブの出力と要約に書く。
//
// 使い方：node count_flaky_playwright.mjs <結果のファイル>
// テストの状態がflakyのものを数える。名前は「[プロジェクト名] ファイル > describe > テスト名」の形にする。
// 件数は結果の集計（stats.flaky）を使い、名前の一覧の件数と合わないときは、要約にそのことを書く。
// 0件と区別するため、次のときは件数を「unknown」とする。
// - 結果のファイルを読めなかったとき。集計がないときも含む
// - 動いたテストが1件もないとき。集計のexpected・unexpected・flakyの合計が「0」のとき

import { appendFileSync, readFileSync } from 'node:fs';

const UNKNOWN = 'unknown';
const RAN_STATS = ['expected', 'unexpected', 'flaky'];

// 件数と名前の一覧を返す。件数を決められなければ、理由（reason）を返す
function findFlaky(path) {
  let report;
  try {
    report = JSON.parse(readFileSync(path, 'utf-8'));
  } catch {
    return { reason: `結果のファイル（${path}）を読めなかった` };
  }
  const stats = report.stats;
  if (!stats || !RAN_STATS.every((key) => Number.isInteger(stats[key]))) {
    return { reason: `結果のファイル（${path}）を読めなかった（結果の集計がない）` };
  }
  if (RAN_STATS.reduce((sum, key) => sum + stats[key], 0) === 0) {
    return { reason: `結果のファイル（${path}）に、動いたテストが1件もない` };
  }
  const names = [];
  const walk = (suite, titles) => {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests ?? []) {
        if (test.status === 'flaky') {
          names.push(`[${test.projectName}] ${[...titles, spec.title].join(' > ')}`);
        }
      }
    }
    for (const child of suite.suites ?? []) {
      walk(child, [...titles, child.title]);
    }
  };
  for (const suite of report.suites ?? []) {
    walk(suite, [suite.title]);
  }
  return { count: stats.flaky, names };
}

function summaryOf(result) {
  const lines = ['### 再実行で成功したテスト（flaky）', ''];
  if (result.reason) {
    lines.push(`件数は不明（理由：${result.reason}）`);
  } else if (result.count === 0 && result.names.length === 0) {
    lines.push('なし');
  } else {
    const mismatch =
      result.count === result.names.length ? '' : `（名前の一覧の件数〈${result.names.length}件〉と合わない）`;
    lines.push(`${result.count}件${mismatch}`, '', ...result.names.map((name) => `- \`${name}\``));
  }
  return lines.join('\n');
}

function appendTo(envName, text) {
  const target = process.env[envName];
  if (target) {
    appendFileSync(target, text, 'utf-8');
  }
}

const result = findFlaky(process.argv[2]);
const count = result.reason ? UNKNOWN : String(result.count);
const summary = summaryOf(result);
console.log(summary);
appendTo('GITHUB_OUTPUT', `flaky=${count}\n`);
appendTo('GITHUB_STEP_SUMMARY', `${summary}\n`);
