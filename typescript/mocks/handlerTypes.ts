// モックのリクエスト・レスポンス・ハンドラーの形と、ハンドラーが共通で使う値の判定。
// ハンドラーごとに値の扱いがずれないように、値の判定はここにまとめる

export class MockRequest {

  readonly method: string;
  readonly path: string;

  // ヘッダー名は小文字にそろえて持つ
  readonly headers: Record<string, string>;

  readonly body: Buffer;

  // パスの{id}などに当てはまった値
  params: Record<string, string> = {};

  constructor(method: string, path: string, headers: Record<string, string>, body: Buffer) {

    this.method = method;
    this.path = path;
    this.headers = headers;
    this.body = body;
  }

  // ヘッダーの値を返す。名前の大文字と小文字は区別しない
  header(name: string): string | undefined {
    return this.headers[name.toLowerCase()];
  }

  // 本文をJSONとして読む。本文が空のときは、値がないとしてnullを返す。
  // JSONとして読めないときは例外になる。
  // Logout以外のハンドラーのように、例外をハンドラーの中で受け止めないときは、サーバーが「500」を返す
  json(): unknown {

    if (this.body.length === 0) {
      return null;
    }

    return JSON.parse(this.body.toString('utf-8'));
  }
}

export type MockResponse = {
  status: number;
  body: unknown;
};

export type Handler = {
  method: string;

  // {名前}の部分は、リクエストのparamsに入る
  // 例：/api/cart/{id}
  path: string;

  resolver: (request: MockRequest) => MockResponse;
};

// 本文がJSONのオブジェクト（配列ではないもの）かどうか
export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// 値の有無を判定する。「null」「false」「0」「空の文字列」「空の配列」「空のオブジェクト」は、「値なし」と判定する
export function hasValue(value: unknown): boolean {

  if (value === undefined || value === null || value === false || value === 0 || value === '') {
    return false;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (isObject(value)) {
    return Object.keys(value).length > 0;
  }

  return true;
}

// 10進の数の書き方（符号、小数点、指数、桁の間の _、inf・infinity・nanを含む）だけを数とみなす。
// 16進などの書き方を数とみなさないことで、両版のモックが同じパスに同じ返事をするようにする
const DECIMAL_PATTERN = /^[+-]?(\d(_?\d)*(\.(\d(_?\d)*)?)?|\.\d(_?\d)*)([eE][+-]?\d(_?\d)*)?$/;
const SPECIAL_PATTERN = /^([+-]?)(inf|infinity|nan)$/i;

// パスの値を数にする。数でなければnullを返す
export function toNumber(value: string): number | null {

  const text = value.trim();

  if (DECIMAL_PATTERN.test(text)) {
    return Number(text.replace(/_/g, ''));
  }

  const special = SPECIAL_PATTERN.exec(text);

  if (special) {

    if (special[2].toLowerCase() === 'nan') {
      return Number.NaN;
    }

    return special[1] === '-' ? -Infinity : Infinity;
  }

  return null;
}
