"use client";
import React, { useEffect, useRef } from "react";
import {
  Background,
  ReactFlow,
  NodeChange,
  EdgeChange,
  Controls,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { InputNode } from "@/nodes/InputNode";
import { ResponseNode } from "@/nodes/Response";
import { Button } from "./ui/button";
import { calculateColor } from "@/lib/color";
import AiModelSelector from "./ui/selectors/AiModelSelector";
import { Menu } from "lucide-react";
import { listModels } from "@/lib/ollama";
import { useSelectedModel } from "@/hooks/useModelState";
import { useAsync } from "react-use";
import { useReactFlowState } from "@/hooks/useReactFlowState";

export const MyReactFlow = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onConnectEnd,
    onEdgeClick,
    onNodesDelete,
    addPromptNode,
    nodeOrigin,
  } = useReactFlowState();

  const models = useAsync(listModels, []);
  const [selectedModel, setSelectedModel] = useSelectedModel();
  useEffect(() => {
    if (models.value && models.value.length > 0) {
      setSelectedModel(models.value[0]);
    }
  }, [models, setSelectedModel]);

  return (
    <div ref={reactFlowWrapper} className="w-full h-full">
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
          prompt: InputNode,
          response: ResponseNode,
        }}
        snapToGrid
        snapGrid={[20, 20]}
      >
        <Background gap={[20, 20]} />
        <Controls />
        <Panel>
          <div className="flex-col p-4 rounded-lg shadow-md bg-gray-50 gap-2">
            <div className="flex items-center gap-2 mb-2">
              <button
                className="p-2 rounded hover:bg-gray-200 transition-colors"
                onClick={() => {
                  const trigger = document.querySelector('[data-sidebar="trigger"]') as HTMLElement;
                  trigger?.click();
                }}
                title="Toggle sidebar"
              >
                <Menu className="w-5 h-5" />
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
};
