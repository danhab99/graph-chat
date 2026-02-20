import type { Meta, StoryObj } from "@storybook/react";
import { ReactFlowProvider } from "@xyflow/react";
import { GraphCanvas } from "./GraphCanvas";
import { GraphProvider } from "@/lib/graph-context";
import { ChatProvider } from "@/lib/chat-context";
import { SelectedModelProvider } from "@/lib/model-context";

// Mock fetch for models to keep story offline-friendly
const mockModels = () => {
  global.fetch = async () =>
    new Response(JSON.stringify({ models: [{ name: "mock-model" }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
};

const meta: Meta<typeof GraphCanvas> = {
  title: "GraphCanvas",
  component: GraphCanvas,
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => {
      mockModels();
      return (
        <ReactFlowProvider>
          <SelectedModelProvider>
            <ChatProvider>
              <GraphProvider>
                <div className="h-[720px] w-full">
                  <Story />
                </div>
              </GraphProvider>
            </ChatProvider>
          </SelectedModelProvider>
        </ReactFlowProvider>
      );
    },
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
