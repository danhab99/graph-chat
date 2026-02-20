"use client";
import { useEffect, useRef } from "react";
import {
  Background,
  Controls,
  EdgeChange,
  NodeChange,
  Panel,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useAsync } from "react-use";
import { Menu } from "lucide-react";

import { calculateColor } from "@/lib/color";
import { useGraph } from "@/lib/graph-context";
import { useSelectedModel } from "@/lib/model-context";
import { listModels } from "@/lib/ollama";
import { Button } from "@/components/ui/button";
import AiModelSelector from "@/components/ui/selectors/AiModelSelector";
import { PromptNode } from "@/components/PromptNode/PromptNode";
import { ResponseNode } from "@/components/ResponseNode/ResponseNode";

export function GraphCanvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const {
    nodes,
    edges,
    ready,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onConnectEnd,
    onEdgeClick,
    onNodesDelete,
    addPromptNode,
    nodeOrigin,
  } = useGraph();

  const models = useAsync(listModels, []);
  const [selectedModel, setSelectedModel] = useSelectedModel();

  useEffect(() => {
    if (models.value && models.value.length > 0 && !selectedModel) {
      setSelectedModel(models.value[0]);
    }
  }, [models.value, selectedModel, setSelectedModel]);

  if (!ready) {
    return <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">Loading graph…</div>;
  }

  return (
    <div ref={reactFlowWrapper} className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange as (changes: NodeChange[]) => void}
        onEdgesChange={onEdgesChange as (changes: EdgeChange[]) => void}
        onConnect={onConnect}
        onConnectEnd={onConnectEnd}
        fitView
        fitViewOptions={{ padding: 2 }}
        nodeOrigin={nodeOrigin}
        onEdgeClick={onEdgeClick}
        deleteKeyCode={["Delete", "Backspace"]}
        onNodesDelete={onNodesDelete}
        nodeTypes={{
          prompt: PromptNode,
          response: ResponseNode,
        }}
        snapToGrid
        snapGrid={[20, 20]}
      >
        <Background gap={[20, 20]} />
        <Controls />
        <Panel>
          <div className="gap-2 rounded-lg bg-gray-50 p-4 shadow-md">
            <div className="mb-2 flex items-center gap-2">
              <button
                className="rounded p-2 transition-colors hover:bg-gray-200"
                onClick={() => {
                  const trigger = document.querySelector('[data-sidebar="trigger"]') as HTMLElement;
                  trigger?.click();
                }}
                title="Toggle sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h4>Controls</h4>
            </div>

            <Button
              className="text-black"
              style={{ backgroundColor: calculateColor(0) }}
              onClick={addPromptNode}
            >
              Add new Prompt Node
            </Button>

            <AiModelSelector
              models={models.value ?? []}
              onChange={setSelectedModel}
              value={selectedModel}
            />
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
}
