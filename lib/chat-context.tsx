"use client";
import { Edge, Node } from "@xyflow/react";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";

export type ChatGraph = {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
};

export type ChatState = {
  chats: Record<string, ChatGraph>;
  selectedChatId: string | null;
};

type Action =
  | { type: "HYDRATE"; payload: ChatState }
  | { type: "ENSURE_DEFAULT" }
  | { type: "CREATE_CHAT"; title?: string }
  | { type: "SELECT_CHAT"; chatId: string }
  | { type: "DELETE_CHAT"; chatId: string }
  | { type: "RENAME_CHAT"; chatId: string; title: string }
  | { type: "UPDATE_GRAPH"; chatId: string; nodes: Node[]; edges: Edge[] };

const STORAGE_KEY = "dialog-graph/chats";

const defaultPromptNode = (): Node => ({
  id: "0",
  type: "prompt",
  data: { label: "Double-click to enter first prompt" },
  position: { x: 0, y: 50 },
  width: 300,
  height: 200,
  resizing: true,
  origin: [0.5, 0],
});

const createChat = (title?: string): ChatGraph => {
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `chat-${Date.now()}`;
  return {
    id,
    title: title ?? "New Chat",
    nodes: [defaultPromptNode()],
    edges: [],
  };
};

const ensureSelection = (state: ChatState): ChatState => {
  const chatIds = Object.keys(state.chats);
  if (chatIds.length === 0) {
    return state;
  }
  const selected = state.selectedChatId && state.chats[state.selectedChatId]
    ? state.selectedChatId
    : chatIds[0];
  return { ...state, selectedChatId: selected };
};

function chatReducer(state: ChatState, action: Action): ChatState {
  switch (action.type) {
    case "HYDRATE": {
      return ensureSelection(action.payload);
    }

    case "ENSURE_DEFAULT": {
      if (Object.keys(state.chats).length > 0) {
        return ensureSelection(state);
      }
      const chat = createChat("New Chat 1");
      return { chats: { [chat.id]: chat }, selectedChatId: chat.id };
    }

    case "CREATE_CHAT": {
      const chatCount = Object.keys(state.chats).length;
      const chat = createChat(action.title ?? `New Chat ${chatCount + 1}`);
      return {
        chats: { ...state.chats, [chat.id]: chat },
        selectedChatId: chat.id,
      };
    }

    case "SELECT_CHAT": {
      if (!state.chats[action.chatId]) return state;
      return { ...state, selectedChatId: action.chatId };
    }

    case "DELETE_CHAT": {
      if (!state.chats[action.chatId]) return state;
      const updated = { ...state.chats };
      delete updated[action.chatId];
      const remainingIds = Object.keys(updated);
      return {
        chats: updated,
        selectedChatId: remainingIds[0] ?? null,
      };
    }

    case "RENAME_CHAT": {
      const chat = state.chats[action.chatId];
      if (!chat) return state;
      return {
        ...state,
        chats: {
          ...state.chats,
          [action.chatId]: { ...chat, title: action.title },
        },
      };
    }

    case "UPDATE_GRAPH": {
      const chat = state.chats[action.chatId];
      if (!chat) return state;
      return {
        ...state,
        chats: {
          ...state.chats,
          [action.chatId]: { ...chat, nodes: action.nodes, edges: action.edges },
        },
      };
    }

    default:
      return state;
  }
}

type ChatContextValue = {
  state: ChatState;
  dispatch: React.Dispatch<Action>;
  ready: boolean;
};

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(chatReducer, {
    chats: {},
    selectedChatId: null,
  });
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatState;
        dispatch({ type: "HYDRATE", payload: parsed });
      }
    } catch (error) {
      console.error("Failed to hydrate chats", error);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Ensure we always have at least one chat after hydration
  useEffect(() => {
    if (hydrated) {
      dispatch({ type: "ENSURE_DEFAULT" });
    }
  }, [hydrated]);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error("Failed to persist chats", error);
    }
  }, [state, hydrated]);

  const value = useMemo(
    () => ({ state: ensureSelection(state), dispatch, ready: hydrated }),
    [state, hydrated],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return ctx;
}

export function useChatState() {
  const { state, ready } = useChatContext();
  const chatList = Object.values(state.chats);
  const selectedChat =
    state.selectedChatId && state.chats[state.selectedChatId]
      ? state.chats[state.selectedChatId]
      : null;

  return {
    chatList,
    chatMap: state.chats,
    selectedChat,
    selectedChatId: state.selectedChatId,
    ready,
  };
}

export function useChatActions() {
  const { dispatch } = useChatContext();
  return useMemo(
    () => ({
      createChat: (title?: string) => dispatch({ type: "CREATE_CHAT", title }),
      selectChat: (chatId: string) => dispatch({ type: "SELECT_CHAT", chatId }),
      deleteChat: (chatId: string) => dispatch({ type: "DELETE_CHAT", chatId }),
      renameChat: (chatId: string, title: string) => dispatch({ type: "RENAME_CHAT", chatId, title }),
      updateGraph: (chatId: string, nodes: Node[], edges: Edge[]) =>
        dispatch({ type: "UPDATE_GRAPH", chatId, nodes, edges }),
    }),
    [dispatch],
  );
}

export function useChatReady() {
  const { ready } = useChatContext();
  return ready;
}
