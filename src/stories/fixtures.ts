import {
  formatMoney,
  formatPriceRange,
  formatOptions,
  formatOrderNumber,
} from "@/lib/commerce";
import { kstCompactDateTime } from "@/lib/kst";
import type {
  ProductView,
  InventoryView,
  OrderView,
  PaymentView,
  DashboardView,
  CustomerView,
  InquiryView,
  SettingsView,
} from "@/lib/commerce";
import { homeSection } from "@/lib/storefront";
import type { ReviewRow } from "@/lib/content";
import { sampleData } from "@/lib/sample-shop";
import { sampleContent } from "@/lib/sample-shop/content-items";
import type { MockContent } from "./mocks/content";
import type { ListQuery } from "@/services/admin/_components/commerce";
export const product: ProductView = {
  id: "0195aa00-1111-7111-8111-111111111111",
  name: "에센셜 코튼 티셔츠",
  slug: "essential-cotton-tee",
  description: "매일 편안하게 입는 코튼 티셔츠",
  categoryId: null,
  status: "active",
  statusLabel: "판매 중",
  images: [],
  createdLabel: kstCompactDateTime(new Date("2026-10-14T09:00:00+09:00")),
  priceLabel: formatPriceRange([29000]),
  skus: [
    {
      id: "0195aa00-2222-7222-8222-222222222222",
      code: "TEE-BLACK-M",
      options: [
        { name: "색상", value: "블랙" },
        { name: "사이즈", value: "M" },
      ],
      optionLabel: formatOptions([
        { name: "색상", value: "블랙" },
        { name: "사이즈", value: "M" },
      ]),
      price: 29000,
      priceLabel: formatMoney(29000),
      onHand: 24,
      reserved: 3,
      available: 21,
      active: true,
    },
  ],
};
export const inventory: InventoryView = {
  ...product.skus[0],
  productId: product.id,
  productName: product.name,
};
export const payment: PaymentView = {
  id: "0195aa00-4444-7444-8444-444444444444",
  orderId: "0195aa00-3333-7333-8333-333333333333",
  displayOrderNumber: formatOrderNumber(
    "order-0195aa00-3333-7333-8333-333333333333",
  ),
  providerOrderId: "order-0195aa00-3333-7333-8333-333333333333",
  status: "done",
  statusLabel: "결제 완료",
  amount: 58000,
  amountLabel: formatMoney(58000),
  refundedAmount: 0,
  refundedLabel: "0원",
  refundableAmount: 58000,
  mode: "test",
  method: "카드",
  receiptUrl: null,
  lastError: null,
  pendingRefundId: null,
  createdLabel: kstCompactDateTime(new Date("2026-10-14T10:00:00+09:00")),
};
export const order: OrderView = {
  id: payment.orderId,
  number: payment.providerOrderId,
  displayNumber: formatOrderNumber(
    "order-0195aa00-3333-7333-8333-333333333333",
  ),
  customerEmail: "customer@example.test",
  status: "confirmed",
  statusLabel: "주문 확인",
  paymentStatus: "paid",
  paymentLabel: "결제 완료",
  fulfillmentStatus: "unfulfilled",
  fulfillmentLabel: "발송 전",
  total: 58000,
  totalLabel: formatMoney(58000),
  createdLabel: kstCompactDateTime(new Date("2026-10-14T10:00:00+09:00")),
  expiresLabel: kstCompactDateTime(new Date("2026-10-14T10:30:00+09:00")),
  subtotalLabel: formatMoney(58000),
  discount: 0,
  discountLabel: "-0원",
  couponName: null,
  shippingFee: 0,
  shippingLabel: "0원",
  address: {
    name: "샘플 고객",
    phone: "010-0000-0000",
    postalCode: "00000",
    address: "스토리북 예시 주소",
    detail: "101호",
    memo: "문 앞에 놓아주세요",
  },
  items: [
    {
      id: "0195aa00-5555-7555-8555-555555555555",
      skuId: inventory.id,
      name: product.name,
      skuCode: inventory.code,
      optionLabel: inventory.optionLabel,
      unitPrice: inventory.price,
      priceLabel: inventory.priceLabel,
      quantity: 2,
      refundedQuantity: 0,
      refundableQuantity: 2,
      discount: 0,
      refundedAmount: 0,
      image: null,
    },
  ],
  payment,
  refunds: [],
  shipment: null,
  history: [
    {
      id: "history-1",
      action: "결제 승인",
      createdLabel: kstCompactDateTime(new Date("2026-10-14T10:00:00+09:00")),
    },
  ],
};
export const dashboard: DashboardView = {
  products: 24,
  orders: 128,
  grossLabel: "5,824,000원",
  netLabel: "5,679,000원",
  refundedLabel: "145,000원",
  lowStock: 3,
  needsReview: 2,
  recent: [order],
};
export const customer: CustomerView = {
  id: "story-customer",
  name: "샘플 고객",
  email: "customer@example.test",
  emailVerified: true,
  createdLabel: kstCompactDateTime(new Date("2026-10-12T14:20:00+09:00")),
};
export const settings: SettingsView = {
  shippingFeeLabel: "3,000원",
  freeShippingThresholdLabel: "50,000원",
  name: "샘플 스토어",
  mode: "test",
  shippingFee: 3000,
  freeShippingThreshold: 50000,
  reservationMinutes: 30,
  paymentReady: false,
  notificationReady: false,
  notificationChannel: "sms",
  databaseReady: true,
  storageReady: true,
  appUrl: "https://shop.example.test",
};
export function listQuery<T>(
  items: T[],
  state: "ready" | "loading" | "error" = "ready",
): ListQuery<T> {
  return {
    data: {
      items,
      total: items.length,
      page: 1,
      limit: 10,
      totalPages: items.length ? 1 : 0,
    },
    isLoading: state === "loading",
    isFetching: false,
    isSuccess: state === "ready",
    isError: state === "error",
    error: state === "error" ? "데이터를 불러오지 못했습니다." : null,
  };
}

