"use client";
import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { PenSquare, MessageSquare } from "lucide-react";
import { calculateColor } from "@/lib/color";

interface Chat {
  id: string;
  title: string;
}

export function AppSidebar() {
  const [chats, setChats] = useState<Chat[]>([
    { id: "1", title: "New Chat 1" },
    { id: "2", title: "New Chat 2" },
  ]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>("1");

  const addNewChat = () => {
    const newId = crypto.randomUUID();
    const newChat: Chat = {
      id: newId,
      title: `New Chat ${chats.length + 1}`,
    };
    setChats((prev) => [newChat, ...prev]);
    setSelectedChatId(newId);
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center justify-between mb-2">
          <SidebarTrigger data-sidebar="trigger" />
        </div>
        <Button
          onClick={addNewChat}
          className="w-full justify-start gap-2 text-black font-medium"
          style={{ backgroundColor: calculateColor(1) }}
        >
          <PenSquare className="w-4 h-4" />
          New Chat
        </Button>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <div className="space-y-1">
            {chats.map((chat) => {
              const isSelected = chat.id === selectedChatId;
              return (
                <button
                  key={chat.id}
                  onClick={() => setSelectedChatId(chat.id)}
                  className="w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? calculateColor(0)
                      : "rgb(229 231 235)",
                    color: isSelected ? "#000" : "#374151",
                  }}
                >
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate text-sm">{chat.title}</span>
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
