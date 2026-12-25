/**
 * 견본 상품. 이름·가격·원산지·등급은 모두 예시이며 실제 판매 상품이 아니다.
 * 도축장, 도축일, 이력번호, 소비기한은 숫자를 지어내지 않고 "포장 라벨에 표시"로 적는다(`facts()`).
 * 상품 설명의 "이름: 값" 줄이 상세의 표, 부위 이야기, 굽는 법이 된다(`src/lib/product-text.ts`).
 */
export const groups = [
  { id: "beef", name: "한우" },
  { id: "pork", name: "한돈" },
  { id: "lamb", name: "양고기" },
  { id: "meal", name: "국·탕·찜" },
  { id: "gift", name: "선물세트" },
  { id: "side", name: "곁들임" },
] as const;
type Group = (typeof groups)[number]["id"];

type Item = {
  id: string;
  name: string;
  group: Group;
  /** 가장 작은 포장의 무게(g). */
  grams: number;
  price: number;
  origin: string;
  storage: "냉장" | "냉동" | "실온";
  use: string;
  text: string;
  /** 식품 유형. 적지 않으면 포장육이다. */
  type?: string;
  /** 썰기 전 부위. 국내산 소·돼지고기는 등급과 이력 정보가 함께 나온다. */
  cut?: string;
  grade?: string;
  /** 고를 수 있는 두께(cm). 맨 앞이 처음 골라져 있는 두께다. */
  thickness?: readonly number[];
  /** 가장 작은 포장의 몇 배까지 파는지. */
  packs?: readonly number[];
  /** 여러 개를 살 때 붙이는 단위. */
  unit?: "팩" | "세트";
  /** 어디 부위인지, 어떻게 써는지. */
  story?: string;
  slicing?: string;
  /** "2cm: 센 불, 앞 2분, 뒤 1분 30초, 접시에서 5분"처럼 적는다. 두께가 없으면 순서만 적는다. */
  cooking?: readonly string[];
};

