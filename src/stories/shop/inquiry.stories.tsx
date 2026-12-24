/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import Inquiry from "@/services/app/page/inquiry";
import { inquiry } from "../mocks/app-api/inquiry";

const meta = {
  id: "shop-inquiry",
  title: "쇼핑몰/대량 주문 문의",
  component: Inquiry,
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: "/inquiry" } },
  },
  tags: ["!autodocs"],
} satisfies Meta<typeof Inquiry>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: "문의 쓰기" };
export const Sent: Story = {
  name: "문의 보냄",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fill = async (name: RegExp, value: string) =>
      userEvent.type(await canvas.findByRole("textbox", { name }), value);
    await fill(/상호나 단체 이름/, "예시식당");
    await fill(/담당자/, "홍길동");
    await fill(/연락처/, "00000000000");
    await fill(/필요한 고기와 양/, "삼겹살 20kg");
    await userEvent.click(canvas.getByRole("button", { name: "문의 남기기" }));
    await expect(await canvas.findByText("문의를 받았어요")).toBeVisible();
    await expect(inquiry.create).toHaveBeenCalledTimes(1);
  },
};
