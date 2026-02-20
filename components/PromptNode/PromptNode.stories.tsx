import type { Meta, StoryObj } from "@storybook/react";
import { ReactFlow, ReactFlowProvider } from "@xyflow/react";
import { PromptNode } from "./PromptNode";
import { InputModalProvider } from "@/lib/input-modal-context";
import { CustomNodeData } from "@/components/CustomNode/CustomNode";

const meta: Meta<typeof PromptNode> = {
  title: "PromptNode",
  component: PromptNode,
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <ReactFlowProvider>
        <InputModalProvider>
          <div className="h-[320px] w-[360px]">
            <ReactFlow
              nodes={[
                {
                  id: "prompt-1",
                  position: { x: 80, y: 40 },
                  data: { label: "Double-click to edit" },
                  type: "prompt",
                },
              ]}
              edges={[]}
              nodeTypes={{
                prompt: (props) => <PromptNode {...(props as unknown as CustomNodeData)} />,
              }}
              fitView
            >
              <Story />
            </ReactFlow>
          </div>
        </InputModalProvider>
      </ReactFlowProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
