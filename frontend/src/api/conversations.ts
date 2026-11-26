import { type ChatMessage } from "./chat";
import { authFetch } from "./client";
import { type Investigation } from "./investigations";

// ---- Conversations ----

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export async function listConversations(): Promise<Conversation[]> {
  const res = await authFetch("/api/conversations");
  if (!res.ok) throw new Error(`conversations: ${res.status}`);
  return res.json();
}

export async function getConversationMessages(
  id: string,
): Promise<ChatMessage[]> {
  const res = await authFetch(`/api/conversations/${id}/messages`);
  if (!res.ok) throw new Error(`messages: ${res.status}`);
  return res.json();
}

export async function forkConversation(id: string): Promise<Conversation> {
  const res = await authFetch(`/api/conversations/${id}/fork`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || `fork: ${res.status}`);
  }
  return res.json();
}

export async function deleteConversation(id: string): Promise<void> {
  const res = await authFetch(`/api/conversations/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`delete: ${res.status}`);
}

// 列出本对话已关联的 investigations（顶部 chip bar 用）
export async function listConversationInvestigations(
  convId: string,
): Promise<Investigation[]> {
  const res = await authFetch(`/api/conversations/${convId}/investigations`);
  if (!res.ok) throw new Error(`conversation investigations: ${res.status}`);
  return res.json();
}

// 解除对话与某 investigation 的关联（不删 investigation 本体）
export async function unlinkInvestigationFromConversation(
  convId: string,
  invId: string,
): Promise<void> {
  const res = await authFetch(
    `/api/conversations/${convId}/investigations/${invId}`,
    { method: "DELETE" },
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `unlink: ${res.status}`);
  }
}
