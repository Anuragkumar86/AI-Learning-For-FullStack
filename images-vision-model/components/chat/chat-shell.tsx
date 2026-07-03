"use client";

import ChatSidebar from "./chat-sidebar";
import ChatPanel from "./chat-panel";
import type { UIMessage } from "@ai-sdk/react";

type ConversationSummary = {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
};

export default function ChatShell({
  userName,
  conversations,
  activeConversationId,
  initialMessages,
}: {
  userName: string;
  conversations: ConversationSummary[];
  activeConversationId: string | null;
  initialMessages: UIMessage[];
}) {
  return (
    <main style={{ display: "flex", minHeight: "100vh" }}>
      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
      />

      <div style={{ flex: 1 }}>
        <header style={{ padding: 20, borderBottom: "1px solid #ddd" }}>
          <h1>Welcome, {userName}</h1>
        </header>

        <ChatPanel
          conversationId={activeConversationId}
          initialMessages={initialMessages}
        />
      </div>
    </main>
  );
}