import {
  formatMoney,
  formatOptions,
  formatPriceRange,
  type CartView,
  type CategoryView,
  type InquiryInput,
  type ProductView,
} from "@/lib/commerce";
import { shopInfo } from "@/lib/shop-info";
import type { SectionView, StorefrontView } from "@/lib/storefront";
import type { CatalogAPI } from "@/services/app/api/catalog";
import type { CartAPI } from "@/services/app/api/cart";
import type { InquiryAPI } from "@/services/app/api/inquiry";
import type { StorefrontAPI } from "@/services/app/api/storefront";
import {
  sampleContentApis,
  sampleHomeContent,
  sampleNotices,
  sampleReviews,
  spendSampleCoupon,
} from "./content";
import {
  CART_KEY,
  FREE_SHIPPING_FROM,
  linesOf,
  SHIPPING_FEE,
  shippingFor,
} from "./bag";
import { read, write } from "./browser";
import { collections, groups, items } from "./items";

import { photo, scenesOf } from "./photos";

export { sampleNotices, sampleReviews };

/** 로그인 없이 쓰는 견본 손님. 장바구니 캐시 키로만 쓴다. */
export const SAMPLE_SHOPPER = "sample-shopper";

const categories: CategoryView[] = groups.map(({ id, name }) => ({
  id,
  slug: id,
  name,
}));

function weight(grams: number) {
  return grams >= 1000 ? `${grams / 1000}kg` : `${grams}g`;
}

const LABEL = "포장 라벨에 표시";
/** 상세 화면의 표와 굽는 법이 되는 "이름: 값" 줄. 관리자 상품 설명에서 같은 형식으로 고친다. */
function facts(item: (typeof items)[number]) {
  const meat = !item.type;
  return [
    item.cut && `부위: ${item.cut}`,
    item.grade && `등급: ${item.grade}`,
    `원산지: ${item.origin}`,
    `식품 유형: ${item.type ?? "포장육"}`,
    `생산자: ${meat ? `${shopInfo.company} (썰고 포장한 곳)` : LABEL}`,
    meat && `도축장: ${LABEL}`,
    meat && `도축일: ${LABEL}`,
    item.grade && `이력(묶음)번호: ${LABEL}`,
    item.group !== "side" && !meat && `원재료와 영양: ${LABEL}`,
    `소비기한: ${LABEL}`,
    `보관: ${item.storage}`,
    `쓰임: ${item.use}`,
    item.story && `부위 이야기: ${item.story}`,
    item.slicing && `써는 이야기: ${item.slicing}`,
    ...(item.cooking ?? []).map((line) =>
      /^[\d.]+cm: /.test(line) ? `굽기 ${line}` : `조리: ${line}`,
    ),
  ]
    .filter(Boolean)
    .join("\n");
}

/** 두께와 포장의 조합마다 하나. 맨 앞이 목록과 가격표에 나오는 값이다. */
function skusOf(item: (typeof items)[number]) {
  return (item.packs ?? [1, 2]).flatMap((count) =>
    (item.thickness ?? [null]).map((cm) => {
      const options = [
        {
          name: "중량",
          value:
            weight(item.grams * count) +
            (item.unit && count > 1 ? ` (${count}${item.unit})` : ""),
        },
        ...(cm === null ? [] : [{ name: "두께", value: `${cm}cm` }]),
      ];
      const code = [item.id, count, cm === null ? null : cm * 10]
        .filter((part) => part !== null)
        .join("-");
      return {
        id: code,
        code,
        options,
        optionLabel: formatOptions(options),
        price: item.price * count,
        priceLabel: formatMoney(item.price * count),
        onHand: 20,
        reserved: 0,
        available: 20,
        active: true,
      };
    }),
  );
}

const products: ProductView[] = items.map((item) => {
  const skus = skusOf(item);
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    description: `${item.text}\n\n${facts(item)}`,
    categoryId: item.group,
    status: "active",
    statusLabel: "판매 중",
    images: [
      photo(item.id),
      ...scenesOf({ ...item, thickness: item.thickness?.[0] }),
    ],
    skus,
    priceLabel: formatPriceRange(skus.map((sku) => sku.price)),
    createdLabel: "",
  };
});
const productById = new Map(products.map((product) => [product.id, product]));
const pick = (ids: readonly string[]) =>
  ids.flatMap((id) => productById.get(id) ?? []);

