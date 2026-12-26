import { formatMoney, type ProductView, type SkuView } from "@/lib/commerce";

type Fact = { name: string; value: string };

/**
 * 상품 설명을 문단과 표로 나눈다. "원산지: 국내산" 처럼 짧은 "이름: 값" 줄만 표가 된다.
 * 관리자 상품 설명에 같은 형식으로 적으면 되므로 별도 입력칸이나 DB 컬럼이 필요 없다.
 */
export function splitDescription(description: string) {
  const facts: Fact[] = [];
  const text: string[] = [];
  for (const line of description.split("\n")) {
    // 이름에는 문장 부호를 쓰지 않는다. "굽기 1.5cm" 처럼 숫자 사이의 점만 허용한다.
    const match = /^\s*((?:[^:：.!?]|\.(?=\d)){1,12})\s*[:：]\s+(.+)$/.exec(
      line,
    );
    if (match) facts.push({ name: match[1].trim(), value: match[2].trim() });
    else text.push(line);
  }
  return { text: text.join("\n").trim(), facts };
}

export type Cooking = {
  /** 두께마다 다르면 "2cm" 같은 값. */
  thickness: string | null;
  steps: { label: string; value: string }[];
};

/** "센 불, 앞 2분, 뒤 1분 30초, 접시에서 5분" → 불, 앞면, 뒤집어서, 마무리. 순서가 다르면 번호를 붙인다. */
function cookingSteps(value: string): Cooking["steps"] {
  const parts = value.split(/,\s*/).filter(Boolean);
  const front = parts.findIndex((part) => part.startsWith("앞 "));
  if (front !== 1 || !parts[2]?.startsWith("뒤 "))
    return parts.map((part, index) => ({
      label: String(index + 1),
      value: part,
    }));
  return parts.map((part, index) => ({
    label: ["불 세기", "앞면", "뒤집어서"][index] ?? "마무리",
    value: part.replace(/^[앞뒤] /, ""),
  }));
}

/** 상품 설명에서 상세 화면이 쓰는 것을 모두 읽는다. */
export function readProduct(product: Pick<ProductView, "description">) {
  const { text, facts } = splitDescription(product.description);
  const cooking: Cooking[] = [];
  const table: Fact[] = [];
  let story = "";
  let slicing = "";
  for (const fact of facts) {
    const grill = /^굽기\s+(\S+)$/.exec(fact.name);
    if (grill || fact.name === "조리")
      cooking.push({
        thickness: grill?.[1] ?? null,
        steps: cookingSteps(fact.value),
      });
    else if (fact.name === "부위 이야기") story = fact.value;
    else if (fact.name === "써는 이야기") slicing = fact.value;
    else table.push(fact);
  }
  const fact = (name: string) =>
    table.find((entry) => entry.name === name)?.value ?? "";
  return { text, table, fact, cooking, story, slicing };
}

/** 옵션 이름의 무게(300g, 1.6kg)를 그램으로. 무게가 없으면 null. */
export function gramsOf(sku: Pick<SkuView, "optionLabel"> | undefined) {
  const match = /(\d+(?:\.\d+)?)\s*(kg|g)/i.exec(sku?.optionLabel ?? "");
  if (!match) return null;
  const grams = Number(match[1]) * (match[2].toLowerCase() === "kg" ? 1000 : 1);
  return grams > 0 ? grams : null;
}

/** 가격표, 목록, 상세가 모두 이 값을 쓴다. */
export function amountPer100g(sku: SkuView | undefined) {
  const grams = gramsOf(sku);
  return sku && grams ? Math.round((sku.price * 100) / grams) : null;
}
export function pricePer100g(sku: SkuView | undefined): string | null {
  const amount = amountPer100g(sku);
  return amount === null ? null : formatMoney(amount);
}

const THICKNESS = "두께";
export const thicknessOf = (sku: SkuView | undefined) =>
  sku?.options.find((option) => option.name === THICKNESS)?.value ?? null;

