"use client";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { useGraph } from "./graph-context";

type InputModalContextValue = {
  requestEdit: (nodeId: string) => Promise<string>;
};

const InputModalContext = createContext<InputModalContextValue | null>(null);

export function useInputModal() {
  const context = useContext(InputModalContext);
  if (!context) {
    throw new Error("useInputModal must be used within an InputModalProvider");
  }
  return context;
}

export function InputModalProvider(props: React.PropsWithChildren<unknown>) {
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const { setNodes, nodes } = useGraph();

  const resolveFunc = useRef<(value: string | PromiseLike<string>) => void>(() => {});

  const cancelEdit = useCallback(() => {
    resolveFunc.current("");
    setEditingNodeId(null);
    setEditText("");
  }, []);

  const saveEdit = useCallback(() => {
    if (editingNodeId) {
      setNodes((prev) =>
        prev.map((node) =>
          node.id === editingNodeId
            ? { ...node, data: { ...node.data, label: editText } }
            : node,
        ),
      );
      resolveFunc.current?.(editText);
      setEditingNodeId(null);
      setEditText("");
    }
  }, [editText, editingNodeId, setNodes]);

  const requestEdit = useCallback(
    (nodeId: string) =>
      new Promise<string>((resolve) => {
        setEditingNodeId(nodeId);
        const existing = nodes.find((node) => node.id === nodeId);
        setEditText((existing?.data?.label as string) ?? "");
        resolveFunc.current = resolve;
      }),
    [nodes],
  );

  const value = useMemo(() => ({ requestEdit }), [requestEdit]);

  return (
    <InputModalContext.Provider value={value}>
      {editingNodeId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-96 rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Edit Prompt</h3>
            <textarea
              className="h-32 w-full resize-none rounded-md border border-gray-300 p-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              placeholder="Enter your prompt text here..."
            />
            <div className="mt-4 flex justify-end space-x-3 text-sm">
              <button
                className="rounded-md px-4 py-2 text-gray-600 transition-colors hover:text-gray-800"
                onClick={cancelEdit}
              >
                Cancel
              </button>
              <button
                className="rounded-md bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600"
                onClick={saveEdit}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      {props.children}
    </InputModalContext.Provider>
  );
}
