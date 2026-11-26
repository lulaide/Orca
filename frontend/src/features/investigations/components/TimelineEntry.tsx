import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { type InvestigationEntry } from "../../../api/investigations";
import { formatRelativeTime } from "../../../lib/timeFormat";
import { SolutionContent } from "./SolutionContent";

export function TimelineEntry({ entry }: { entry: InvestigationEntry }) {
  const typeColor: Record<string, string> = {
    discovery: "var(--color-accent)",
    action: "var(--color-warn)",
    resolution: "var(--color-ok)",
    note: "var(--color-text-dim)",
    report: "#6366f1", // indigo
    solution: "#0891b2", // cyan
    review: "#d946ef", // fuchsia
    verification: "var(--color-ok)",
    status_change: "var(--color-text-dim)",
  };
  const typeLabel: Record<string, string> = {
    discovery: "发现",
    action: "操作",
    resolution: "结论",
    note: "备注",
    report: "排查报告",
    solution: "修复方案",
    review: "评审",
    verification: "验证",
    status_change: "状态变更",
  };
  const typeIcon: Record<string, string> = {
    report: "📋",
    solution: "🔧",
    review: "📝",
    verification: "✅",
    status_change: "↗",
  };
  const color = typeColor[entry.type] || "var(--color-text-dim)";

  // status_change 条目简化显示
  if (entry.type === "status_change") {
    return (
      <div className="relative">
        <span className="absolute -left-[27px] top-[9px] w-2.5 h-2.5 rounded-full border-2 border-[var(--color-bg)] bg-[var(--color-border)]" />
        <div className="flex items-center gap-2 text-[12px] text-[var(--color-text-dim)]">
          <span>↗ 状态变更：{entry.content}</span>
          <span>{formatRelativeTime(entry.created_at)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <span
        className="absolute -left-[27px] top-[9px] w-2.5 h-2.5 rounded-full border-2 border-[var(--color-bg)]"
        style={{ backgroundColor: color }}
      />
      <div className="flex items-center gap-2 mb-1.5">
        <span
          className="inline-flex px-2 py-0.5 rounded text-[12px] font-semibold"
          style={{
            color,
            backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
          }}
        >
          {typeIcon[entry.type] ? typeIcon[entry.type] + " " : ""}
          {typeLabel[entry.type] || entry.type}
        </span>
        <span className="text-[12px] text-[var(--color-text-dim)]">
          {entry.author === "ai" ? "AI" : entry.author}
        </span>
        <span className="text-[12px] text-[var(--color-text-dim)]">
          {formatRelativeTime(entry.created_at)}
        </span>
      </div>
      <div
        className={`orca-prose text-[13.5px] ${
          ["report", "solution", "review"].includes(entry.type)
            ? "rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3"
            : ""
        }`}
      >
        {entry.type === "solution" ? (
          <SolutionContent content={entry.content} />
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {entry.content}
          </ReactMarkdown>
        )}
      </div>
    </div>
  );
}