const numberIn = (value: string) =>
  Number(/\d+(?:\.\d+)?/.exec(value)?.[0] ?? Number.NaN) *
  (/\dkg/i.test(value) ? 1000 : 1);
/** 숫자가 있는 값은 작은 것부터, 없으면 적힌 순서 그대로. */
export function sortValues(values: Iterable<string>) {
  return [...new Set(values)].sort(
    (a, b) => (numberIn(a) || 0) - (numberIn(b) || 0),
  );
}

/** 고를 옵션 줄. 두께가 있으면 맨 위에 온다. */
export function optionRows(skus: SkuView[]) {
  const names = [
    ...new Set(skus.flatMap((sku) => sku.options.map((o) => o.name))),
  ].sort((a, b) => Number(b === THICKNESS) - Number(a === THICKNESS));
  return names.map((name) => ({
    name,
    values: sortValues(
      skus.flatMap((sku) =>
        sku.options.filter((o) => o.name === name).map((o) => o.value),
      ),
    ),
  }));
}

/** 한 줄에서 값을 바꾼 SKU. 그 조합이 없으면 같은 값을 가진 첫 SKU 를 고른다. */
export function pickSku(
  skus: SkuView[],
  current: SkuView | undefined,
  name: string,
  value: string,
) {
  const has = (sku: SkuView, key: string, want: string) =>
    sku.options.some((o) => o.name === key && o.value === want);
  const matching = skus.filter((sku) => has(sku, name, value));
  return (
    matching.find((sku) =>
      current?.options.every(
        (o) => o.name === name || has(sku, o.name, o.value),
      ),
    ) ??
    matching.find(sellable) ??
    matching[0]
  );
}
export const sellable = (sku: SkuView) => sku.active && sku.available > 0;

/** 목록에 적는 이름. 선택한 중량을 함께 표시한다: "한우 채끝 스테이크 300g". */
export function namedWithWeight(product: ProductView, sku = product.skus[0]) {
  const weight = sku?.options.find((o) => o.name === "중량")?.value;
  return weight ? `${product.name} ${weight}` : product.name;
}

/** 벽의 가격표에 적는 짧은 이름: "한우 꽃등심 구이용" → "꽃등심". */
export const boardName = (name: string) =>
  name
    .replace(/^한우\s+/, "")
    .replace(/\s+(?:스테이크|구이용|\d+mm)$/, "")
    .replace(/용$/, "");

/** 이름 곁에 적는 한마디. 등급이 있는 한우는 등급, 나머지는 원산지. */
export function badgeOf(product: Pick<ProductView, "description">) {
  const { fact } = readProduct(product);
  const origin = fact("원산지");
  const grade = /^(1\+\+|1\+|[1-3]등급)/.exec(fact("등급"))?.[1];
  if (grade === "1++" && origin.includes("한우")) {
    const score = /근내지방도\s*([^)]+)/.exec(fact("등급"))?.[1];
    return score ? `1++(${score})` : "국내산 한우";
  }
  if (grade && origin.includes("한우")) return grade;
  if (origin.includes("한우")) return "국내산 한우";
  return /\S*산(?=\s|$|,)/.exec(origin)?.[0] ?? "";
}

/** 굽는 시간 한 줄: "앞 2분, 뒤 1분 30초". 굽는 고기가 아니면 null. */
export function grillTime(product: ProductView, sku = product.skus[0]) {
  const { cooking } = readProduct(product);
  const thickness = thicknessOf(sku);
  const guide =
    cooking.find((entry) => entry.thickness === thickness) ??
    cooking.find((entry) => !entry.thickness);
  const time = (label: string) =>
    guide?.steps.find((step) => step.label === label)?.value;
  const front = time("앞면");
  const back = time("뒤집어서");
  return front && back ? `앞 ${front}, 뒤 ${back}` : null;
}