/** 기획전 기간과 띠 안내가 오늘에 맞게 나오도록 부를 때마다 만든다. */
function home(): StorefrontView {
  const { events, eventProductIds, articles, ...content } = sampleHomeContent();
  const sections = collections.flatMap((section): SectionView[] => {
    const { title, layout } = section;
    if (layout === "events")
      return events.length
        ? [{ type: "events", title, events, products: pick(eventProductIds) }]
        : [];
    if (layout === "articles")
      return articles.length ? [{ type: "articles", title, articles }] : [];
    return [
      {
        type: "products",
        source: "manual",
        title,
        layout,
        image: "image" in section ? photo(section.image) : undefined,
        mobileImage:
          "mobileImage" in section ? photo(section.mobileImage) : undefined,
        text: "text" in section ? section.text : "",
        href: "href" in section ? section.href : "",
        products: pick(section.ids),
      },
    ];
  });
  return {
    name: shopInfo.company,
    categories,
    banners: [],
    sections,
    shipping: { fee: SHIPPING_FEE, freeFrom: FREE_SHIPPING_FROM },
    ...content,
  };
}

/** 테스트, 스토리, `pnpm seed:catalog` 가 함께 쓰는 견본 내용. */
export const sampleData = {
  products,
  categories,
  get home() {
    return home();
  },
};

export const sampleStorefront: StorefrontAPI = {
  find: async () => structuredClone(home()),
};
export const {
  events: sampleEvents,
  articles: sampleArticles,
  coupons: sampleCoupons,
} = sampleContentApis(productById);

const compact = (text: string) =>
  text.normalize("NFC").replaceAll(/\s/g, "").toLowerCase();

export const sampleCatalog: CatalogAPI = {
  find: async (id) => structuredClone(productById.get(id) ?? null),
  categories: async () => structuredClone(categories),
  async findAll(filter, { page, limit }) {
    const search = compact(filter.search);
    const found = products.filter((product) => {
      if (filter.categoryId && product.categoryId !== filter.categoryId)
        return false;
      const item = items.find((entry) => entry.id === product.id);
      const category = categories.find((c) => c.id === product.categoryId);
      return compact(
        [product.name, category?.name, item?.use].join(" "),
      ).includes(search);
    });
    return {
      items: structuredClone(found.slice((page - 1) * limit, page * limit)),
      page,
      limit,
      total: found.length,
      totalPages: Math.ceil(found.length / limit),
    };
  },
};

const ORDER_KEY = "sample-shop-orders";
const INQUIRY_KEY = "sample-shop-inquiries";
export const sampleCart: CartAPI = {
  async find() {
    const lines = linesOf(products);
    const subtotal = lines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
    const shippingFee = shippingFor(subtotal);
    const total = subtotal + shippingFee;
    return {
      items: lines,
      subtotal,
      shippingFee,
      total,
      totalLabel: formatMoney(total),
    };
  },
  async setQuantity(skuId, quantity) {
    const sku = products
      .flatMap((product) => product.skus)
      .find((entry) => entry.id === skuId);
    if (!sku || !Number.isInteger(quantity) || quantity < 0)
      throw new Error("수량을 확인해 주세요.");
    if (quantity > sku.available)
      throw new Error(`한 번에 ${sku.available}개까지 담을 수 있어요.`);
    const next = { ...read<Record<string, number>>(CART_KEY, {}) };
    if (quantity) next[skuId] = quantity;
    else delete next[skuId];
    write(CART_KEY, next);
  },
};

export type SampleOrder = {
  id: string;
  orderedLabel: string;
  items: { name: string; optionLabel: string; quantity: number }[];
  totalLabel: string;
};
/** 견본 주문은 결제 없이 이 브라우저에만 남는다. */
export const sampleOrders = {
  findAll: () => read<SampleOrder[]>(ORDER_KEY, []),
  create(
    cart: CartView,
    coupon?: { id: string; discount: number } | null,
  ): SampleOrder {
    const order: SampleOrder = {
      id: String(Date.now()),
      orderedLabel: new Date().toLocaleDateString("ko-KR", {
        month: "long",
        day: "numeric",
      }),
      items: cart.items.map(({ name, optionLabel, quantity }) => ({
        name,
        optionLabel,
        quantity,
      })),
      totalLabel: formatMoney(cart.total - (coupon?.discount ?? 0)),
    };
    if (coupon) spendSampleCoupon(coupon.id);
    write(ORDER_KEY, [order, ...sampleOrders.findAll()].slice(0, 10));
    write(CART_KEY, {});
    return order;
  },
};

/** 견본 문의도 접수되지 않고 이 브라우저에만 남는다. */
export const sampleInquiries = {
  findAll: () => read<InquiryInput[]>(INQUIRY_KEY, []),
};
export const sampleInquiry: InquiryAPI = {
  async create(input) {
    write(INQUIRY_KEY, [input, ...sampleInquiries.findAll()].slice(0, 10));
  },
};
