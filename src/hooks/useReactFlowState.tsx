"use client";
import { useReducer, useEffect, useMemo } from "react";
import {
  addEdge as reactFlowAddEdge,
  useReactFlow,
  Node,
  Connection,
  OnConnectEnd,
  Edge,
  NodeChange,
  EdgeChange,
  applyNodeChanges,
  applyEdgeChanges,
} from "@xyflow/react";
import { getOppositeNodeType, NodeType, wouldCreateCycle } from "@/lib/node";

let idCounter = 1;
const getId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    try {
      return crypto.randomUUID();
    } catch {
      // fallthrough
    }
  }
  const id = idCounter++;
  try {
    localStorage.setItem("nextId", String(idCounter));
  } catch {
    /* ignore */
  }
  return String(id);
};

const nodeOrigin: [number, number] = [0.5, 0];

interface FlowState {
  nodes: Node[];
  edges: Edge[];
  loaded: boolean;
}

type FlowAction =
  | { type: "INITIALIZE"; nodes: Node[]; edges: Edge[] }
  | { type: "LOAD_CHAT"; nodes: Node[]; edges: Edge[] }
  | { type: "APPLY_NODE_CHANGES"; changes: NodeChange[] }
  | { type: "APPLY_EDGE_CHANGES"; changes: EdgeChange[] }
  | { type: "ADD_EDGE"; connection: Connection }
  | { type: "ADD_NODE"; node: Node }
  | { type: "ADD_NODE_WITH_EDGE"; node: Node; edge: Edge }
  | { type: "DELETE_EDGE"; edgeId: string }
  | { type: "DELETE_NODES"; nodeIds: string[] };

function flowReducer(state: FlowState, action: FlowAction): FlowState {
  switch (action.type) {
    case "INITIALIZE": {
      const numericIds = action.nodes
        .map((n) => parseInt(String(n.id ?? ""), 10))
        .filter((n) => !Number.isNaN(n));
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
      return { nodes: action.nodes, edges: action.edges, loaded: true };
    }

    case "LOAD_CHAT":
      return { ...state, nodes: action.nodes, edges: action.edges };

    case "APPLY_NODE_CHANGES":
      return { ...state, nodes: applyNodeChanges(action.changes, state.nodes) };

    case "APPLY_EDGE_CHANGES":
      return { ...state, edges: applyEdgeChanges(action.changes, state.edges) };

    case "ADD_EDGE": {
      const { source, target } = action.connection;
      if (source && target && wouldCreateCycle(state.edges, source, target)) {
        console.warn("Connection would create a cycle - rejected");
        return state;
      }
      return { ...state, edges: reactFlowAddEdge(action.connection, state.edges) };
    }

    case "ADD_NODE":
      return { ...state, nodes: [...state.nodes, action.node] };

    case "ADD_NODE_WITH_EDGE": {
      const newEdges = [...state.edges];
      if (newEdges.some((e) => e.source === action.edge.source && e.target === action.edge.target)) {
        return { ...state, nodes: [...state.nodes, action.node] };
      }
      if (wouldCreateCycle(state.edges, action.edge.source, action.edge.target)) {
        console.warn("Connection would create a cycle - rejected");
        return state;
      }
      newEdges.push(action.edge);
      return { ...state, nodes: [...state.nodes, action.node], edges: newEdges };
    }

    case "DELETE_EDGE":
      return { ...state, edges: state.edges.filter((e) => e.id !== action.edgeId) };

    case "DELETE_NODES": {
      return {
        ...state,
        nodes: state.nodes.filter((n) => !action.nodeIds.includes(n.id)),
        edges: state.edges.filter((e) => !action.nodeIds.includes(e.source) && !action.nodeIds.includes(e.target)),
      };
    }

    default:
      return state;
  }
}

export function useReactFlowState() {
  const [state, dispatch] = useReducer(flowReducer, { nodes: [], edges: [], loaded: false });
  const { screenToFlowPosition } = useReactFlow();

  useEffect(() => {
    if (!state.loaded) {
      const savedNodes = localStorage.getItem("nodes");
      const savedEdges = localStorage.getItem("edges");
      const nodes = savedNodes && savedNodes.length > 2 ? JSON.parse(savedNodes) : [{
        id: "0", type: "prompt", data: { label: "Double-click to enter first prompt" },
        position: { x: 0, y: 50 }, width: 300, height: 200, resizing: true,
      }];
      const edges = savedEdges && savedEdges.length > 2 ? JSON.parse(savedEdges) : [];
      dispatch({ type: "INITIALIZE", nodes, edges });
    } else {
      localStorage.setItem("nodes", JSON.stringify(state.nodes));
      localStorage.setItem("edges", JSON.stringify(state.edges));
    }
  }, [state.nodes, state.edges, state.loaded]);

  const handlers = useMemo(() => ({
    onNodesChange: (changes: NodeChange[]) => dispatch({ type: "APPLY_NODE_CHANGES", changes }),
    onEdgesChange: (changes: EdgeChange[]) => dispatch({ type: "APPLY_EDGE_CHANGES", changes }),
    onConnect: (connection: Connection) => dispatch({ type: "ADD_EDGE", connection }),
    onConnectEnd: ((event, connectionState) => {
      if (!connectionState.isValid && !connectionState.toNode && !connectionState.toHandle) {
        const nodeId = getId();
        const { clientX, clientY } = "changedTouches" in event ? event.changedTouches[0] : event;
        const newNodeType: NodeType = connectionState.fromNode
          ? getOppositeNodeType(connectionState.fromNode.type as NodeType) : "response";
        const node: Node = {
          id: nodeId, position: screenToFlowPosition({ x: clientX, y: clientY }),
          data: { label: newNodeType === "prompt" ? "Double-click to enter prompt" : "Double-click to generate response" },
          type: newNodeType, origin: nodeOrigin, width: 300, height: 200,
        };
        if (connectionState.fromNode) {
          dispatch({ type: "ADD_NODE_WITH_EDGE", node, edge: {
            id: `${connectionState.fromNode.id}-${nodeId}`,
            source: connectionState.fromNode.id, target: nodeId,
          }});
        } else {
          dispatch({ type: "ADD_NODE", node });
        }
      }
    }) as OnConnectEnd,
    onEdgeClick: (_: React.MouseEvent, edge: Edge) => dispatch({ type: "DELETE_EDGE", edgeId: edge.id }),
    onNodesDelete: (nodes: Node[]) => dispatch({ type: "DELETE_NODES", nodeIds: nodes.map((n) => n.id) }),
    addPromptNode: () => dispatch({ type: "ADD_NODE", node: {
      id: getId(), type: "prompt", data: { label: "Double-click to enter prompt" },
      position: { x: 0, y: 50 }, width: 300, height: 200, resizing: true,
    }}),
    loadChat: (nodes: Node[], edges: Edge[]) => dispatch({ type: "LOAD_CHAT", nodes, edges }),
  }), [screenToFlowPosition]);

  return { nodes: state.nodes, edges: state.edges, ...handlers, nodeOrigin };
}