const hanwoo = "국내산 한우";
const handon = "국내산 돼지고기";
const best = "1++ (근내지방도 7 이상)";
export const items: readonly Item[] = [
  {
    id: "striploin",
    name: "한우 채끝 스테이크",
    group: "beef",
    grams: 300,
    price: 52500,
    origin: hanwoo,
    cut: "채끝",
    grade: best,
    storage: "냉장",
    use: "스테이크, 구이",
    thickness: [2, 3],
    text: "살코기는 담백하고 가장자리 기름은 고소해요. 다 구운 뒤 결 반대 방향으로 썰면 더 부드럽습니다.",
    story:
      "등심이 끝나고 허리로 이어지는 자리예요. 많이 움직이지 않는 근육이라 결이 곱고, 바깥쪽에 기름이 한 줄로 붙어 있습니다.",
    slicing:
      "2cm는 팬 하나로 굽기 편한 두께예요. 가운데를 붉게 남기고 싶으면 3cm를 고르세요. 가장자리 기름은 떼지 않고 보냅니다.",
    cooking: [
      "2cm: 센 불, 앞 2분, 뒤 1분 30초, 접시에서 5분",
      "3cm: 센 불에서 중불, 앞 3분, 뒤 2분 30초, 접시에서 7분",
    ],
  },
  {
    id: "ribeye",
    name: "한우 꽃등심 구이용",
    group: "beef",
    grams: 300,
    price: 56700,
    origin: hanwoo,
    cut: "등심",
    grade: best,
    storage: "냉장",
    use: "구이, 스테이크",
    thickness: [1, 2],
    text: "등심에서 기름이 가장 많이 섞인 가운데 부분만 썰었어요. 소금만 찍어 먹어도 맛이 진합니다.",
    story:
      "갈비뼈 위쪽 등에 붙은 살이에요. 둥근 새우살과 알등심이 한 장에 함께 있어 한 점마다 씹는 맛이 다릅니다.",
    slicing:
      "불판에 올려 바로 먹을 때는 1cm, 한 장을 통째로 구울 때는 2cm가 좋아요. 힘줄은 먹기 불편한 것만 떼어 냅니다.",
    cooking: [
      "1cm: 센 불, 앞 1분, 뒤 40초, 접시에서 2분",
      "2cm: 센 불, 앞 2분, 뒤 1분 30초, 접시에서 5분",
    ],
  },
  {
    id: "tenderloin",
    name: "한우 안심 스테이크",
    group: "beef",
    grams: 200,
    price: 45800,
    origin: hanwoo,
    cut: "안심",
    grade: best,
    storage: "냉장",
    use: "스테이크",
    thickness: [3, 4],
    text: "기름이 적고 결이 고와 칼이 쉽게 들어가요. 담백한 고기를 좋아하는 분께 권합니다.",
    story:
      "허리뼈 안쪽에 길게 붙은 살이에요. 소 한 마리에서 조금만 나오고, 거의 움직이지 않는 근육이라 가장 부드럽습니다.",
    slicing:
      "기름이 적어 얇게 썰면 금세 퍽퍽해져요. 그래서 3cm보다 얇게는 썰지 않습니다. 두 사람이 나눠 먹을 때는 4cm가 넉넉해요.",
    cooking: [
      "3cm: 센 불에서 중불, 앞 3분, 뒤 2분 30초, 접시에서 7분",
      "4cm: 센 불에서 약불, 앞 4분, 뒤 3분 30초, 접시에서 8분",
    ],
  },
  {
    id: "skirt",
    name: "한우 안창살",
    group: "beef",
    grams: 200,
    price: 47600,
    origin: hanwoo,
    cut: "안창살",
    grade: best,
    storage: "냉장",
    use: "구이",
    packs: [1, 2],
    text: "결이 굵고 육향이 진해요. 한 번에 다 올리지 말고 두세 점씩 구워 바로 드세요.",
    story:
      "갈비 안쪽 횡격막에 붙은 살이에요. 소 한 마리에서 나오는 양이 적어 들어오는 날에만 썰어 냅니다.",
    slicing:
      "결이 한 방향으로 뚜렷해서 결을 끊듯이 비스듬히 썰어요. 겉을 덮은 질긴 막은 손질해서 보냅니다.",
    cooking: ["센 불, 앞 1분, 뒤 40초, 바로 먹기"],
  },
  {
    id: "brisket",
    name: "한우 차돌박이 2mm",
    group: "beef",
    grams: 300,
    price: 28500,
    origin: hanwoo,
    cut: "차돌박이",
    grade: "1+",
    storage: "냉동",
    use: "구이, 찌개",
    packs: [1, 2],
    text: "2mm로 얇게 썰어 금세 익어요. 구워 먹고 남은 건 된장찌개에 넣어 보세요.",
    story:
      "가슴 한가운데 양지에 붙은 살이에요. 하얗고 단단한 기름이 오독오독하게 씹힙니다.",
    slicing:
      "살짝 얼린 덩어리를 기계로 2mm씩 밀어 썰어요. 서로 붙지 않게 한 겹씩 펴서 담습니다.",
    cooking: ["센 불, 앞 20초, 뒤 10초, 바로 먹기"],
  },
  {
    id: "assorted",
    name: "한우 구이 모둠",
    group: "beef",
    grams: 600,
    price: 109800,
    origin: hanwoo,
    cut: "등심, 안심, 채끝",
    grade: best,
    storage: "냉장",
    use: "구이, 손님상",
    packs: [1, 2],
    text: "꽃등심, 안심, 채끝을 200g씩 담았어요. 서너 명이 부위를 비교하며 먹기 좋은 양입니다.",
    story:
      "등에서 허리로 이어지는 세 부위예요. 기름이 적은 안심부터 채끝, 꽃등심 순서로 구우면 맛의 차이가 잘 느껴집니다.",
    slicing:
      "한 판에서 같이 구울 수 있게 세 부위를 모두 1.5cm 두께로 맞춰 썰어요.",
    cooking: ["센 불, 앞 1분 30초, 뒤 1분, 접시에서 3분"],
  },
  {
    id: "bulgogi",
    name: "한우 앞다리 불고기용",
    group: "beef",
    grams: 400,
    price: 25200,
    origin: hanwoo,
    cut: "앞다리",
    grade: "1등급",
    storage: "냉장",
    use: "불고기, 전골",
    packs: [1, 2],
    text: "기름기 적은 앞다리살을 얇게 썰었어요. 양념하지 않은 고기라 집에서 쓰는 양념에 바로 재우면 됩니다.",
    story:
      "어깨에서 앞다리로 내려오는 살이에요. 많이 움직이는 근육이라 맛이 진하고, 얇게 썰면 질기지 않습니다.",
    slicing:
      "3mm 안팎으로 결 반대 방향으로 썰어요. 뭉치지 않게 가볍게 펴 담습니다.",
    cooking: ["센 불, 국물 없이 2분, 뒤집어 1분, 핏기가 가시면 바로 먹기"],
  },
  {
    id: "soup",
    name: "한우 양지 국거리",
    group: "beef",
    grams: 300,
    price: 19800,
    origin: hanwoo,
    cut: "양지",
    grade: "1등급",
    storage: "냉장",
    use: "국거리, 장조림",
    packs: [1, 2, 3],
    text: "한입 크기로 썰어 바로 냄비에 넣으면 돼요. 미역국, 뭇국, 떡국에 두루 씁니다.",
    story:
      "가슴에서 배로 이어지는 살이에요. 결이 길고 기름이 살 사이에 끼어 있어 오래 끓일수록 국물이 진해집니다.",
    slicing:
      "끓이면 줄어드는 만큼 2.5cm로 조금 크게 썰어요. 덩어리가 필요하면 주문할 때 메모에 적어 주세요.",
    cooking: [
      "찬물에서 시작, 끓으면 거품 걷기, 약한 불에서 40분, 소금 간은 마지막에",
    ],
  },
  {
    id: "pork-belly",
    name: "한돈 삼겹살",
    group: "pork",
    grams: 500,
    price: 18500,
    origin: handon,
    cut: "삼겹살",
    grade: "1+",
    storage: "냉장",
    use: "구이, 수육",
    thickness: [1.5, 1, 2.5],
    text: "살과 기름이 번갈아 있는 가운데 부분을 썰었어요. 두꺼울수록 겉은 바삭하고 속은 촉촉합니다.",
    story:
      "갈비 아래부터 배까지 이어지는 살이에요. 갈비 쪽은 살이 많고 배 쪽은 기름이 많아 한 팩에 고루 섞어 담습니다.",
    slicing:
      "얇은 불판에는 1cm, 집에서 두루 쓰기에는 1.5cm가 편해요. 숯불이나 두꺼운 팬이 있으면 2.5cm로 구워 보세요.",
    cooking: [
      "1cm: 중강불, 앞 2분, 뒤 2분, 속까지 익으면 바로 먹기",
      "1.5cm: 중강불, 앞 4분, 뒤 3분, 잘라서 1분 더",
      "2.5cm: 중불, 앞 6분, 뒤 5분, 잘라서 단면을 2분 더",
    ],
  },
  {
    id: "pork-neck",
    name: "한돈 목살",
    group: "pork",
    grams: 500,
    price: 17500,
    origin: handon,
    cut: "목심",
    grade: "1+",
    storage: "냉장",
    use: "구이, 수육",
    thickness: [1.5, 2.5],
    text: "살 사이사이에 기름이 섞여 퍽퍽하지 않아요. 두툼하게 썰어 숯불에 굽기 좋습니다.",
    story:
      "목에서 등으로 넘어가는 자리예요. 여러 근육이 모여 있어 한 장 안에서도 결과 색이 조금씩 다릅니다.",
    slicing:
      "집에서는 1.5cm, 캠핑 숯불에는 2.5cm를 권해요. 두껍게 썬 고기는 겉에 칼집을 얕게 넣어 보냅니다.",
    cooking: [
      "1.5cm: 중강불, 앞 4분, 뒤 3분, 잘라서 1분 더",
      "2.5cm: 중불, 앞 6분, 뒤 5분, 잘라서 단면을 2분 더",
    ],
  },
  {
    id: "pork-jowl",
    name: "한돈 항정살",
    group: "pork",
    grams: 300,
    price: 17700,
    origin: handon,
    cut: "항정살",
    grade: "1+",
    storage: "냉장",
    use: "구이",
    packs: [1, 2],
    text: "아삭하게 씹히는 맛이 특징이에요. 파채나 와사비를 곁들이면 끝까지 느끼하지 않습니다.",
    story:
      "목덜미에서 어깨로 이어지는 살이에요. 기름이 실처럼 가늘게 퍼져 있어 옅은 분홍빛이 납니다.",
    slicing:
      "0.8cm로 비스듬히 썰어요. 너무 두꺼우면 기름이 덜 빠지고, 얇으면 아삭한 맛이 줄어듭니다.",
    cooking: ["중불, 앞 3분, 뒤 2분, 속까지 익으면 바로 먹기"],
  },
  {
    id: "pork-rib",
    name: "한돈 등갈비",
    group: "pork",
    grams: 800,
    price: 25600,
    origin: handon,
    cut: "등갈비",
    grade: "1+",
    storage: "냉장",
    use: "찜, 바비큐",
    packs: [1, 2],
    text: "뼈 사이 살을 넉넉히 남겨 손질했어요. 김치찜, 간장 조림, 오븐구이에 두루 씁니다.",
    story:
      "등뼈 양쪽에 붙은 갈비예요. 뼈가 짧고 고르며, 뼈에 붙은 살이 부드럽습니다.",
    slicing:
      "안쪽 얇은 막을 벗기고 두 대씩 잘라요. 통째로 굽고 싶으면 주문할 때 메모에 적어 주세요.",
    cooking: [
      "끓는 물에 5분 데치기, 양념 넣고 끓이기, 약한 불에서 50분, 뼈가 쏙 빠지면 완성",
    ],
  },
  {
    id: "lamb-rack",
    name: "양고기 프렌치랙",
    group: "lamb",
    grams: 500,
    price: 44500,
    origin: "호주산 양고기",
    cut: "갈비",
    storage: "냉동",
    use: "구이, 손님상",
    packs: [1, 2],
    text: "뼈 끝을 깔끔하게 다듬은 양갈비 한 덩이예요. 뼈 사이를 썰어 한 대씩 구우면 됩니다.",
    story: "양의 등에 붙은 갈비예요. 어린 양이라 냄새가 순하고 살이 연합니다.",
    slicing:
      "덩어리째 얼려 보내요. 냉장실에서 하루 녹인 뒤 뼈 하나씩 나누면 2cm쯤 됩니다.",
    cooking: ["센 불, 앞 3분, 뒤 2분 30초, 접시에서 5분"],
  },
  {
    id: "lamb-skewer",
    name: "양꼬치 구이용 6개",
    group: "lamb",
    grams: 240,
    price: 11800,
    origin: "호주산 양고기",
    cut: "다리",
    storage: "냉동",
    use: "구이, 안주",
    text: "한입 크기로 썬 양고기를 꼬치에 끼웠어요. 팬이나 에어프라이어에 구워 큐민 소금에 찍어 드세요.",
    cooking: ["중강불, 앞 4분, 뒤 4분, 속까지 익으면 바로 먹기"],
  },
  {
    id: "gomtang",
    name: "사골곰탕",
    group: "meal",
    type: "식육추출가공품",
    grams: 600,
    price: 7900,
    origin: "사골 국내산 한우",
    storage: "냉동",
    use: "국, 떡국 육수",
    packs: [1, 3, 6],
    unit: "팩",
    text: "소금을 넣지 않고 끓여서 떡국이나 만둣국 육수로도 쓸 수 있어요. 한 팩이 1인분입니다.",
    cooking: [
      "봉지째 찬물에 10분, 냄비에 붓기, 끓고 나서 5분, 소금과 파는 먹을 때",
    ],
  },
  {
    id: "galbitang",
    name: "소갈비탕",
    group: "meal",
    type: "즉석조리식품",
    grams: 700,
    price: 13900,
    origin: "소갈비 미국산",
    storage: "냉동",
    use: "국, 탕",
    unit: "팩",
    text: "갈빗대 세 대가 들어 있어요. 당면을 불려 함께 끓이면 한 그릇이 든든합니다.",
    cooking: [
      "봉지째 찬물에 15분, 냄비에 붓기, 끓고 나서 8분, 파와 후추는 먹을 때",
    ],
  },
  {
    id: "yukgaejang",
    name: "소고기 육개장",
    group: "meal",
    type: "즉석조리식품",
    grams: 600,
    price: 9900,
    origin: "소고기 호주산",
    storage: "냉동",
    use: "국, 탕",
    unit: "팩",
    text: "길게 찢은 양지와 대파를 듬뿍 넣고 얼큰하게 끓였어요.",
    cooking: [
      "봉지째 찬물에 10분, 냄비에 붓기, 끓고 나서 6분, 달걀은 불을 끄기 전에",
    ],
  },
  {
    id: "beef-stew",
    name: "소갈비찜 2~3인분",
    group: "meal",
    type: "즉석조리식품",
    grams: 900,
    price: 34200,
    origin: "소갈비 미국산",
    storage: "냉동",
    use: "찜, 손님상",
    packs: [1, 2],
    unit: "팩",
    text: "무와 당근, 밤까지 함께 졸였어요. 두세 명이 나눠 먹기 좋은 양입니다.",
    cooking: [
      "냉장실에서 하루 녹이기, 냄비에 붓기, 뚜껑 덮고 약한 불에서 15분, 국물을 끼얹어 마무리",
    ],
  },
  {
    id: "patties",
    name: "한돈 떡갈비 4장",
    group: "meal",
    type: "분쇄가공육제품",
    grams: 400,
    price: 12800,
    origin: handon,
    storage: "냉동",
    use: "반찬, 도시락",
    unit: "팩",
    text: "간장 양념으로 치댄 떡갈비예요. 얼린 채로 팬에 올려 뚜껑을 덮고 약한 불에 천천히 구워 주세요.",
    cooking: [
      "약한 불에 뚜껑 덮기, 앞 6분, 뒤 5분, 갈라서 붉은 기가 없으면 완성",
    ],
  },
  {
    id: "gift",
    name: "한우 네 칸 선물세트",
    group: "gift",
    grams: 1000,
    price: 189000,
    origin: hanwoo,
    cut: "등심, 채끝, 앞다리, 양지",
    grade: "구이 1++ (근내지방도 7 이상), 불고기·국거리 1등급",
    storage: "냉장",
    use: "선물",
    packs: [1, 2, 3],
    unit: "세트",
    text: "꽃등심, 채끝, 불고기용, 국거리를 250g씩 네 칸에 담았어요. 보자기로 싸서 보내니 그대로 건네면 됩니다.",
    slicing:
      "꽃등심과 채끝은 1.5cm로 썰고, 불고기와 국거리는 바로 쓸 수 있게 손질해 칸마다 진공 포장합니다.",
  },
  {
    id: "gift-family",
    name: "한우 한 상 선물세트",
    group: "gift",
    grams: 1600,
    price: 175000,
    origin: hanwoo,
    cut: "등심, 안심, 채끝, 양지, 앞다리",
    grade: "구이 1++ (근내지방도 7 이상), 불고기·국거리 1등급",
    storage: "냉장",
    use: "선물",
    packs: [1, 2, 3],
    unit: "세트",
    text: "구이 모둠 600g, 국거리 600g, 불고기용 400g을 담았어요. 네 식구가 구이 한 끼, 국 한 냄비, 불고기 한 끼를 차릴 수 있습니다.",
    slicing:
      "구이는 1.5cm로 맞춰 썰고, 국거리와 불고기는 200g씩 나눠 진공 포장합니다.",
  },
  {
    id: "ribs-gift",
    name: "LA갈비 선물세트",
    group: "gift",
    grams: 1600,
    price: 98000,
    origin: "소갈비 미국산",
    cut: "갈비",
    storage: "냉동",
    use: "선물",
    packs: [1, 2, 3],
    unit: "세트",
    text: "세 대씩 붙은 갈비를 1.6kg 담았어요. 양념하지 않은 고기라 받는 분 입맛에 맞춰 재울 수 있습니다.",
    slicing:
      "뼈째 1cm로 썰어요. 찬물에 1시간 담가 핏물을 뺀 뒤 양념에 재우면 됩니다.",
  },
  {
    id: "vegetables",
    name: "구이용 채소 모둠",
    group: "side",
    type: "농산물",
    grams: 400,
    price: 6800,
    origin: "국내산",
    storage: "냉장",
    use: "곁들임",
    unit: "팩",
    text: "새송이버섯, 아스파라거스, 통마늘, 양파, 꽈리고추를 담았어요. 씻어서 고기 옆에 올리기만 하면 됩니다.",
  },
  {
    id: "salt",
    name: "트러플 소금",
    group: "side",
    type: "가공소금",
    grams: 80,
    price: 11200,
    origin: "소금 국내산, 트러플 이탈리아산",
    storage: "실온",
    use: "곁들임",
    packs: [1, 2],
    text: "굵은소금에 검은 트러플을 섞었어요. 다 구운 고기에 마지막에 조금만 뿌려 주세요.",
  },
  {
    id: "sauce",
    name: "스테이크 소스",
    group: "side",
    type: "소스",
    grams: 200,
    price: 7600,
    origin: "포장 라벨에 표시",
    storage: "실온",
    use: "곁들임",
    packs: [1, 2],
    text: "볶은 양파와 간장으로 만든 소스예요. 볶음밥에 한 숟갈 넣어도 맛있습니다.",
  },
];

