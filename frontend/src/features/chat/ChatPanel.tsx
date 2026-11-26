import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useNavigate } from "react-router";
import { type ReferencedInvestigation } from "../../api/chat";
import { type Investigation } from "../../api/investigations";
import { InvestigationPicker } from "../investigations/InvestigationPicker";
import { InvestigationReferenceDraftChip } from "../investigations/InvestigationReferenceCard";
import { ConvInvChip } from "./components/ConvInvChip";
import { EmptyState } from "./components/EmptyState";
import { ThinkingIndicator } from "./components/ThinkingIndicator";
import { AssistantTurn, UserMessage } from "./MessageBubble";
import { groupIntoTurns } from "./messageGrouping";
import { toRefSummary } from "./referenceSummary";
import { useChatSession } from "./useChatSession";
import { useMessageQuote } from "./useMessageQuote";

interface Props {
  conversationId: string | null;
  onConversationCreated: (id: string) => void;
  onConversationUpdated: () => void;
  /** 由 HomePanel 提交的首条消息。非空时挂载后自动发送一次。 */
  initialMessage?: string | null;
  /** 与 initialMessage 配对的初始引用列表。 */
  initialReferencedInvestigations?: ReferencedInvestigation[];
  /** 自动发送后通知父组件清空 pendingInitialMessage。 */
  onInitialMessageConsumed?: () => void;
}

