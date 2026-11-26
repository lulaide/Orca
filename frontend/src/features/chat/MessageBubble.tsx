import { useCallback, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { type ChatMessage } from "../../api/chat";
import { markdownComponents } from "../../components/markdown/markdownComponents";
import { InvestigationRefCard } from "../investigations/InvestigationRefCard";
import { InvestigationReferenceCard } from "../investigations/InvestigationReferenceCard";
import { ToolCallCard } from "./ToolCallCard";

// ---- User message ----

export function UserMessage({ message }: { message: ChatMessage }) {
  const refs = message.metadata?.referenced_investigations ?? [];
  return (
    <div className="flex flex-col items-end mb-6 orca-fade-in">
      {refs.length > 0 && (
        <div className="max-w-[78%] w-full flex flex-col gap-1.5 mb-1.5 items-end">
          {refs.map((r) => (
            <div key={r.id} className="w-full max-w-[420px]">
              <InvestigationReferenceCard inv={r} />
            </div>
          ))}
        </div>
      )}
      {message.content && (
        <div
          className="max-w-[78%] rounded-lg px-4 py-2.5
            text-[0.9375rem] leading-relaxed
            bg-[var(--color-user-bubble)] text-[var(--color-user-bubble-text)]"
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
      )}
    </div>
  );
}

// ---- Assistant turn: 一轮 LLM run 里所有 assistant 消息共用一个左侧 accent bar ----

interface AssistantTurnProps {
  messages: ChatMessage[];
  toolOutputs: Record<string, string>;
  onRegenerate?: () => void;
  isLastTurn?: boolean;
  pendingApproval?: {
    id: string;
    tool_name: string;
    description: string;
    risk: string;
  } | null;
}

export function AssistantTurn({
  messages,
  toolOutputs,
  onRegenerate,
  isLastTurn,
  pendingApproval,
}: AssistantTurnProps) {
  const [copied, setCopied] = useState(false);

  // 从最后一条有 content 的消息提取文本和 token
  const lastTextMsg = [...messages].reverse().find((m) => m.content);
  const allText = messages
    .map((m) => m.content)
    .filter(Boolean)
    .join("\n\n");

  // 从消息 metadata 提取 token 数据（最后一条 assistant 的 metadata）
  const lastMsg = messages[messages.length - 1];
  const meta = lastMsg?.metadata as Record<string, number> | undefined;
  const promptTokens = meta?.prompt_tokens;
  const completionTokens = meta?.completion_tokens;
  const totalTokens = meta?.total_tokens;
  const cachedTokens = meta?.cached_tokens;

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(allText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [allText]);

  return (
    <div className="mb-7 orca-fade-in pl-4 border-l-2 border-[var(--color-accent)]/60">
      <div className="flex items-center gap-2 mb-2 -ml-[22px]">
        <span className="w-4 h-4 rounded-full bg-[var(--color-bg)] border-2 border-[var(--color-accent)] shadow-[0_0_0_3px_var(--color-bg)]" />
        <span className="font-semibold text-[15px] text-[var(--color-text-muted)]">
          orca
        </span>
      </div>
      <div className="space-y-1" data-assistant-content="true">
        {messages.map((m) => (
          <AssistantSegment
            key={m.id}
            message={m}
            toolOutputs={toolOutputs}
            pendingApproval={pendingApproval}
          />
        ))}
      </div>
      {/* 操作栏 */}
      {lastTextMsg && (
        <div className="flex items-center gap-1 mt-2 text-[var(--color-text-dim)]">
          <button
            type="button"
            onClick={handleCopy}
            title="复制"
            className="p-1.5 rounded hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)] transition-colors"
          >
            {copied ? (
              <svg
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
            )}
          </button>
          {isLastTurn && onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              title="重新生成"
              className="p-1.5 rounded hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)] transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
              </svg>
            </button>
          )}
          {totalTokens != null && totalTokens > 0 && (
            <span className="ml-auto text-[11px] font-mono flex items-center gap-1.5">
              <span title="输入 tokens">
                ↑{promptTokens?.toLocaleString() ?? "?"}
              </span>
              <span title="输出 tokens">
                ↓{completionTokens?.toLocaleString() ?? "?"}
              </span>
              {cachedTokens ? (
                <span title="缓存命中">⚡{cachedTokens.toLocaleString()}</span>
              ) : null}
              <span className="text-[var(--color-text-muted)]">
                = {totalTokens.toLocaleString()}
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function AssistantSegment({
  message,
  toolOutputs,
  pendingApproval,
}: {
  message: ChatMessage;
  toolOutputs: Record<string, string>;
  pendingApproval?: {
    id: string;
    tool_name: string;
    description: string;
    risk: string;
  } | null;
}) {
  const hasText = message.content.length > 0;
  const hasTools = message.tool_calls && message.tool_calls.length > 0;

  return (
    <div>
      {hasText && (
        <div className="orca-prose mb-1">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={markdownComponents}
          >
            {message.content}
          </ReactMarkdown>
        </div>
      )}
      {hasTools && (
        <div>
          {message.tool_calls!.map((tc) =>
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
                pendingApproval={
                  pendingApproval?.tool_name === tc.function.name
                    ? pendingApproval
                    : undefined
                }
              />
            ),
          )}
        </div>
      )}
    </div>
  );
}