/** 홈 구역. 순서대로 나온다. `layout` 은 관리자 진열 모양과 같은 값이다. */
export const collections = [
  {
    title: "오늘의 100g 가격",
    layout: "board",
    ids: [
      "ribeye",
      "tenderloin",
      "striploin",
      "skirt",
      "brisket",
      "soup",
      "bulgogi",
      "pork-belly",
      "pork-neck",
      "pork-jowl",
      "pork-rib",
      "lamb-rack",
    ],
  },
  {
    title: "오늘 써는 고기",
    layout: "today",
    image: "main-cut",
    mobileImage: "main-cut-m",
    ids: ["striploin", "ribeye", "pork-belly", "soup", "assorted"],
  },
  {
    title: "이번 주 기획전",
    layout: "photo",
    image: "event-thick",
    mobileImage: "event-thick-m",
    text: "두꺼운 고기 주간\n삼겹살과 목살은 2.5cm, 채끝은 3cm까지 썰어 드려요.",
    href: "/products?thickness=2.5cm",
    ids: ["pork-belly", "pork-neck", "striploin"],
  },
  {
    title: "저녁에 굽는 고기",
    layout: "row",
    ids: ["skirt", "pork-jowl", "ribeye", "lamb-rack", "brisket"],
  },
  {
    title: "두께가 고민이면",
    layout: "thickness",
    ids: ["striploin", "ribeye", "tenderloin", "pork-belly"],
  },
  {
    title: "냄비에 넣는 고기",
    layout: "grid",
    ids: ["soup", "bulgogi", "beef-stew"],
  },
  {
    title: "설 선물",
    layout: "photo",
    image: "event-gift",
    mobileImage: "event-gift-m",
    text: "칸마다 진공 포장해 보자기로 싸서 보내요\n받는 날은 주문할 때 메모에 적어 주세요.",
    href: "/products?category=gift",
    ids: ["ribs-gift", "gift-family", "gift"],
  },
] as const;

