"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewChatButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleNewChat = async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/conversations", {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error("Failed to create conversation");
      }

      const data = await res.json();
      router.push(`/dashboard?conversationId=${data.conversation.id}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={handleNewChat} disabled={loading}>
      {loading ? "Creating..." : "New Chat"}
    </button>
  );
}