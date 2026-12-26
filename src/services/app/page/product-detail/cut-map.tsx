"use client";

/**
 * 소와 돼지의 어디 부위인지 보여 주는 도식. 2026-12-25 에 직접 그렸다.
 * 몸 윤곽 안에서만 보이게 잘라, 부위는 대강의 자리만 네모나게 칠한다.
 */
const animals = {
  beef: {
    label: "소",
    outline:
      "M60 60C72 48 86 45 100 45C130 49 190 47 240 43C264 41 278 50 281 66C284 84 281 100 277 114C274 126 275 140 277 156L278 184L263 184L260 156C256 142 248 134 240 130C232 137 224 137 217 134C190 142 160 143 139 138L137 156L136 184L121 184L119 154C112 142 100 132 92 120C85 111 77 104 67 101C58 107 46 111 36 107C27 103 25 96 29 89C35 78 43 68 51 62Z",
    details:
      "M52 62C47 54 38 53 33 56C37 62 44 66 51 66M57 59C56 51 51 45 45 43M281 62C290 72 291 92 289 116M288 114L286 126L292 126L290 114M43 80L44 80",
    cuts: {
      등심: "102,30 179,30 179,82 104,86",
      채끝: "179,30 216,30 214,82 179,82",
      안심: "184,76 230,74 232,90 184,93",
      앞다리: "88,88 139,86 141,190 86,190",
      갈비: "139,84 184,82 184,114 141,116",
      안창살: "146,106 192,104 192,119 146,121",
      양지: "139,113 246,107 246,152 139,152",
      차돌박이: "124,117 166,114 166,152 124,152",
    } as Record<string, string>,
  },
  pork: {
    label: "돼지",
    outline:
      "M38 96C30 95 28 86 33 81C38 78 43 77 47 73C54 62 64 55 76 52C102 42 152 38 202 42C242 45 270 60 276 84C280 101 276 118 270 130L271 170L252 170L247 147C241 143 235 141 229 139C190 149 152 149 128 143L128 170L109 170L105 143C92 135 80 127 70 117C58 115 46 109 38 96Z",
    details:
      "M66 57C62 46 68 40 78 40C82 46 82 54 78 62M276 82C286 80 290 70 283 67C277 66 276 76 284 78M52 80L53 80",
    cuts: {
      목심: "74,30 124,30 124,84 82,88",
      항정살: "62,84 102,84 106,120 66,122",
      등심: "124,30 216,30 216,72 124,74",
      등갈비: "126,70 200,68 200,90 126,92",
      삼겹살: "126,90 228,86 228,152 126,152",
      앞다리: "92,104 126,96 128,180 100,180",
    } as Record<string, string>,
  },
};
/** 다른 부위 안쪽에 있어 고르지 않았을 때는 선을 긋지 않는다. */
const inner = ["안심", "안창살", "차돌박이", "항정살"];
export type Animal = keyof typeof animals;

export function CutMap({ animal, cuts }: { animal: Animal; cuts: string[] }) {
  const { label, outline, details, cuts: zones } = animals[animal];
  const shown = cuts.filter((cut) => zones[cut]);
  if (!shown.length) return null;
  const clip = `cut-${animal}`;
  return (
    <svg
      className="shop-cut-map"
      viewBox="16 24 288 172"
      role="img"
      aria-label={`${label}의 ${shown.join(", ")} 자리`}
    >
      <clipPath id={clip}>
        <path d={outline} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <path d={outline} data-part="body" />
        {Object.entries(zones).map(
          ([cut, points]) =>
            !shown.includes(cut) &&
            !inner.includes(cut) && (
              <polygon key={cut} points={points} data-part="line" />
            ),
        )}
        {shown.map((cut) => (
          <polygon key={cut} points={zones[cut]} data-part="cut" />
        ))}
      </g>
      <path d={outline} data-part="outline" />
      <path d={details} data-part="outline" />
    </svg>
  );
}
