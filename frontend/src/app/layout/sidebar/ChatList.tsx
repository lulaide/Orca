import { useEffect, useState } from "react";
import {
  deleteConversation,
  listConversations,
  type Conversation,
} from "../../../api/conversations";
import { ActiveBar, EmptyHint, PanelHeader } from "./ListPrimitives";
import { formatShort } from "./formatShort";
import { type SidebarListProps } from "./types";

// ======================== Chat 会话列表 ========================

export function ChatList({
  refreshToken,
  activeConversationId,
  onSelectConversation,
}: SidebarListProps) {
  const [convs, setConvs] = useState<Conversation[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Conversation | null>(null);

  useEffect(() => {
    listConversations().then(setConvs).catch(console.error);
  }, [refreshToken]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setPendingDelete(null);
    try {
      await deleteConversation(id);
      setConvs((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) onSelectConversation(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg p-5 max-w-sm mx-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[var(--color-text)] mb-2">
              删除此对话？
            </h3>
            <p className="text-[13px] text-[var(--color-text-muted)] mb-1">
              {pendingDelete.title || "未命名"}
            </p>
            <p className="text-[12px] text-[var(--color-text-dim)] mb-4">
              会永久移除对话记录与全部消息，无法恢复。
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="h-8 px-3 rounded border border-[var(--color-border-strong)]
                  text-[13px] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="h-8 px-3 rounded bg-[var(--color-danger)] text-white
                  text-[13px] hover:opacity-90 transition-opacity"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}
      <PanelHeader
        title="对话"
        action={{
          label: "+ 新对话",
          onClick: () => onSelectConversation(null),
        }}
      />
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {convs.length === 0 && <EmptyHint>还没有对话</EmptyHint>}
        {convs.map((c) => {
          const active = c.id === activeConversationId;
          return (
            <div
              key={c.id}
              onMouseEnter={() => setHoveredId(c.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelectConversation(c.id)}
              className={`group relative flex items-center gap-2 pl-3 pr-2 min-w-0 py-[7px] rounded-md cursor-pointer
                text-[13px] transition-colors
                ${
                  active
                    ? "bg-[var(--color-surface-2)] text-[var(--color-text)]"
                    : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]"
                }`}
            >
              {active && <ActiveBar />}
              <span className="flex-1 truncate">
                {c.title || (
                  <span className="italic text-[var(--color-text-dim)]">
                    未命名
                  </span>
                )}
              </span>
              {hoveredId === c.id ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPendingDelete(c);
                  }}
                  className="shrink-0 w-5 h-5 grid place-items-center rounded
                    text-[var(--color-text-dim)] hover:text-[var(--color-danger)] hover:bg-[var(--color-surface-3)] transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              ) : (
                <span className="shrink-0 text-[11px] text-[var(--color-text-dim)] font-mono tabular-nums">
                  {formatShort(c.updated_at)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
