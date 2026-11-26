import { useEffect, useRef } from "react";
import { type ScanLogEntry } from "../types";

export function ScanLogPanel({
  entries,
  scanning,
}: {
  entries: ScanLogEntry[];
  scanning: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [entries.length]);

  return (
    <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)]/50 max-h-[40vh] overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-4 space-y-2">
        <div className="text-[11px] font-medium text-[var(--color-text-dim)] flex items-center gap-2">
          扫描日志{" "}
          {scanning && (
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
          )}
        </div>
        {entries.map((e) => (
          <LogEntry key={e.id} entry={e} />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function LogEntry({ entry }: { entry: ScanLogEntry }) {
  if (entry.role === "error")
    return (
      <div className="text-[12px] text-[var(--color-danger)] font-mono">
        ERROR: {entry.content}
      </div>
    );
  if (entry.role === "tool")
    return (
      <div className="text-[12px] font-mono text-[var(--color-text-dim)] pl-4 border-l-2 border-[var(--color-border)]">
        <span className="text-[var(--color-text-muted)]">
          {entry.tool_name}
        </span>{" "}
        → {(entry.content || "").slice(0, 100)}
        {(entry.content || "").length > 100 ? "…" : ""}
      </div>
    );
  if (entry.tool_calls)
    return (
      <div className="text-[12px] font-mono">
        {entry.content && (
          <div className="text-[var(--color-text-muted)]">{entry.content}</div>
        )}
        {entry.tool_calls.map((tc, i) => (
          <div key={i} className="text-[var(--color-accent)] pl-2">
            {tc.name}(...)
          </div>
        ))}
      </div>
    );
  if (entry.content)
    return (
      <div className="text-[12.5px] text-[var(--color-text)]">
        {entry.content.slice(0, 200)}
      </div>
    );
  return null;
}
