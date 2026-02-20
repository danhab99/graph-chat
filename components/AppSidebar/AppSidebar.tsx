"use client";
import { useMemo } from "react";
import { PenSquare, MessageSquare, X } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { calculateColor } from "@/lib/color";
import { useChatActions, useChatState } from "@/lib/chat-context";

export function AppSidebar() {
  const { chatList, selectedChatId, ready } = useChatState();
  const { createChat, selectChat, deleteChat, renameChat } = useChatActions();

  const chats = useMemo(() => chatList, [chatList]);

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <SidebarTrigger data-sidebar="trigger" />
        </div>
        <Button
          onClick={() => createChat()}
          className="w-full justify-start gap-2 font-medium text-black"
          style={{ backgroundColor: calculateColor(1) }}
          disabled={!ready}
        >
          <PenSquare className="h-4 w-4" />
          New Chat
        </Button>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <div className="space-y-1">
            {!ready && (
              <div className="text-xs text-gray-500">Loading chats…</div>
            )}
            {chats.map((chat) => {
              const isSelected = chat.id === selectedChatId;
              return (
                <button
                  key={chat.id}
                  onClick={() => selectChat(chat.id)}
                  className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors"
                  style={{
                    backgroundColor: isSelected ? calculateColor(0) : "rgb(229 231 235)",
                    color: isSelected ? "#000" : "#374151",
                  }}
                  disabled={!ready}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    const nextTitle = prompt("Rename chat", chat.title);
                    if (nextTitle && nextTitle.trim().length > 0) {
                      renameChat(chat.id, nextTitle.trim());
                    }
                  }}
                >
                  <MessageSquare className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate text-sm flex-1 text-left">{chat.title}</span>
                  <span className="flex-shrink-0">
                    <button
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-gray-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteChat(chat.id);
                      }}
                      disabled={!ready}
                      title="Delete chat"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </span>
                </button>
              );
            })}
          </div>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="text-xs text-gray-500">
          {chats.length} chat{chats.length !== 1 ? "s" : ""}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
