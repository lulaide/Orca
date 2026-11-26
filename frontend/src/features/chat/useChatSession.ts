import { useEffect, useRef, useState } from "react";
import {
  streamChat,
  type ChatMessage,
  type ReferencedInvestigation,
} from "../../api/chat";
import {
  getConversationMessages,
  listConversationInvestigations,
  unlinkInvestigationFromConversation,
} from "../../api/conversations";
import { type Investigation } from "../../api/investigations";

interface ChatSessionOptions {
  conversationId: string | null;
  onConversationCreated: (id: string) => void;
  onConversationUpdated: () => void;
}

export function useChatSession({
  conversationId,
  onConversationCreated,
  onConversationUpdated,
}: ChatSessionOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<{
    id: string;
    tool_name: string;
    description: string;
    risk: string;
  } | null>(null);
  const [referencedInvs, setReferencedInvs] = useState<
    ReferencedInvestigation[]
  >([]);
  const [convInvestigations, setConvInvestigations] = useState<Investigation[]>(
    [],
  );
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => {
    abortRef.current?.abort();
    setLoading(false);
    setReferencedInvs([]);
    if (!conversationId) {
      setMessages([]);
      setConvInvestigations([]);
      return;
    }
    let cancelled = false;
    getConversationMessages(conversationId)
      .then((msgs) => {
        if (!cancelled) setMessages(msgs);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setMessages([]);
      });
    return () => {
      cancelled = true;
    };
  }, [conversationId]);
  const refreshConvInvs = (id: string) => {
    listConversationInvestigations(id)
      .then((list) => setConvInvestigations(list))
      .catch(() => {});
  };
  useEffect(() => {
    if (!conversationId) return;
    refreshConvInvs(conversationId);
  }, [conversationId]);
  const handleUnlinkConvInv = async (invId: string) => {
    if (!conversationId) return;
    try {
      await unlinkInvestigationFromConversation(conversationId, invId);
      setConvInvestigations((prev) => prev.filter((i) => i.id !== invId));
    } catch (e) {
      console.error(e);
    }
  };
  const sendMessage = async (finalText: string, refIds: string[]) => {
    if (loading) return;
    setLoading(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    let createdId: string | null = null;

    try {
      await streamChat(finalText, conversationId, {
        signal: ctrl.signal,
        referencedInvestigationIDs: refIds,
        onEvent: (ev) => {
          if (ev.type === "message") {
            setMessages((prev) => [...prev, ev.message]);
            if (!conversationId && !createdId && ev.message.conversation_id) {
              createdId = ev.message.conversation_id;
            }
          } else if (ev.type === "approval_required") {
            setPendingApproval({
              id: ev.id,
              tool_name: ev.tool_name,
              description: ev.description,
              risk: ev.risk,
            });
          } else if (ev.type === "done") {
            setPendingApproval(null);
            if (createdId) onConversationCreated(createdId);
            onConversationUpdated();
            // 刷新顶部 chip bar（Agent 可能调了 create_investigation）
            const cid = conversationId ?? createdId;
            if (cid) refreshConvInvs(cid);
            // 后端会异步用 LLM 生成更好的标题,给它几秒时间后再刷一次侧边栏
            setTimeout(() => onConversationUpdated(), 3500);
          } else if (ev.type === "error") {
            setMessages((prev) => [
              ...prev,
              {
                id: `err-${Date.now()}`,
                conversation_id: conversationId ?? createdId ?? "",
                role: "assistant",
                content: `出错：${ev.error}`,
                created_at: new Date().toISOString(),
              },
            ]);
          }
        },
      });
    } catch (err: unknown) {
      if ((err as { name?: string })?.name !== "AbortError") {
        const msg = err instanceof Error ? err.message : "未知错误";
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            conversation_id: conversationId ?? createdId ?? "",
            role: "assistant",
            content: `出错：${msg}`,
            created_at: new Date().toISOString(),
          },
        ]);
      }
    } finally {
      setLoading(false);
      if (abortRef.current === ctrl) abortRef.current = null;
    }
  };
  return {
    messages,
    setMessages,
    loading,
    pendingApproval,
    referencedInvs,
    setReferencedInvs,
    convInvestigations,
    sendMessage,
    handleUnlinkConvInv,
  };
}
