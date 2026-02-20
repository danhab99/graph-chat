import type { Meta, StoryObj } from "@storybook/react";
import { ReactFlow, ReactFlowProvider } from "@xyflow/react";
import { CustomNode, CustomNodeData } from "./CustomNode";

const meta: Meta<typeof CustomNode> = {
  title: "CustomNode",
  component: CustomNode,
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <ReactFlowProvider>
        <div className="h-[320px] w-[360px]">
          <ReactFlow
            nodes={[
              {
                id: "1",
                position: { x: 80, y: 40 },
                data: { label: "Sample content" },
                type: "custom",
              },
            ]}
            edges={[]}
            nodeTypes={{ custom: (props) => (
              <CustomNode
                {...(props as unknown as CustomNodeData)}
                label="prompt"
                colorIndex={0}
              />
            ) }}
            fitView
          >
            <Story />
          </ReactFlow>
        </div>
      </ReactFlowProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
