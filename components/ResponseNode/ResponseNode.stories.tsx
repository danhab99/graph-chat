import type { Meta, StoryObj } from "@storybook/react";
import { ReactFlow, ReactFlowProvider } from "@xyflow/react";
import { ResponseNode } from "./ResponseNode";
import { CustomNodeData } from "@/components/CustomNode/CustomNode";
import { SelectedModelProvider } from "@/lib/model-context";

// Mock fetch for generateNextMessage so the story stays offline
const mockChatFetch = () => {
  global.fetch = async () =>
    new Response(
      JSON.stringify({ message: { content: "This is a mocked response." } }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
};

const meta: Meta<typeof ResponseNode> = {
  title: "ResponseNode",
  component: ResponseNode,
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => {
      mockChatFetch();
      return (
        <ReactFlowProvider>
          <SelectedModelProvider>
            <div className="h-[320px] w-[360px]">
              <ReactFlow
                nodes={[
                  {
                    id: "response-1",
                    position: { x: 80, y: 40 },
                    data: { label: "Generated response" },
                    type: "response",
                  },
                ]}
                edges={[]}
                nodeTypes={{
                  response: (props) => <ResponseNode {...(props as unknown as CustomNodeData)} />,
                }}
                fitView
              >
                <Story />
              </ReactFlow>
            </div>
          </SelectedModelProvider>
        </ReactFlowProvider>
      );
    },
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
