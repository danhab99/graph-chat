"use client";
import { createContext, useContext, useMemo, useState } from "react";

type SelectedModelContextValue = {
  selectedModel: string;
  setSelectedModel: (value: string) => void;
};

const SelectedModelContext = createContext<SelectedModelContextValue | null>(null);

export function SelectedModelProvider({ children }: { children: React.ReactNode }) {
  const [selectedModel, setSelectedModel] = useState("");

  const value = useMemo(
    () => ({ selectedModel, setSelectedModel }),
    [selectedModel],
  );

  return (
    <SelectedModelContext.Provider value={value}>
      {children}
    </SelectedModelContext.Provider>
  );
}

export function useSelectedModel() {
  const context = useContext(SelectedModelContext);
  if (!context) {
    throw new Error("useSelectedModel must be used within a SelectedModelProvider");
  }
  return [context.selectedModel, context.setSelectedModel] as const;
}