export const inquiry: InquiryView = {
  id: "0195aa00-9999-7999-8999-999999999999",
  organization: "예시식당",
  name: "홍길동",
  phone: "00000000000",
  items: "삼겹살 1.5cm 20kg\n한우 국거리 10kg",
  schedule: "매주 화요일 오전",
  status: "new",
  statusLabel: "새 문의",
  createdLabel: kstCompactDateTime(new Date("2026-10-14T09:00:00+09:00")),
};
const content = sampleContent();
const productNamed = (id: string) =>
  sampleData.products.find((item) => item.id === id)!;
/** 스토리에서만 쓰는 리뷰. 견본 상점과 `seed:catalog` 에는 들어가지 않는다. */
export const reviewExamples: ReviewRow[] = [
  {
    id: "review-1",
    productId: "striploin",
    productName: productNamed("striploin").name,
    author: "예**",
    rating: 5,
    content:
      "스토리북 예시 리뷰입니다. 사진과 두께, 굽기가 함께 나오는 모습을 봅니다.",
    images: [productNamed("striploin").images[0]],
    attributes: [
      { name: "두께", value: "2cm" },
      { name: "굽기", value: "미디엄" },
    ],
    optionLabel: "300g · 2cm",
    dateLabel: "2026. 10. 14.",
    reply: "스토리북 예시 답글입니다.",
    status: "visible",
    statusLabel: "공개",
    featured: true,
  },
  {
    id: "review-2",
    productId: "striploin",
    productName: productNamed("striploin").name,
    author: "시**",
    rating: 4,
    content: "스토리북 예시 리뷰입니다. 사진이 없는 리뷰입니다.",
    images: [],
    attributes: [
      { name: "두께", value: "3cm 넘게" },
      { name: "굽기", value: "레어" },
    ],
    optionLabel: "600g · 3cm",
    dateLabel: "2026. 10. 12.",
    reply: null,
    status: "visible",
    statusLabel: "공개",
    featured: false,
  },
];

/** 견본 상품, 구역, 기획전을 관리자가 모두 등록한 상태로 옮긴 apiMock 데이터. */
export const filledShop = {
  products: sampleData.products.map((item) => ({
    ...item,
    createdLabel: product.createdLabel,
  })),
  categories: sampleData.categories,
  storefront: {
    banners: sampleData.home.banners,
    announcements: content.announcements,
    sections: sampleData.home.sections.map((section) =>
      section.type === "products"
        ? homeSection("products", {
            ...section,
            productIds: section.products.map((item) => item.id),
            limit: 24,
          })
        : homeSection(section.type, {
            title: "title" in section ? section.title : "",
          }),
    ),
  },
  content: {
    ...content,
    events: content.events.map((event) => ({ ...event, id: event.slug })),
    articles: content.articles.map((item) => ({ ...item, id: item.slug })),
    claims: [],
    reviews: [],
  } satisfies MockContent,
};
