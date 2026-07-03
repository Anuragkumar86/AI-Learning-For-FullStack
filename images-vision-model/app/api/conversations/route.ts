import { auth } from "@/lib/auth";
import { createConversation, getUserConversations } from "@/lib/chat";
import { headers } from "next/headers";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversations = await getUserConversations(session.user.id);
  return Response.json({ conversations });
}

export async function POST() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const conversation = await createConversation(session.user.id);
  return Response.json({ conversation }, { status: 201 });
}