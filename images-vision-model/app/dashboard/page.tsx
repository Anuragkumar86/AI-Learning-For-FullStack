import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  getConversationById,
  getUserConversations,
} from "@/lib/chat";
import ChatShell from "@/components/chat/chat-shell";

export default async function DashboardPage({searchParams, }: {searchParams: Promise<{
    conversationId?: string;
  }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const conversations = await getUserConversations(session.user.id);

  const params = await searchParams;
  const requestedConversationId  = params?.conversationId ?? null;
  let activeConversationId =
    requestedConversationId ?? conversations[0]?.id ?? null;

  let activeConversation = activeConversationId
    ? await getConversationById(session.user.id, activeConversationId)
    : null;

  if (!activeConversation && conversations[0]) {
    activeConversation = await getConversationById(
      session.user.id,
      conversations[0].id
    );
    activeConversationId = activeConversation?.id ?? "";
  }

  return (
    <ChatShell
      userName={session.user.name ?? session.user.email}
      conversations={conversations}
      activeConversationId={activeConversationId}
      initialMessages={activeConversation?.messages ?? []}
    />
  );
}