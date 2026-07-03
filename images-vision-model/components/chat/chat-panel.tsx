"use client";

import { DefaultChatTransport } from "ai";
import { useChat, type UIMessage } from "@ai-sdk/react";
import { useRef, useState } from "react";

export default function ChatPanel({
  conversationId,
  initialMessages,
}: {
  conversationId: string | null;
  initialMessages: UIMessage[];
}) {
  const [input, setInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { messages, sendMessage, status } = useChat({
    id: conversationId ?? undefined,
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });

  const handleFileChange = () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!conversationId) return;
    if (!input.trim() && !fileInputRef.current?.files?.length) return;

    await sendMessage({
      text: input,
      files: fileInputRef.current?.files,
    });

    setInput("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setPreviewUrl(null);
  };

  return (
    <section style={{ flex: 1, padding: 24, display: "grid", gap: 16 }}>
      <div style={{ minHeight: 420, display: "grid", gap: 12 }}>
        {messages.map((message) => (
          <div
            key={message.id}
            style={{
              padding: 12,
              border: "1px solid #ddd",
              borderRadius: 10,
            }}
          >
            <strong>{message.role === "user" ? "You" : "Gemini"}</strong>

            <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
              {message.parts.map((part, index) => {
                if (part.type === "text") {
                  return (
                    <p key={index} style={{ whiteSpace: "pre-wrap" }}>
                      {part.text}
                    </p>
                  );
                }

                if (part.type === "file" && part.mediaType?.startsWith("image/")) {
                  const src = (part as any).url ?? (part as any).data;
                  return (
                    <img
                      key={index}
                      src={src}
                      alt="Uploaded image"
                      style={{ maxWidth: 320, borderRadius: 8 }}
                    />
                  );
                }

                return null;
              })}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={!conversationId || status === "streaming"}
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={!conversationId || status === "streaming"}
        />

        {previewUrl && (
          <img
            src={previewUrl}
            alt="Preview"
            style={{ maxWidth: 220, borderRadius: 8 }}
          />
        )}

        <button type="submit" disabled={!conversationId || status === "streaming"}>
          {status === "streaming" ? "Thinking..." : "Send"}
        </button>
      </form>
    </section>
  );
}