/** 굽는 법. 매거진 글이 생기기 전까지 상품의 굽는 법으로 이어진다. */
export const guides = [
  {
    title: "채끝은 왜 두 번 뒤집나요",
    summary:
      "2cm와 3cm는 불을 줄이는 때가 달라요. 자르기 전에 쉬는 시간까지 적었습니다.",
    image: "grill-pan",
    productId: "striploin",
  },
  {
    title: "삼겹살 1cm와 2.5cm, 다른 고기처럼 굽기",
    summary: "불판 온도와 자르는 때",
    image: "grill-pork",
    productId: "pork-belly",
  },
  {
    title: "양지로 끓이는 맑은 뭇국",
    summary: "찬물에서 시작해 40분",
    image: "soup-pot",
    productId: "soup",
  },
] as const;

/** 자주 묻는 것. */
export const faqs = [
  {
    question: "언제 도착하나요?",
    answer:
      "평일 오후 2시 전에 주문하면 그날 보내고, 보통 다음 날 받아요. 금요일 오후와 주말 주문은 월요일에 보냅니다.",
  },
  {
    question: "두께를 따로 정할 수 있나요?",
    answer:
      "스테이크와 구이 고기는 상품에서 두께를 고르세요. 다른 두께가 필요하면 주문할 때 메모에 적어 주시면 맞춰 썰어요.",
  },
  {
    question: "붉은 물이 고였어요. 괜찮은가요?",
    answer:
      "고기에서 나온 육즙이에요. 키친타월로 닦고 구우면 됩니다. 포장이 부풀었거나 냄새가 이상하면 먹지 말고 연락해 주세요.",
  },
];
