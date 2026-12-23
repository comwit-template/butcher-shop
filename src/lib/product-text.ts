import { formatMoney, type SkuView } from "@/lib/commerce";

/**
 * 상품 설명을 문단과 표로 나눈다. "원산지: 국내산" 처럼 짧은 "이름: 값" 줄만 표가 된다.
 * 관리자 상품 설명에 같은 형식으로 적으면 되므로 별도 입력칸이나 DB 컬럼이 필요 없다.
 */
export function splitDescription(description: string) {
  const facts: { name: string; value: string }[] = [];
  const text: string[] = [];
  for (const line of description.split("\n")) {
    const match = /^\s*([^:：.!?]{1,12})\s*[:：]\s+(.+)$/.exec(line);
    if (match) facts.push({ name: match[1].trim(), value: match[2].trim() });
    else text.push(line);
  }
  return { text: text.join("\n").trim(), facts };
}

/** 옵션 이름의 무게(300g, 1.6kg)로 계산한 100g 가격. 무게가 없으면 null. */
export function pricePer100g(sku: SkuView | undefined): string | null {
  const match = /(\d+(?:\.\d+)?)\s*(kg|g)/i.exec(sku?.optionLabel ?? "");
  if (!sku || !match) return null;
  const grams = Number(match[1]) * (match[2].toLowerCase() === "kg" ? 1000 : 1);
  return grams > 0 ? formatMoney(Math.round((sku.price * 100) / grams)) : null;
}
