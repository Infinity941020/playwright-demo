// Products画面に表示される商品と、ソートの選択肢。
// 商品とソートの選択肢の項目名の表記は、
// スネークケース形式からキャメルケース形式に変換する。
// 例：bike_light → bikeLight
import sharedProducts from '../../shared/data/products.json' with { type: 'json' };

export type Product = {
  readonly name: string;
  readonly price: string;

  // 商品詳細画面のURLの後ろに付くidは、各商品の番号となる。
  // 例：inventory-item.html?id=4
  readonly id: number;
};

const shared = sharedProducts.products;

export const products: {
  readonly backpack: Product;
  readonly bikeLight: Product;
  readonly boltTShirt: Product;
  readonly fleeceJacket: Product;
  readonly onesie: Product;
  readonly redTShirt: Product;
} = {
  backpack: shared.backpack,
  bikeLight: shared.bike_light,
  boltTShirt: shared.bolt_t_shirt,
  fleeceJacket: shared.fleece_jacket,
  onesie: shared.onesie,
  redTShirt: shared.red_t_shirt,
};

// Products画面の初期表示の順に並べた商品の一覧。並べ替えの初期値は「Name (A to Z)」である。
// 商品を定義した順は、Products画面の初期表示と一致するとは限らないため、
// 並び順の確認と、全件を使うテストでは、この一覧を使用する。
export const productsInDisplayOrder: readonly Product[] = [
  products.backpack,
  products.bikeLight,
  products.boltTShirt,
  products.fleeceJacket,
  products.onesie,
  products.redTShirt,
];

// 画面に表示されるソートの選択肢の文言
export const sortOptions: {
  readonly nameAsc: string;
  readonly nameDesc: string;
  readonly priceAsc: string;
  readonly priceDesc: string;
} = {
  nameAsc: sharedProducts.sort_options.name_asc,
  nameDesc: sharedProducts.sort_options.name_desc,
  priceAsc: sharedProducts.sort_options.price_asc,
  priceDesc: sharedProducts.sort_options.price_desc,
};
