/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import InquiriesPage from "@/services/admin/page/inquiries";
import { adminRoutes } from "@/lib/admin-routes";
import { adminPageDecorators, adminPageParameters } from "./preview";

const meta = {
  id: "admin-inquiries",
  title: "어드민/대량 주문 문의",
  component: InquiriesPage,
  decorators: adminPageDecorators,
  parameters: { ...adminPageParameters(adminRoutes.inquiries) },
  tags: ["!autodocs"],
} satisfies Meta<typeof InquiriesPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "목록" };
export const Empty: Story = {
  name: "빈 화면",
  parameters: { apiMock: { mode: "empty" } },
};
export const Loading: Story = {
  name: "로딩",
  parameters: { apiMock: { mode: "loading" } },
};
export const Error: Story = {
  name: "오류",
  parameters: { apiMock: { mode: "error" } },
};
