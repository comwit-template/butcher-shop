import type { ContentBlock } from "@/lib/content";
import { freshCoupon } from "@/lib/commerce";
import { kstMidnight } from "@/lib/kst";
import { shopInfo } from "@/lib/shop-info";
import type { SampleContent } from "./content";
import { items } from "./items";
import { photo, type SceneName } from "./photos";

/**
 * 견본 기획전, 쿠폰, 굽는 법, 공지, 자주 묻는 것. 가게를 열 때 `pnpm seed:catalog` 가 DB 로 옮긴다.
 * 배송과 교환 규칙은 예시이니 실제 규칙으로 바꾼다. 상품은 items.ts 의 id 로 적는다.
 */
const text = (markdown: string): ContentBlock => ({ type: "text", markdown });
const image = (
  name: SceneName,
  alt: string,
  caption?: string,
): ContentBlock => ({ type: "image", image: photo(name), alt, caption });
const products = (title: string, ...productIds: string[]): ContentBlock => ({
  type: "products",
  title,
  productIds,
});
/** 불판과 팬에 굽는 고기. */
const grills = items
  .filter((item) => ["beef", "pork", "lamb"].includes(item.group))
  .filter((item) => /구이|스테이크/.test(item.use))
  .map((item) => item.id);

export function sampleContent(now = Date.now()): SampleContent {
  /** 오늘 자정에서 며칠 떨어진 자정. 언제 열어도 진행 중으로 보인다. */
  const day = (offset: number) => kstMidnight(now, offset);
  return {
    announcements: [
      {
        text: shopInfo.dispatch,
        href: "/notices",
        startsAt: null,
        endsAt: null,
        enabled: true,
      },
      {
        text: "설 선물, 받을 날을 정해 미리 주문하세요",
        href: "/events/new-year-gift",
        startsAt: day(-5),
        endsAt: day(26),
        enabled: true,
      },
    ],
    coupons: [
      {
        ...freshCoupon(),
        id: "HELLO5000",
        code: "HELLO5000",
        name: "처음 오신 분 쿠폰",
        value: 5000,
        minAmount: 50000,
      },
      {
        ...freshCoupon(),
        id: "GRILL10",
        code: "GRILL10",
        name: "두꺼운 고기 구이 쿠폰",
        type: "percent",
        value: 10,
        minAmount: 80000,
        maxDiscount: 10000,
        productIds: grills,
        startsAt: day(-2),
        endsAt: day(11),
      },
      {
        ...freshCoupon(),
        id: "SEOLGIFT",
        code: "SEOLGIFT",
        name: "설 선물세트 쿠폰",
        value: 10000,
        minAmount: 150000,
        productIds: items
          .filter((item) => item.group === "gift")
          .map((item) => item.id),
        startsAt: day(-5),
        endsAt: day(26),
      },
    ],
    events: [
      {
        slug: "thick-cut-week",
        title: "두꺼운 고기 주간",
        summary: "삼겹살과 목살은 2.5cm, 채끝은 3cm까지 썰어 드려요.",
        image: photo("event-thick"),
        mobileImage: photo("event-thick-m"),
        couponId: "GRILL10",
        startsAt: day(-2),
        endsAt: day(11),
        status: "published",
        body: [
          text(
            "## 두꺼우면 뭐가 다른가요\n\n얇은 고기는 겉이 노릇해질 때쯤 속까지 다 익어요. 두껍게 썰면 겉을 충분히 굽는 동안에도 속에 육즙이 남습니다. 대신 불을 줄이고 조금 더 기다려야 해요.\n\n| 고기 | 두께 | 앞면 | 뒤집어서 | 마무리 |\n| --- | --- | --- | --- | --- |\n| 삼겹살, 목살 | 2.5cm | 중불 6분 | 5분 | 잘라서 단면을 2분 더 |\n| 채끝 | 3cm | 센 불 3분 | 중불 2분 30초 | 접시에서 7분 |",
          ),
          products("두껍게 써는 고기", "pork-belly", "pork-neck", "striploin"),
          image(
            "grill-pork",
            "불판 위에서 두툼한 삼겹살을 가위로 자르는 모습",
            "겉이 단단해지면 잘라서 단면까지 구워요.",
          ),
          text(
            "## 담을 때\n\n담기를 누르면 두께를 고르는 창이 열려요. 삼겹살과 목살은 **2.5cm**, 채끝은 **3cm**를 고르세요. 한 끼에 먹을 만큼씩 나눠 받고 싶으면 주문 메모에 적어 주세요.",
          ),
          products("같이 굽는 것", "vegetables", "salt"),
        ],
      },
      {
        slug: "rice-cake-soup",
        title: "떡국 끓이는 날",
        summary: "맑은 양지 육수와 진한 사골곰탕, 두 가지로 끓여요.",
        image: photo("event-soup"),
        mobileImage: photo("event-soup-m"),
        couponId: null,
        startsAt: day(-3),
        endsAt: day(13),
        status: "published",
        body: [
          text(
            "## 양지로 맑게\n\n1. 양지 300g을 찬물 2리터에 넣고 불을 켜요.\n2. 끓으면 거품을 걷고 약한 불로 줄여 40분 끓입니다.\n3. 고기는 건져 결대로 찢고, 국물에 불린 떡 400g을 넣어요.\n4. 떡이 떠오르면 국간장과 소금으로 간하고 고기를 올립니다.\n\n네 그릇쯤 나와요.",
          ),
          products("맑은 떡국", "soup"),
          text(
            "## 사골로 진하게\n\n사골곰탕 두 팩을 냄비에 붓고 끓으면 떡을 넣어요. 소금을 넣지 않은 국물이라 간은 마지막에 맞추면 됩니다. 만두를 넣어도 국물이 탁해지지 않아요.",
          ),
          products("진한 떡국", "gomtang"),
        ],
      },
      {
        slug: "new-year-gift",
        title: "설 선물 미리 주문",
        summary: "받을 날을 정해 두면 그 주에 썰어서 보내요.",
        image: photo("event-gift"),
        mobileImage: photo("event-gift-m"),
        couponId: "SEOLGIFT",
        startsAt: day(-5),
        endsAt: day(26),
        status: "published",
        body: [
          text(
            "## 몇 분이 드시나요\n\n| 선물세트 | 담긴 부위 | 먹는 사람 |\n| --- | --- | --- |\n| LA갈비 | 뼈째 썬 갈비 1.6kg | 네다섯 분이 한 끼 |\n| 한우 한 상 | 구이 600g, 국거리 600g, 불고기 400g | 네 분이 세 끼 |\n| 한우 네 칸 | 꽃등심, 채끝, 불고기, 국거리 250g씩 | 두세 분이 세 끼 |\n\nLA갈비는 미국산이고, 나머지 두 세트는 모두 국내산 한우예요.",
          ),
          products("고르기", "ribs-gift", "gift-family", "gift"),
          text(
            "## 이렇게 보내요\n\n칸마다 진공 포장하고 상자를 보자기로 쌉니다. 가격이 적힌 종이는 넣지 않아요.\n\n받는 날은 주문서의 배송 메모에 적어 주세요. 받는 분 주소로 바로 보낼 수 있고, 여러 곳으로 보낼 때는 주소마다 따로 주문하면 됩니다. 열 개가 넘으면 [대량 주문](/inquiry)으로 남겨 주세요.",
          ),
        ],
      },
      {
        slug: "kimjang-day",
        title: "김장날 수육",
        summary: "목살과 삼겹살을 덩어리째 보내 드렸어요.",
        image: photo("event-kimjang"),
        mobileImage: null,
        couponId: null,
        startsAt: day(-40),
        endsAt: day(-14),
        status: "published",
        body: [
          text(
            "## 수육 삶는 법\n\n1. 물에 된장 한 숟갈, 대파, 마늘을 넣고 끓여요.\n2. 끓을 때 덩어리 고기를 넣고 뚜껑을 연 채 10분 둡니다.\n3. 중약불로 줄여 뚜껑을 덮고 40분 더 삶아요.\n4. 불을 끄고 10분 두었다가 결 반대 방향으로 썹니다.\n\n젓가락으로 찔러 맑은 물이 나오면 다 익은 거예요. 기획전은 끝났지만 덩어리 고기는 주문 메모에 적으면 언제든 보내 드려요.",
          ),
          products("수육에 쓰는 고기", "pork-neck", "pork-belly"),
        ],
      },
    ],
    articles: [
      {
        slug: "turn-striploin-twice",
        title: "채끝은 왜 두 번 뒤집나요",
        summary: "2cm와 3cm는 불을 줄이는 때가 달라요.",
        image: photo("grill-pan"),
        status: "published",
        publishedAt: day(-4),
        body: [
          text(
            "한 번만 뒤집으라는 말은 얇은 고기 이야기예요. 2cm가 넘으면 앞뒤를 한 번씩 더 구워야 가운데까지 열이 고르게 들어갑니다.\n\n## 2cm는 센 불에서 끝까지\n\n1. 굽기 30분 전에 꺼내 겉의 물기를 닦아요.\n2. 팬에서 연기가 살짝 오르면 올리고 앞면을 1분 30초 굽습니다.\n3. 뒤집어 1분, 다시 앞면 30초, 뒷면 30초.\n4. 접시에 옮겨 5분 둬요.\n\n모두 더하면 앞 2분, 뒤 1분 30초예요.",
          ),
          image("t-20", "2cm로 썬 채끝의 단면", "2cm"),
          text(
            "## 3cm는 중불로 한 번 줄이기\n\n센 불에서 앞면 2분, 뒷면 1분 30초로 색을 낸 다음 중불로 줄여 양쪽을 1분씩 더 구워요. 가장자리 기름은 집게로 세워서 30초쯤 눌러 줍니다. 접시에서는 7분.",
          ),
          image(
            "rest-slice",
            "도마 위에서 썬 채끝 스테이크의 단면",
            "바로 자르면 도마에 육즙이 고여요. 기다린 만큼 덜 흐릅니다.",
          ),
          products("오늘 구울 고기", "striploin", "salt"),
        ],
      },
      {
        slug: "thin-and-thick-pork-belly",
        title: "삼겹살 1cm와 2.5cm, 다른 고기처럼 굽기",
        summary: "불판 온도와 자르는 때",
        image: photo("grill-pork"),
        status: "published",
        publishedAt: day(-9),
        body: [
          text(
            "같은 삼겹살도 두께가 다르면 굽는 방법이 달라요.\n\n## 1cm는 뜨거운 불판에 빠르게\n\n불판에 물을 한 방울 떨어뜨려 바로 튀면 올리세요. 앞면 2분, 뒤집어 2분이면 익습니다. 자르고 나서 오래 두면 금세 딱딱해지니 먹을 만큼만 올려요.\n\n## 2.5cm는 중불에서 천천히\n\n앞면 6분, 뒷면 5분을 통째로 굽습니다. 겉이 단단해진 다음에 2cm 폭으로 자르고, 붉은 단면이 바닥에 닿게 눕혀 2분 더 구워요. 돼지고기는 속까지 익었는지 꼭 확인해 주세요.",
          ),
          image(
            "rest-pork",
            "속까지 익은 두툼한 돼지고기 단면과 쌈 채소",
            "단면에 붉은 기가 없으면 다 익은 거예요.",
          ),
          products("두께를 골라 담기", "pork-belly", "pork-neck", "vegetables"),
        ],
      },
      {
        slug: "clear-radish-soup",
        title: "양지로 끓이는 맑은 뭇국",
        summary: "찬물에서 시작해 40분",
        image: photo("soup-pot"),
        status: "published",
        publishedAt: day(-15),
        body: [
          text(
            "## 재료\n\n양지 국거리 300g, 무 400g, 대파 한 대, 다진 마늘 한 숟갈, 국간장 두 숟갈, 소금. 네 그릇이 나와요.\n\n## 순서\n\n1. 양지를 키친타월로 눌러 핏물을 닦습니다.\n2. 찬물 1.5리터에 양지를 넣고 불을 켜요. 볶지 않아야 국물이 맑습니다.\n3. 끓으면 거품을 걷고 약한 불로 줄여 25분.\n4. 나박하게 썬 무를 넣고 15분 더 끓여요.\n5. 마늘과 국간장, 소금으로 간하고 대파를 올립니다.\n\n남은 국은 식혀서 냉장실에 두면 기름이 하얗게 굳어요. 걷어 내고 데우면 다음 날이 더 깔끔합니다.",
          ),
          products("국거리 담기", "soup", "gomtang"),
        ],
      },
      {
        slug: "thaw-frozen-meat",
        title: "냉동 고기 녹이는 법",
        summary: "하루 전에 냉장실로 옮기면 끝",
        image: photo("pack-vacuum"),
        status: "published",
        publishedAt: day(-22),
        body: [
          text(
            "## 냉장실에서 하루\n\n포장째 접시에 받쳐 냉장실 아래 칸에 두세요. 300g이면 반나절, 1kg 덩어리는 하루 걸려요. 가장 덜 마르고 육즙도 덜 빠집니다.\n\n## 급하면 찬물\n\n포장이 새지 않는지 보고 찬물에 담가요. 30분마다 물을 갈아 주면 300g은 한 시간 안에 녹습니다. 뜨거운 물은 겉만 익으니 쓰지 마세요.\n\n## 다시 얼리지 않기\n\n한 번 녹인 고기는 다시 얼리지 않습니다. 남을 것 같으면 얼리기 전에 한 끼씩 나눠 두세요. 차돌박이처럼 얇은 고기는 녹이지 않고 바로 구워도 돼요.",
          ),
          products("냉동으로 보내는 고기", "brisket", "lamb-rack"),
        ],
      },
    ],
    notices: [
      {
        id: "delivery-days",
        title: "연휴 배송 일정",
        pinned: true,
        status: "published",
        publishedAt: day(-3),
        content:
          "연휴 전 마지막 발송은 연휴가 시작되기 이틀 전 오후 2시 주문까지예요. 연휴에는 택배가 쉬어서 보내지 않고, 끝난 다음 날부터 주문 순서대로 썰어 보냅니다.\n\n평소에는 평일 오후 2시 전에 주문하면 그날 보내요. 금요일 오후와 주말 주문은 월요일에 보냅니다.",
      },
      {
        id: "winter-chilled",
        title: "겨울철 냉장 배송 안내",
        pinned: false,
        status: "published",
        publishedAt: day(-12),
        content:
          "겨울에도 냉장 고기는 아이스팩을 넣어 보냅니다. 많이 추운 날에는 문 앞에서 고기가 얼 수 있으니 받는 대로 냉장실에 넣어 주세요. 살짝 언 고기는 냉장실에서 천천히 녹이면 괜찮아요.",
      },
      {
        id: "packaging",
        title: "포장재는 돌려받지 않아요",
        pinned: false,
        status: "published",
        publishedAt: day(-20),
        content:
          "종이 상자와 종이테이프는 그대로 종이로 버리면 됩니다. 아이스팩은 물로 채운 것이라 잘라서 물을 비우고 비닐로 버려 주세요. 선물세트 보자기는 돌려보내지 않아도 돼요.",
      },
      {
        id: "bulk-hours",
        title: "대량 주문 상담 시간",
        pinned: false,
        status: "published",
        publishedAt: day(-31),
        content: `식당과 단체 주문은 [대량 주문](/inquiry)에 부위와 양을 남겨 주세요. ${shopInfo.hours} 순서대로 답해 드려요. 써는 두께와 포장 단위도 함께 맞춰 드립니다.`,
      },
    ],
    faqs: [
      {
        question: "언제 도착하나요?",
        answer:
          "평일 오후 2시 전에 주문하면 그날 보내고, 보통 다음 날 받아요. 금요일 오후와 주말 주문은 월요일에 보냅니다.",
      },
      {
        question: "두께를 따로 정할 수 있나요?",
        answer:
          "스테이크와 구이 고기는 상품에서 두께를 고르세요. 다른 두께가 필요하면 주문 메모에 적어 주시면 맞춰 썰어요.",
      },
      {
        question: "붉은 물이 고였어요. 괜찮은가요?",
        answer:
          "고기에서 나온 육즙이에요. 키친타월로 닦고 구우면 됩니다. 포장이 부풀었거나 냄새가 이상하면 먹지 말고 연락해 주세요.",
      },
      {
        question: "냉장으로 오나요?",
        answer:
          "한우와 한돈은 대부분 냉장으로 보내요. 차돌박이, 양고기, LA갈비, 국과 탕은 냉동입니다. 상품마다 보관 방법을 적어 뒀어요.",
      },
      {
        question: "며칠까지 먹을 수 있나요?",
        answer:
          "소비기한은 포장 라벨에 적혀 있어요. 포장을 열었으면 이틀 안에 드시고, 더 두려면 한 끼씩 나눠 얼리세요.",
      },
      {
        question: "이력번호는 어디서 보나요?",
        answer:
          "포장 라벨에 이력번호와 도축장이 적혀 있어요. 축산물이력제 홈페이지에서 번호를 넣으면 등급과 지역을 볼 수 있습니다.",
      },
      {
        question: "선물 받는 분께 바로 보낼 수 있나요?",
        answer:
          "주문서의 배송지에 받는 분 주소를 적으면 바로 보내요. 가격이 적힌 종이는 넣지 않습니다. 받는 날은 배송 메모에 적어 주세요.",
      },
      {
        question: "식당에서 정기로 받을 수 있나요?",
        answer:
          "요일과 양을 정해 정기로 보내 드려요. [대량 주문](/inquiry)에 부위와 한 주에 쓰는 양을 남겨 주세요.",
      },
    ].map((faq, position) => ({
      ...faq,
      id: `faq-${position + 1}`,
      position,
      status: "published" as const,
    })),
  };
}
