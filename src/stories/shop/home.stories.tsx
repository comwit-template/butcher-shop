/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import Home from "@/services/app/page/home";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { emptyStorefront, homeSection } from "@/lib/storefront";
import { storefront } from "../mocks/app-api/storefront";
import { filledShop, product, reviewExamples } from "../fixtures";
const meta = {
  title: "쇼핑몰/홈",
  parameters: { nextjs: { navigation: { pathname: "/" } } },
  render: () => (
    <TopLevelLayout>
      <Home />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const FullHome: Story = {
  name: "진열을 모두 채운 홈",
  parameters: {
    apiMock: { data: filledShop },
  },
};
export const ProductsOnly: Story = { name: "배너 없음 · 실제 상품" };
export const ManagedCollection: Story = {
  name: "관리자 진열",
  parameters: {
    apiMock: {
      data: {
        storefront: {
          ...emptyStorefront(),
          collections: [
            { title: "관리자가 등록한 진열", productIds: [product.id] },
          ],
        },
      },
    },
  },
};
/** 순서를 바꾸고, 끄고, 대표 리뷰를 건 홈. */
export const ArrangedSections: Story = {
  name: "관리자가 정한 홈 구성",
  parameters: {
    apiMock: {
      data: {
        ...filledShop,
        storefront: {
          ...filledShop.storefront,
          sections: [
            homeSection("events", { title: "이번 주 기획전" }),
            homeSection("products", {
              title: "새로 들어온 고기",
              source: "new",
            }),
            homeSection("reviews"),
            homeSection("articles", { enabled: false }),
          ],
        },
        content: { ...filledShop.content, reviews: reviewExamples },
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByRole("heading", { name: "이번 주 기획전" });
    const titles = canvas
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent)
      .slice(0, 3);
    await expect(titles).toEqual([
      "이번 주 기획전",
      "새로 들어온 고기",
      "먹어 본 이야기",
    ]);
  },
};
/** 홈 정보 요청이 실패해도 머리글은 남고, 본문에서 다시 부를 수 있다. */
export const Failed: Story = {
  name: "홈 정보를 받지 못함",
  parameters: { apiMock: { data: filledShop } },
  beforeEach: () => {
    storefront.find.mockRejectedValue(new Error("홈 정보를 받지 못한 예시"));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByText("홈을 불러오지 못했어요."),
    ).toBeVisible();
    const menu = canvas.getByRole("navigation", { name: "쇼핑 메뉴" });
    await expect(
      within(menu).getByRole("link", { name: "전체 상품" }),
    ).toBeInTheDocument();
    await expect(
      within(menu).queryByRole("link", { name: "기획전" }),
    ).toBeNull();
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
export const Loading: Story = {
  name: "불러오는 중",
  parameters: { apiMock: { mode: "loading" } },
};

function exampleBanner(alt: string, color: string, href: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400"><rect width="1200" height="400" fill="${color}"/><text x="600" y="225" fill="white" text-anchor="middle" font-size="72">${alt}</text></svg>`;
  return {
    alt,
    href,
    enabled: true,
    image: {
      url: "data:image/svg+xml," + encodeURIComponent(svg),
      width: 1200,
      height: 400,
    },
  };
}
export const ManagedBanners: Story = {
  name: "관리자 배너 순서와 노출",
  parameters: {
    apiMock: {
      data: {
        storefront: {
          ...emptyStorefront(),
          banners: [
            exampleBanner("첫 배너", "#354a63", "/products"),
            {
              ...exampleBanner("비공개 배너", "#323232", "/products"),
              enabled: false,
            },
            exampleBanner("두 번째 배너", "#455749", "/products/" + product.id),
          ],
        },
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByAltText("첫 배너")).toBeVisible();
    await expect(canvas.queryByAltText("비공개 배너")).toBeNull();
    await expect(
      canvas.getByRole("link", { name: "두 번째 배너" }),
    ).toHaveAttribute("href", "/products/" + product.id);
  },
};
