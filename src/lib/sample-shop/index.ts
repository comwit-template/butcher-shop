import {
  formatMoney,
  type CartView,
  type CategoryView,
  type InquiryInput,
  type ProductView,
} from "@/lib/commerce";
import { shopInfo } from "@/lib/shop-info";
import type { StorefrontView } from "@/lib/storefront";
import type { CatalogAPI } from "@/services/app/api/catalog";
import type { CartAPI } from "@/services/app/api/cart";
import type { InquiryAPI } from "@/services/app/api/inquiry";
import type { StorefrontAPI } from "@/services/app/api/storefront";
import { banners, collections, groups, items } from "./items";

/** 로그인 없이 쓰는 견본 손님. 장바구니 캐시 키로만 쓴다. */
export const SAMPLE_SHOPPER = "sample-shopper";
const SHIPPING_FEE = 3000;
const FREE_SHIPPING_FROM = 70000;

const picture = (name: string, width: number, height: number) => ({
  url: `/sample/${name}.webp`,
  width,
  height,
});

const categories: CategoryView[] = groups.map(({ id, name }) => ({
  id,
  slug: id,
  name,
}));

function weight(grams: number) {
  return grams >= 1000 ? `${grams / 1000}kg` : `${grams}g`;
}

/** 상세 화면의 표가 되는 "이름: 값" 줄. 관리자 상품 설명에서 같은 형식으로 고친다. */
function facts(item: (typeof items)[number]) {
  return [
    item.cut && `부위: ${item.cut}`,
    item.grade && `등급: ${item.grade} (견본)`,
    `원산지: ${item.origin}`,
    item.grade && "도축일: 0000.00.00 (견본)",
    item.grade && "이력번호: 0000-0000-0000 (견본)",
    `보관: ${item.storage}`,
    `쓰임: ${item.use}`,
  ]
    .filter(Boolean)
    .join("\n");
}

const products: ProductView[] = items.map((item) => {
  const skus = (item.packs ?? [1, 2, 3]).map((count) => {
    const optionLabel =
      weight(item.grams * count) + (count > 1 ? ` · ${count}팩` : "");
    return {
      id: `${item.id}-${count}`,
      code: `${item.id}-${count}`,
      options: [{ name: "중량", value: optionLabel }],
      optionLabel,
      price: item.price * count,
      priceLabel: formatMoney(item.price * count),
      onHand: 20,
      reserved: 0,
      available: 20,
      active: true,
    };
  });
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    description: `${item.text}\n\n${facts(item)}`,
    categoryId: item.group,
    status: "active",
    statusLabel: "판매 중",
    images: [
      picture(item.id, 900, 900),
      ...(item.group === "gift" ? [picture("wrap", 900, 900)] : []),
    ],
    skus,
    priceLabel: formatMoney(item.price),
    createdLabel: "",
  };
});
const productById = new Map(products.map((product) => [product.id, product]));
const pick = (ids: readonly string[]) =>
  ids.flatMap((id) => productById.get(id) ?? []);

/** 카테고리 사진. 견본에 있는 주소(slug)만 사진이 있고, 새로 만든 카테고리는 이름만 나온다. */
export function sampleCategoryImage(slug: string) {
  const group = groups.find((entry) => entry.id === slug);
  return group ? `/sample/${group.image}.webp` : null;
}

const home: StorefrontView = {
  name: shopInfo.company,
  categories,
  banners: banners.map((banner) => ({
    ...banner,
    image: picture(banner.image, 1920, 800),
    enabled: true,
  })),
  collections: collections.map((section) => ({
    title: section.title,
    layout: section.layout,
    image: "image" in section ? picture(section.image, 1200, 800) : undefined,
    products: pick(section.ids),
  })),
};

/** 스토리에서 같은 화면을 apiMock 데이터로 그릴 때 쓴다. */
export const sampleData = { products, categories, home };

export const sampleStorefront: StorefrontAPI = {
  find: async () => structuredClone(home),
};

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

const CART_KEY = "sample-shop-cart";
const ORDER_KEY = "sample-shop-orders";
const INQUIRY_KEY = "sample-shop-inquiries";
function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback;
  } catch {
    // 손으로 고치거나 깨진 값은 빈 장바구니로 시작한다.
    return fallback;
  }
}

export const sampleCart: CartAPI = {
  async find() {
    const quantities = read<Record<string, number>>(CART_KEY, {});
    const lines: CartView["items"] = products.flatMap((product) =>
      product.skus
        .filter((sku) => quantities[sku.id] > 0)
        .map((sku) => ({
          skuId: sku.id,
          productId: product.id,
          image: product.images[0] ?? null,
          name: product.name,
          optionLabel: sku.optionLabel,
          quantity: quantities[sku.id],
          available: sku.available,
          unitPrice: sku.price,
          priceLabel: sku.priceLabel,
          purchasable: sku.available >= quantities[sku.id],
        })),
    );
    const subtotal = lines.reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
    const shippingFee =
      lines.length && subtotal < FREE_SHIPPING_FROM ? SHIPPING_FEE : 0;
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
    localStorage.setItem(CART_KEY, JSON.stringify(next));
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
  create(cart: CartView): SampleOrder {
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
      totalLabel: cart.totalLabel,
    };
    localStorage.setItem(
      ORDER_KEY,
      JSON.stringify([order, ...sampleOrders.findAll()].slice(0, 10)),
    );
    localStorage.removeItem(CART_KEY);
    return order;
  },
};

/** 견본 문의도 접수되지 않고 이 브라우저에만 남는다. */
export const sampleInquiries = {
  findAll: () => read<InquiryInput[]>(INQUIRY_KEY, []),
};
export const sampleInquiry: InquiryAPI = {
  async create(input) {
    localStorage.setItem(
      INQUIRY_KEY,
      JSON.stringify([input, ...sampleInquiries.findAll()].slice(0, 10)),
    );
  },
};
