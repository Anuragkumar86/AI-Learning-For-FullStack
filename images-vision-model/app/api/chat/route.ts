import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  streamText,
  type UIMessage,
} from "ai";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveConversationMessages } from "@/lib/chat";
import { headers } from "next/headers";

export async function POST(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    id: string;
    messages: UIMessage[];
  };

  if (!body.id) {
    return Response.json({ error: "chatId is required" }, { status: 400 });
  }

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: body.id,
      userId: session.user.id,
    },
    select: {
      id: true,
    },
  });

  if (!conversation) {
    return Response.json({ error: "Conversation not found" }, { status: 404 });
  }

  const result = streamText({
    model: google("gemini-2.5-flash"),
    messages: await convertToModelMessages(body.messages),
  });

  void result.consumeStream();

  return result.toUIMessageStreamResponse({
    originalMessages: body.messages,
    onFinish: ({ messages }) => {
      void saveConversationMessages({
        conversationId: body.id,
        userId: session.user.id,
        messages,
      });
    },
  });
}