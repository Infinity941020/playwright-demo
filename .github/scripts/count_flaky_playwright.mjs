// Playwright の結果のファイル（JSON）から、再実行で成功したテスト（flaky）を数え、CI のジョブの出力と要約に書く。
//
// 使い方：node count_flaky_playwright.mjs <結果のファイル>
// テストの状態が flaky のものを数える。名前は「[プロジェクト名] ファイル > describe > テスト名」の形にする。
// 件数は結果の集計（stats.flaky）を使い、名前の一覧の件数と合わないときは、要約にそのことを書く。
// 結果のファイルを読めなかったとき・テストが1件も入っていないときは、件数を unknown とする（0件と区別するため）。

import { appendFileSync, readFileSync } from 'node:fs';

const UNKNOWN = 'unknown';

// 件数と名前の一覧を返す。件数を決められなければ、理由（reason）を返す
function findFlaky(path) {
  let report;
  try {
    report = JSON.parse(readFileSync(path, 'utf-8'));
  } catch {
    return { reason: `結果のファイル（${path}）を読めなかった` };
  }
  const names = [];
  let specCount = 0;
  const walk = (suite, titles) => {
    for (const spec of suite.specs ?? []) {
      specCount += 1;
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
  if (specCount === 0) {
    return { reason: `結果のファイル（${path}）に、テストが1件も入っていない` };
  }
  const statsFlaky = report.stats?.flaky;
  const count = Number.isInteger(statsFlaky) ? statsFlaky : names.length;
  return { count, names };
}

function summaryOf(result) {
  const lines = ['### 再実行で成功したテスト（flaky）', ''];
  if (result.reason) {
    lines.push(`${result.reason}ため、件数は不明`);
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
