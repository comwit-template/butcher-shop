/** 견본 사진의 크기. 파일은 `public/sample/<이름>.webp` 이고, 여기 없는 이름은 900×900 상품 사진이다. */
const scenes = {
  "main-cut": [1200, 1440],
  "main-cut-m": [1080, 1080],
  "t-10": [1080, 1080],
  "t-20": [1080, 1080],
  "t-30": [1080, 1080],
  "grill-pan": [1200, 900],
  "grill-pork": [1200, 900],
  "rest-slice": [1120, 1400],
  "rest-pork": [1120, 1400],
  "soup-pot": [1120, 1400],
  "event-gift": [1540, 1100],
  "event-gift-m": [1120, 1400],
  "event-thick": [1540, 1100],
  "event-thick-m": [1120, 1400],
  "event-soup": [1540, 1100],
  "event-soup-m": [1120, 1400],
  "event-kimjang": [1540, 1100],
  "shop-front": [1500, 1000],
  "pack-vacuum": [1200, 900],
  "pack-box": [1200, 900],
  "pack-door": [1200, 900],
} as const satisfies Record<string, readonly [number, number]>;
export type SceneName = keyof typeof scenes;

export function photo(name: string) {
  const [width, height] = scenes[name as SceneName] ?? [900, 900];
  return { url: `/sample/${name}.webp`, width, height };
}

/** 상품 사진 뒤에 이어지는 사진: 써는 두께, 익은 단면, 포장. */
export function scenesOf(item: {
  group: string;
  use: string;
  thickness?: number;
}) {
  const names: SceneName[] = [];
  if (item.group === "beef" && item.thickness)
    names.push(
      ({ 1: "t-10", 2: "t-20", 3: "t-30" } as const)[
        item.thickness as 1 | 2 | 3
      ],
      "rest-slice",
    );
  else if (item.group === "pork" && item.thickness)
    names.push("event-thick-m", "rest-pork");
  else if (item.use.includes("국거리")) names.push("soup-pot");
  if (["beef", "pork", "gift"].includes(item.group)) names.push("pack-vacuum");
  return names.map(photo);
}

/** 상세와 홈에서 여러 상품이 함께 쓰는 사진. 실제 상점에서도 이 파일을 쓴다. */
export function cookingScenes(animal: "beef" | "pork" | null) {
  if (animal === "beef")
    return {
      slicing: photo("main-cut"),
      grill: photo("grill-pan"),
      done: photo("rest-slice"),
    };
  if (animal === "pork")
    return {
      slicing: photo("event-thick"),
      grill: photo("grill-pork"),
      done: photo("rest-pork"),
    };
  return null;
}
