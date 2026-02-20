import { CustomNode, CustomNodeData } from "@/components/CustomNode/CustomNode";
import { useInputModal } from "@/lib/input-modal-context";
import { NodeProps } from "@xyflow/react";

export function PromptNode(props: NodeProps<CustomNodeData>) {
  const { requestEdit } = useInputModal();

  return (
    <CustomNode
      {...props}
      label="prompt"
      controls={{
        edit: () => {
          requestEdit(props.id);
        },
      }}
      onDoubleClick={() => {
        requestEdit(props.id);
      }}
      colorIndex={0}
    />
  );
}
