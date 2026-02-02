"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Background,
  ReactFlow,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
  Node,
  Connection,
  NodeChange,
  EdgeChange,
  Controls,
  OnConnectEnd,
  Edge,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { getOppositeNodeType, NodeType, wouldCreateCycle } from "@/lib/node";
import { InputNode } from "@/nodes/InputNode";
import { ResponseNode } from "@/nodes/Response";
import { Button } from "./ui/button";
import { calculateColor } from "@/lib/color";
import AiModelSelector from "./ui/selectors/AiModelSelector";
import { Menu } from "lucide-react";
import { listModels } from "@/lib/ollama";
import { useSelectedModel } from "@/hooks/useModelState";
import { useAsync } from "react-use";

let idCounter = 1;
const getId = () => {
  // Prefer secure UUIDs when available (no collisions across reloads/tabs)
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    try {
      return crypto.randomUUID();
    } catch {
      // fallthrough to numeric fallback
    }
  }

  const id = idCounter++;
  // persist next numeric id so it survives reloads
  try {
    localStorage.setItem("nextId", String(idCounter));
  } catch {
    /* ignore */
  }
  return String(id);
};
const nodeOrigin: [number, number] = [0.5, 0];

export const MyReactFlow = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<any, NodeType>>(
    [],
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const { screenToFlowPosition } = useReactFlow();
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedNodes = localStorage.getItem("nodes");
    if (savedNodes && savedNodes.length > 2) {
      const parsed = JSON.parse(savedNodes);
      setNodes(parsed);

      // Ensure the global id counter does not collide with loaded nodes
      const numericIds = parsed
        .map((n: { id?: string }) => parseInt(String(n.id ?? ""), 10))
        .filter((n: number) => !Number.isNaN(n));

      // Prefer persisted next id if available (keeps counter stable across reloads)
      try {
        const savedNext = localStorage.getItem("nextId");
        if (savedNext && !Number.isNaN(parseInt(savedNext, 10))) {
          idCounter = Math.max(idCounter, parseInt(savedNext, 10));
        } else if (numericIds.length > 0) {
          idCounter = Math.max(...numericIds) + 1;
        }
      } catch {
        if (numericIds.length > 0) {
          idCounter = Math.max(...numericIds) + 1;
        }
      }
    } else {
      setNodes([
        {
          id: "0",
          type: "prompt",
          data: { label: "Double-click to enter first prompt" },
          position: { x: 0, y: 50 },
          width: 300,
          height: 200,
          resizing: true,
        },
      ]);
    }

    const savedEdges = localStorage.getItem("edges");
    if (savedEdges && savedEdges.length > 2) {
      setEdges(JSON.parse(savedEdges));
    }

    setLoaded(true);
  }, [setNodes, setEdges]);

  // Save to localStorage whenever nodes or edges change
  useEffect(() => {
    if (loaded) {
      localStorage.setItem("nodes", JSON.stringify(nodes));
    }
  }, [nodes, loaded]);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("edges", JSON.stringify(edges));
    }
  }, [edges, loaded]);

  // Handle direct connections between nodes
  const onConnect = useCallback(
    (params: Connection) => {
      // Check if this connection would create a cycle
      if (params.source && params.target) {
        if (wouldCreateCycle(edges, params.source, params.target)) {
          console.warn("Connection would create a cycle - rejected");
          return;
        }
      }
      setEdges((eds) => addEdge(params, eds));
    },
    [edges, setEdges],
  );

  // Handle dropping edges to create new nodes
  const onConnectEnd: OnConnectEnd = useCallback(
    (event, connectionState) => {
      // If the user dropped over an existing node/handle but it's not a valid connect,
      // don't create a new node (avoids creating overlapping node + extra edge).
      if (!connectionState.isValid) {
        if (connectionState.toNode || connectionState.toHandle) {
          return;
        }

        const nodeId = getId();
        const { clientX, clientY } =
          "changedTouches" in event ? event.changedTouches[0] : event;
        // Determine node type based on source node
        let newNodeType: NodeType = "response"; // default fallback
        if (connectionState.fromNode) {
          // Get the opposite node type
          newNodeType = getOppositeNodeType(
            connectionState.fromNode.type as NodeType,
          );
        }

        // Add the new node
        setNodes((nds) =>
          nds.concat([
            {
              id: nodeId,
              position: screenToFlowPosition({
                x: clientX,
                y: clientY,
              }),
              data: {
                label:
                  newNodeType === "prompt"
                    ? "Double-click to enter prompt"
                    : "Double-click to generate response",
              },
              type: newNodeType,
              origin: nodeOrigin,
              width: 300,
              height: 200,
            },
          ]),
        );

        // Create an edge from the source to the newly created node, but avoid duplicates
        if (connectionState.fromNode) {
          const fromId = connectionState.fromNode.id;
          setEdges((eds) => {
            // don't create duplicates
            if (eds.some((e) => e.source === fromId && e.target === nodeId)) {
              return eds;
            }

            // ensure new connection doesn't create a cycle using the latest edges
            if (wouldCreateCycle(eds, fromId, nodeId)) {
              // remove the newly created node and bail
              setNodes((nds) => nds.filter((n) => n.id !== nodeId));
              console.warn("Connection would create a cycle - rejected");
              return eds;
            }

            return eds.concat({
              id: `${fromId}-${nodeId}`,
              source: fromId,
              target: nodeId,
            });
          });
        }
      }
    },
    [screenToFlowPosition, setEdges, setNodes],
  );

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
        onEdgeClick={(_event, edge) =>
          setEdges((prev) => [...prev.filter((x) => x.id !== edge.id)])
        }
        deleteKeyCode={["Delete", "Backspace"]}
        onNodesDelete={(nodes) => {
          const ids = nodes.map((x) => x.id);
          setNodes((prev) => prev.filter((x) => !ids.includes(x.id)));
          setEdges((prev) =>
            prev.filter(
              (x) => !ids.includes(x.target) && !ids.includes(x.source),
            ),
          );
        }}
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
              onClick={() => {
                setNodes((prev) => [
                  ...prev,
                  {
                    id: getId(),
                    type: "prompt",
                    data: { label: "Double-click to enter prompt" },
                    position: { x: 0, y: 50 },
                    width: 300,
                    height: 200,
                    resizing: true,
                  },
                ]);
              }}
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
