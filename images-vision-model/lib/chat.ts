import type { Conversation, Message, Prisma } from "../generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { UIMessage } from "ai";

export type ConversationSummary = {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
};

export type ConversationWithMessages = ConversationSummary & {
  messages: UIMessage[];
};

function textFromUIMessage(message: UIMessage) {
  return message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join(" ")
    .trim();
}

function titleFromText(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "New chat";
  return clean.length > 48 ? `${clean.slice(0, 48).trim()}...` : clean;
}

export function dbMessageToUIMessage(message: Message): UIMessage {
  const parts =
    (message.parts as UIMessage["parts"] | null) ?? [
      { type: "text", text: message.content },
    ];

  return {
    id: message.id,
    role: message.role as UIMessage["role"],
    parts,
    createdAt: message.createdAt,
  } as UIMessage;
}

export async function getUserConversations(userId: string) {
  return prisma.conversation.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function getConversationById(userId: string, conversationId: string) {
  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      userId,
    },
    include: {
      messages: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  if (!conversation) return null;

  return {
    id: conversation.id,
    title: conversation.title,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
    messages: conversation.messages.map(dbMessageToUIMessage),
  } satisfies ConversationWithMessages;
}

export async function createConversation(userId: string, title = "New chat") {
  return prisma.conversation.create({
    data: {
      userId,
      title,
    },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function deleteConversation(userId: string, conversationId: string) {
  const result = await prisma.conversation.deleteMany({
    where: {
      id: conversationId,
      userId,
    },
  });

  return result.count > 0;
}

export async function saveConversationMessages({
  conversationId,
  userId,
  messages,
}: {
  conversationId: string;
  userId: string;
  messages: UIMessage[];
}) {
  const dbMessages = messages.map((message) => ({
    id: message.id,
    conversationId,
    role: message.role,
    content: textFromUIMessage(message),
    parts: message.parts as Prisma.InputJsonValue,
  }));

  await prisma.$transaction(async (tx) => {
    await tx.message.deleteMany({
      where: { conversationId },
    });

    await tx.message.createMany({
      data: dbMessages,
    });

    const firstUserMessage = messages.find((m) => m.role === "user");
    const titleSource = firstUserMessage ? textFromUIMessage(firstUserMessage) : "";

    if (titleSource) {
      const conversation = await tx.conversation.findFirst({
        where: { id: conversationId, userId },
        select: { title: true },
      });

      if (conversation && conversation.title === "New chat") {
        await tx.conversation.update({
          where: { id: conversationId },
          data: { title: titleSource.slice(0, 48) },
        });
      }
    }
  });
}