"use client";
import { ReactFlowProvider } from "@xyflow/react";
import { AppSidebar } from "@/components/AppSidebar/AppSidebar";
import { GraphCanvas } from "@/components/GraphCanvas/GraphCanvas";
import { InputModalProvider } from "@/lib/input-modal-context";
import { GraphProvider } from "@/lib/graph-context";

export default function Home() {
  return (
    <ReactFlowProvider>
      <GraphProvider>
        <InputModalProvider>
          <div className="flex h-screen w-screen">
            <AppSidebar />
            <div className="h-full w-full">
              <GraphCanvas />
            </div>
          </div>
        </InputModalProvider>
      </GraphProvider>
    </ReactFlowProvider>
  );
}
