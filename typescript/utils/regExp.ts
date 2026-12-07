// 商品名に「.」や「(」が入るため、文字列を、正規表現の中でそのままの文字として扱えるようにする
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 名前の一部が同じ別のものを選ばないように、文字列の全体と一致する正規表現を作る
export function exactText(text: string): RegExp {
  return new RegExp(`^${escapeRegExp(text)}$`);
}
