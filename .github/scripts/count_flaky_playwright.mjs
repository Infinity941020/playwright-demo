// Playwright の結果のファイル（JSON）から、再実行で成功したテスト（flaky）を数え、CI のジョブの出力と要約に書く。
//
// 使い方：node count_flaky_playwright.mjs <結果のファイル>
// テストの状態が flaky のものを数える。名前は「[プロジェクト名] ファイル > describe > テスト名」の形にする。
// 結果のファイルを読めなかったときは、件数を unknown とする（0件と区別するため）。
// Python版の count_flaky_junit.py に対応。

import { appendFileSync, readFileSync } from 'node:fs';

const UNKNOWN = 'unknown';

function findFlaky(path) {
  let report;
  try {
    report = JSON.parse(readFileSync(path, 'utf-8'));
  } catch {
    return null;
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
  return names;
}

function summaryOf(names, path) {
  const lines = ['### 再実行で成功したテスト（flaky）', ''];
  if (names === null) {
    lines.push(`結果のファイル（${path}）を読めなかったため、件数は不明`);
  } else if (names.length === 0) {
    lines.push('なし');
  } else {
    lines.push(`${names.length}件`, '', ...names.map((name) => `- ${name}`));
  }
  return lines.join('\n');
}

function appendTo(envName, text) {
  const target = process.env[envName];
  if (target) {
    appendFileSync(target, text, 'utf-8');
  }
}

const path = process.argv[2];
const names = findFlaky(path);
const count = names === null ? UNKNOWN : String(names.length);
const summary = summaryOf(names, path);
console.log(summary);
appendTo('GITHUB_OUTPUT', `flaky=${count}\n`);
appendTo('GITHUB_STEP_SUMMARY', `${summary}\n`);
