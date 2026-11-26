import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router";
import remarkGfm from "remark-gfm";
import { type ChatMessage } from "../../../api/chat";
import {
  forkConversation,
  getConversationMessages,
} from "../../../api/conversations";
import { ToolCallCard } from "../../chat/ToolCallCard";
import { InvestigationRefCard } from "../../investigations/InvestigationRefCard";

// ---- 运行详情（平铺式，和事件详情一致） ----

export function RunDetail({ conversationId }: { conversationId: string }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);

  useEffect(() => {
    if (!expanded) return;
    getConversationMessages(conversationId)
      .then(setMessages)
      .catch(() => setMessages([]));
  }, [expanded, conversationId]);

  const toolOutputs = useMemo(() => {
    const map: Record<string, string> = {};
    if (!messages) return map;
    for (const m of messages) {
      if (m.role === "tool" && m.tool_call_id) map[m.tool_call_id] = m.content;
    }
    return map;
  }, [messages]);

  const assistantMessages = useMemo(() => {
    if (!messages) return [];
    return messages.filter((m) => m.role === "assistant");
  }, [messages]);

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="orca-btn-secondary text-[12px] mt-2"
      >
        查看详细过程
      </button>
    );
  }

  return (
    <div className="mt-3 border-t border-[var(--color-border)] pt-3">
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="orca-btn-secondary text-[12px]"
        >
          收起
        </button>
        <button
          type="button"
          onClick={async () => {
            try {
              const conv = await forkConversation(conversationId);
              navigate(`/c/${conv.id}`);
            } catch {
              /* */
            }
          }}
          className="orca-btn-secondary text-[12px]"
        >
          继续对话 →
        </button>
      </div>

      {messages === null && (
        <div className="text-[12px] text-[var(--color-text-dim)]">加载中…</div>
      )}

      {assistantMessages.length > 0 && (
        <div className="space-y-3">
          {assistantMessages.map((m) => (
            <div key={m.id}>
              {m.content && (
                <div className="orca-prose text-[13px] mb-1.5">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {m.content}
                  </ReactMarkdown>
                </div>
              )}
              {m.tool_calls && m.tool_calls.length > 0 && (
                <div className="space-y-1">
                  {m.tool_calls.map((tc) =>
                    tc.function.name === "create_investigation" ? (
                      <InvestigationRefCard
                        key={tc.id}
                        toolCall={tc}
                        output={toolOutputs[tc.id]}
                      />
                    ) : (
                      <ToolCallCard
                        key={tc.id}
                        toolCall={tc}
                        output={toolOutputs[tc.id]}
                      />
                    ),
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