export function ChatPanel({
  conversationId,
  onConversationCreated,
  onConversationUpdated,
  initialMessage,
  initialReferencedInvestigations,
  onInitialMessageConsumed,
}: Props) {
  const navigate = useNavigate();
  const {
    messages,
    setMessages,
    loading,
    pendingApproval,
    referencedInvs,
    setReferencedInvs,
    convInvestigations,
    sendMessage,
    handleUnlinkConvInv,
  } = useChatSession({
    conversationId,
    onConversationCreated,
    onConversationUpdated,
  });
  const [input, setInput] = useState("");
  // picker 状态
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");
  const [pickerAnchor, setPickerAnchor] = useState<
    { x: number; y: number } | undefined
  >(undefined);
  // @ 触发时记录在 textarea 里的起始位置,用于 pick 后删掉 @token
  const atTokenRef = useRef<{ start: number; end: number } | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const {
    quoteSel,
    quoteDraft,
    setQuoteDraft,
    handleSelectionMouseUp,
    quoteIntoInput,
  } = useMessageQuote(textareaRef);
  // 确保 initialMessage 只触发一次 send，防止 React Strict Mode 或父组件 re-render 导致重入
  const initialSentRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 220) + "px";
  }, [input]);

  const toolOutputs = useMemo(() => {
    const map: Record<string, string> = {};
    for (const m of messages) {
      if (m.role === "tool" && m.tool_call_id) {
        map[m.tool_call_id] = m.content;
      }
    }
    return map;
  }, [messages]);

  const turns = useMemo(() => groupIntoTurns(messages), [messages]);

  const send = async (
    text: string,
    refOverride?: ReferencedInvestigation[],
  ) => {
    if (!text || loading) return;
    const quoted = quoteDraft
      ? quoteDraft
          .split(/\r?\n/)
          .map((l) => `> ${l}`)
          .join("\n") + "\n\n"
      : "";
    const finalText = quoted + text;
    const refs = refOverride ?? referencedInvs;
    const refIds = refs.map((r) => r.id);
    setInput("");
    setQuoteDraft(null);
    setReferencedInvs([]);
    await sendMessage(finalText, refIds);
  };

  // Home 输入框传入的首条消息：挂载后自动发送一次
  useEffect(() => {
    if (!initialMessage) return;
    if (initialSentRef.current) return;
    if (conversationId) return;
    initialSentRef.current = true;
    const refs = initialReferencedInvestigations ?? [];
    // 让 UI 能在发送瞬间显示 chip（虽然 send 会立即清空，但 loading 期间 UserMessage 会接手渲染）
    if (refs.length > 0) setReferencedInvs(refs);
    onInitialMessageConsumed?.();
    void send(initialMessage, refs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMessage]);

  // ---- @ 触发 picker ----
  // 扫描 cursor 前最近的未结束 @token（@ 到空白/行首之间无空白），命中则开启 picker
  const detectAtToken = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const pos = ta.selectionStart ?? 0;
    const before = ta.value.slice(0, pos);
    // 找最后一个 @ 并确保到 pos 之间没空白
    const atIdx = before.lastIndexOf("@");
    if (atIdx < 0) {
      if (pickerAnchor) setPickerOpen(false);
      return;
    }
    const token = before.slice(atIdx + 1);
    if (/\s/.test(token)) {
      if (pickerAnchor) setPickerOpen(false);
      return;
    }
    // 命中：记录 token 范围，用 caret 位置做 anchor
    atTokenRef.current = { start: atIdx, end: pos };
    setPickerQuery(token);
    // caret 屏幕坐标用 textarea 自身 rect + 粗略行高近似
    const rect = ta.getBoundingClientRect();
    setPickerAnchor({ x: Math.max(8, rect.left + 12), y: rect.top - 8 });
    setPickerOpen(true);
  };

  const handleInput = () => {
    detectAtToken();
  };

  // attach 按钮触发：不在 textarea 里，也没有 @token
  const toggleAttachPicker = () => {
    atTokenRef.current = null;
    setPickerAnchor(undefined);
    setPickerQuery("");
    setPickerOpen((v) => !v);
  };

  const handlePick = (inv: Investigation) => {
    const ref = toRefSummary(inv);
    setReferencedInvs((prev) =>
      prev.some((r) => r.id === ref.id) ? prev : [...prev, ref],
    );
    // @ 触发的要从 textarea 里删掉 @token
    const tok = atTokenRef.current;
    if (tok) {
      const ta = textareaRef.current;
      const v = ta?.value ?? input;
      const next = v.slice(0, tok.start) + v.slice(tok.end);
      setInput(next);
      // 恢复光标到 @ 处
      setTimeout(() => {
        if (ta) {
          ta.focus();
          ta.selectionStart = ta.selectionEnd = tok.start;
        }
      }, 0);
    }
    atTokenRef.current = null;
    setPickerOpen(false);
    setPickerQuery("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input.trim());
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send(input.trim());
    }
  };

  // 有待自动发送的首条消息时不渲染 EmptyState，避免挂载瞬间闪出引导卡片
  const hasPendingInitial = !!initialMessage && !initialSentRef.current;
  const showEmpty = messages.length === 0 && !loading && !hasPendingInitial;
  const msgCount = messages.filter((m) => m.role !== "system").length;

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full relative">
      {quoteSel && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={quoteIntoInput}
          className="fixed z-50 flex items-center gap-1.5 px-2.5 py-1.5 rounded-md
            bg-[var(--color-text)] text-[var(--color-bg)]
            shadow-lg text-[11px] font-mono
            hover:opacity-90 transition-opacity orca-fade-in"
          style={{
            top: quoteSel.top,
            left: quoteSel.left,
            transform: "translateY(-100%)",
          }}
        >
          追问
          <span className="text-[11.5px] opacity-70">↵</span>
        </button>
      )}
      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-6 h-12 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => navigate("/c")}
            className="md:hidden mr-2 text-[var(--color-accent)]"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <span className="text-[14px] font-medium text-[var(--color-text)]">
            {conversationId ? "对话" : "新对话"}
          </span>
        </div>
        {msgCount > 0 && (
          <span className="text-[12px] text-[var(--color-text-dim)]">
            {msgCount} 条消息
          </span>
        )}
      </header>

      {/* 顶部 chip bar：本对话已关联的 investigations */}
      {conversationId && convInvestigations.length > 0 && (
        <div className="border-b border-[var(--color-border)] bg-[var(--color-bg)] px-6 py-2">
          <div className="max-w-3xl mx-auto flex items-center gap-2 flex-wrap">
            <span className="text-[12px] text-[var(--color-text-dim)] mr-1">
              引用
            </span>
            {convInvestigations.map((inv) => (
              <ConvInvChip
                key={inv.id}
                inv={inv}
                onOpen={() => navigate(`/i/${inv.id}`)}
                onRemove={() => void handleUnlinkConvInv(inv.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Messages — dot-grid 背景 */}
      <div
        className="flex-1 overflow-y-auto orca-grid"
        onMouseUp={handleSelectionMouseUp}
      >
        <div className="max-w-3xl mx-auto px-4 md:px-6 py-6 md:py-10">
          {showEmpty && <EmptyState onPick={(p) => void send(p)} />}
          {turns.map((t, idx) =>
            t.kind === "user" ? (
              <UserMessage key={t.message.id} message={t.message} />
            ) : (
              <AssistantTurn
                key={t.messages[0].id}
                messages={t.messages}
                toolOutputs={toolOutputs}
                pendingApproval={
                  idx === turns.length - 1 ? pendingApproval : null
                }
                isLastTurn={idx === turns.length - 1}
                onRegenerate={
                  idx === turns.length - 1 && !loading
                    ? () => {
                        // 重新生成：找到最后一条 user 消息重新发送
                        const lastUserTurn = [...turns]
                          .reverse()
                          .find((tt) => tt.kind === "user");
                        if (lastUserTurn && lastUserTurn.kind === "user") {
                          // 删除最后一轮 assistant 消息
                          const assistantIds = new Set(
                            t.messages.map((m) => m.id),
                          );
                          setMessages((prev) =>
                            prev.filter((m) => !assistantIds.has(m.id)),
                          );
                          // 重新发送
                          void send(lastUserTurn.message.content);
                        }
                      }
                    : undefined
                }
              />
            ),
          )}
          {loading && turns[turns.length - 1]?.kind === "user" && (
            <ThinkingIndicator />
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-[var(--color-border)] bg-[var(--color-bg)]">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-6 py-4">
          {/* picker as attach-dropdown 模式：挂在 composer 外层容器，相对定位 */}
          <div className="relative">
            {pickerOpen && !pickerAnchor && (
              <InvestigationPicker
                open={pickerOpen}
                searchQuery={pickerQuery}
                onSearchQueryChange={setPickerQuery}
                excludeIds={referencedInvs.map((r) => r.id)}
                onPick={handlePick}
                onClose={() => setPickerOpen(false)}
              />
            )}
            <div
              className="rounded-lg border border-[var(--color-border-strong)]
                bg-[var(--color-surface)]
                focus-within:border-[var(--color-text)]
                transition-colors"
            >
              {/* 草稿引用 chips */}
              {referencedInvs.length > 0 && (
                <div className="flex flex-wrap gap-1.5 px-3 py-2 border-b border-[var(--color-border)]">
                  {referencedInvs.map((r) => (
                    <InvestigationReferenceDraftChip
                      key={r.id}
                      inv={r}
                      onRemove={() =>
                        setReferencedInvs((prev) =>
                          prev.filter((x) => x.id !== r.id),
                        )
                      }
                    />
                  ))}
                </div>
              )}
              {quoteDraft && (
                <div
                  className="flex items-start gap-2 px-3 py-2 border-b border-[var(--color-border)]
                    orca-fade-in"
                >
                  <span className="shrink-0 text-[var(--color-text-dim)] font-mono text-[12px] pt-[2px]">
                    ↳
                  </span>
                  <div className="flex-1 min-w-0 text-[12.5px] text-[var(--color-text-muted)] leading-snug whitespace-pre-wrap break-words max-h-16 overflow-hidden line-clamp-2">
                    {quoteDraft}
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuoteDraft(null)}
                    className="shrink-0 w-5 h-5 grid place-items-center rounded
                      text-[var(--color-text-dim)] hover:text-[var(--color-text)]
                      hover:bg-[var(--color-surface-2)] transition-colors"
                    aria-label="清除引用"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </div>
              )}
              <div className="flex items-end gap-2 px-3 py-2">
                <button
                  type="button"
                  onClick={toggleAttachPicker}
                  className="shrink-0 w-8 h-8 grid place-items-center rounded
                    text-[var(--color-text-dim)] hover:text-[var(--color-text)]
                    hover:bg-[var(--color-surface-2)] transition-colors"
                  aria-label="引用调查"
                  title="引用调查"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                  </svg>
                </button>
                <span className="font-mono text-[var(--color-text-dim)] select-none self-center">
                  &gt;
                </span>
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onInput={handleInput}
                  onKeyDown={handleKey}
                  placeholder="问问集群的情况…（Enter 发送 · Shift+Enter 换行 · @ 引用调查）"
                  rows={1}
                  className="flex-1 resize-none bg-transparent text-[0.9375rem] text-[var(--color-text)]
                    placeholder-[var(--color-text-dim)] focus:outline-none py-1.5
                    leading-relaxed max-h-[220px]"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="shrink-0 h-8 min-w-[64px] px-3 grid place-items-center rounded
                    bg-[var(--color-accent)] text-[var(--color-bg)]
                    hover:bg-[var(--color-accent-hover)]
                    disabled:bg-[var(--color-surface-3)] disabled:text-[var(--color-text-dim)]
                    disabled:cursor-not-allowed transition-colors
                    text-[13px]"
                  aria-label={loading ? "发送中" : "发送"}
                >
                  {loading ? (
                    <svg
                      className="w-3.5 h-3.5 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeOpacity="0.3"
                        strokeWidth="3"
                      />
                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    "发送"
                  )}
                </button>
              </div>
            </div>
          </div>
          <div className="mt-2 px-1 text-[12px] text-[var(--color-text-dim)]">
            Orca 会调用只读工具进行排查·所有操作可在时间线中审计
          </div>
        </form>
      </div>

      {/* @ 触发的 picker 用 fixed anchor 模式，独立渲染在根节点下 */}
      {pickerOpen && pickerAnchor && (
        <InvestigationPicker
          open={pickerOpen}
          anchor={pickerAnchor}
          searchQuery={pickerQuery}
          onSearchQueryChange={setPickerQuery}
          excludeIds={referencedInvs.map((r) => r.id)}
          onPick={handlePick}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}
