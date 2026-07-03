"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import NewChatButton from "./new-chat-button";
import SignOutButton from "@/components/auth/sign-out-button";

type ConversationSummary = {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
};

export default function ChatSidebar({
  conversations,
  activeConversationId,
}: {
  conversations: ConversationSummary[];
  activeConversationId: string | null;
}) {
  const router = useRouter();

  const handleDelete = async (conversationId: string) => {
    const res = await fetch(`/api/conversations/${conversationId}`, {
      method: "DELETE",
    });

    if (!res.ok) return;

    if (activeConversationId === conversationId) {
      router.push("/dashboard");
    }

    router.refresh();
  };

  return (
    <aside style={{ width: 280, borderRight: "1px solid #ddd", padding: 16 }}>
      <div style={{ display: "grid", gap: 12 }}>
        <NewChatButton />
        <SignOutButton />
      </div>

      <div style={{ marginTop: 20 }}>
        <h2>Conversations</h2>

        <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
          {conversations.map((conversation) => {
            const isActive = conversation.id === activeConversationId;

            return (
              <div
                key={conversation.id}
                style={{
                  padding: 10,
                  border: "1px solid #ddd",
                  borderRadius: 8,
                  background: isActive ? "#f2f2f2" : "white",
                }}
              >
                <Link href={`/dashboard?conversationId=${conversation.id}`}>
                  {conversation.title}
                </Link>

                <button
                  style={{ marginLeft: 12 }}
                  onClick={() => handleDelete(conversation.id)}
                >
                  Delete
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}