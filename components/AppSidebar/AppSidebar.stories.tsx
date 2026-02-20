import type { Meta, StoryObj } from "@storybook/react";
import { AppSidebar } from "./AppSidebar";
import { ChatProvider } from "@/lib/chat-context";
import { SelectedModelProvider } from "@/lib/model-context";
import { SidebarProvider } from "@/components/ui/sidebar";

const meta: Meta<typeof AppSidebar> = {
  title: "AppSidebar",
  component: AppSidebar,
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <SidebarProvider>
        <SelectedModelProvider>
          <ChatProvider>
            <div className="h-screen w-[320px] border-r bg-white">
              <Story />
            </div>
          </ChatProvider>
        </SelectedModelProvider>
      </SidebarProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
