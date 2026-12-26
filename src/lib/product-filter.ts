import type { ProductView } from "@/lib/commerce";
import {
  amountPer100g,
  gramsOf,
  readProduct,
  sortValues,
  thicknessOf,
} from "./product-text";

/** 부위 탭. 설명의 "부위" 줄에 이 말이 있으면 그 탭에 모인다. 없는 부위는 적힌 이름 그대로 탭이 된다. */
const cutGroups: readonly (readonly [name: string, cuts: readonly string[]])[] =
  [
    ["등심", ["등심"]],
    ["안심", ["안심"]],
    ["채끝", ["채끝"]],
    ["특수부위", ["안창살", "차돌박이", "토시살", "제비추리", "부채살"]],
    ["양지·앞다리", ["양지", "앞다리"]],
  ];

export function cutsOf(product: ProductView) {
  const cuts = readProduct(product).fact("부위").split(/,\s*/).filter(Boolean);
  return [
    ...new Set(
      cuts.map(
        (cut) => cutGroups.find(([, names]) => names.includes(cut))?.[0] ?? cut,
      ),
    ),
  ];
}
/** 용도 거르기. "쓰임" 줄의 비슷한 말을 하나로 모은다. */
const useGroups: readonly (readonly [name: string, uses: readonly string[]])[] =
  [
    ["구이", ["구이"]],
    ["스테이크", ["스테이크"]],
    ["국거리", ["국거리", "장조림"]],
    ["불고기", ["불고기", "전골"]],
    ["수육·찜", ["수육", "찜", "바비큐"]],
    ["국·탕", ["국", "탕", "찌개"]],
    ["선물", ["선물"]],
  ];
const usesOf = (product: ProductView) => {
  const uses = readProduct(product).fact("쓰임").split(/,\s*/);
  return useGroups
    .filter(([, words]) => words.some((word) => uses.includes(word)))
    .map(([name]) => name);
};

const priceRanges = {
  "2만 원까지": [0, 20_000],
  "2만~5만 원": [20_001, 50_000],
  "5만 원 초과": [50_001, Infinity],
} as const;
const weightRanges = {
  "300g까지": [0, 300],
  "300g~1kg": [301, 1000],
  "1kg 초과": [1001, Infinity],
} as const;
const inRange = (
  ranges: Record<string, readonly [number, number]>,
  key: string,
  value: number | null,
) => {
  const range = ranges[key];
  return !range || (value !== null && value >= range[0] && value <= range[1]);
};

export const sorts = {
  "": "추천순",
  per100g: "100g당 낮은 가격순",
  low: "낮은 가격순",
  high: "높은 가격순",
} as const;

export const filterKeys = ["use", "thickness", "weight", "price"] as const;
export type FilterKey = (typeof filterKeys)[number];
export const filterNames: Record<FilterKey, string> = {
  use: "용도",
  thickness: "두께",
  weight: "중량",
  price: "가격",
};

/** 지금 목록에 있는 것만 고를 수 있게 내놓는다. */
export function filterChoices(
  products: ProductView[],
): Record<FilterKey, string[]> {
  const skus = products.flatMap((product) => product.skus);
  const used = (
    ranges: Record<string, readonly [number, number]>,
    values: (number | null)[],
  ) =>
    Object.keys(ranges).filter((key) =>
      values.some((value) => inRange(ranges, key, value)),
    );
  return {
    use: useGroups
      .map(([name]) => name)
      .filter((name) => products.some((item) => usesOf(item).includes(name))),
    thickness: sortValues(skus.flatMap((sku) => thicknessOf(sku) ?? [])),
    weight: used(weightRanges, skus.map(gramsOf)),
    price: used(
      priceRanges,
      products.map((product) => product.skus[0]?.price ?? null),
    ),
  };
}
export function cutTabs(products: ProductView[]) {
  const found = new Set(products.flatMap(cutsOf));
  const known = cutGroups
    .map(([name]) => name)
    .filter((name) => found.has(name));
  return [...known, ...[...found].filter((name) => !known.includes(name))];
}

export function applyFilters(products: ProductView[], params: URLSearchParams) {
  const want = (key: string) => params.get(key) ?? "";
  const found = products.filter(
    (product) =>
      (!want("cut") || cutsOf(product).includes(want("cut"))) &&
      (!want("use") || usesOf(product).includes(want("use"))) &&
      (!want("thickness") ||
        product.skus.some((sku) => thicknessOf(sku) === want("thickness"))) &&
      (!want("weight") ||
        product.skus.some((sku) =>
          inRange(weightRanges, want("weight"), gramsOf(sku)),
        )) &&
      inRange(priceRanges, want("price"), product.skus[0]?.price ?? null),
  );
  const price = (product: ProductView) => product.skus[0]?.price ?? 0;
  const per100g = (product: ProductView) =>
    amountPer100g(product.skus[0]) ?? Infinity;
  if (want("sort") === "low") found.sort((a, b) => price(a) - price(b));
  if (want("sort") === "high") found.sort((a, b) => price(b) - price(a));
  if (want("sort") === "per100g") found.sort((a, b) => per100g(a) - per100g(b));
  return found;
}
