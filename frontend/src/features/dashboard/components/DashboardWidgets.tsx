import { type WorkloadCounts } from "../../../api/cluster";
import { pctColor } from "../format";

// ---- 子组件 ----

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[14px] font-semibold text-[var(--color-text)] mb-2">
      {children}
    </h2>
  );
}

export function Card({
  title,
  count,
  action,
  children,
}: {
  title: string;
  count?: number;
  action?: { label: string; onClick: () => void };
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-[var(--color-text)]">
            {title}
          </span>
          {count != null && count > 0 && (
            <span
              className="text-[11px] font-medium text-[var(--color-text-dim)] bg-[var(--color-surface-2)]
              px-1.5 py-0.5 rounded-full tabular-nums"
            >
              {count}
            </span>
          )}
        </div>
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="orca-btn-link text-[13px]"
          >
            {action.label} →
          </button>
        )}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

export function StatusRow({
  label,
  ok,
  detail,
}: {
  label: string;
  ok: boolean;
  detail: string;
}) {
  return (
    <div className="flex items-center gap-2.5 text-[13px]">
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${
          ok ? "bg-[var(--color-ok)]" : "bg-[var(--color-warn)]"
        }`}
      />
      <span className="text-[var(--color-text-muted)] w-8 shrink-0">
        {label}
      </span>
      <span className="text-[var(--color-text)] truncate">{detail}</span>
    </div>
  );
}

export function MetricRow({
  label,
  used,
  total,
  unit,
}: {
  label: string;
  used: number | null;
  total: number;
  unit: string;
}) {
  const pct =
    used != null && total > 0 ? Math.round((used / total) * 100) : null;
  return (
    <div>
      <div className="flex items-center justify-between mb-1 text-[12px]">
        <span className="text-[var(--color-text-muted)]">{label}</span>
        <span className="text-[var(--color-text)] font-mono">
          {used != null ? `${used.toFixed(1)}` : "—"} / {total.toFixed(1)}{" "}
          {unit}
          {pct != null && (
            <span
              className="ml-1.5 font-semibold"
              style={{ color: pctColor(pct) }}
            >
              {pct}%
            </span>
          )}
        </span>
      </div>
      <div className="h-2 rounded-full bg-[var(--color-surface-2)] overflow-hidden">
        {pct != null && (
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${Math.min(pct, 100)}%`,
              backgroundColor: pctColor(pct),
            }}
          />
        )}
      </div>
    </div>
  );
}

export function WorkloadRow({
  label,
  counts,
}: {
  label: string;
  counts: WorkloadCounts;
}) {
  if (counts.total === 0) return null;
  const pctReady = Math.round((counts.ready / counts.total) * 100);
  const pctDegraded = Math.round((counts.degraded / counts.total) * 100);
  return (
    <div>
      <div className="flex items-center justify-between mb-1 text-[12px]">
        <span className="text-[var(--color-text-muted)]">{label}</span>
        <span className="font-mono text-[var(--color-text)]">
          <span className="text-[var(--color-ok)]">{counts.ready}</span>
          {counts.degraded > 0 && (
            <span className="text-[var(--color-warn)]">
              {" "}
              / {counts.degraded}
            </span>
          )}
          {counts.unavailable > 0 && (
            <span className="text-[var(--color-danger)]">
              {" "}
              / {counts.unavailable}
            </span>
          )}
          <span className="text-[var(--color-text-dim)]">
            {" "}
            / {counts.total}
          </span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-[var(--color-surface-2)] overflow-hidden flex">
        <div
          className="h-full bg-[var(--color-ok)]"
          style={{ width: `${pctReady}%` }}
        />
        {counts.degraded > 0 && (
          <div
            className="h-full bg-[var(--color-warn)]"
            style={{ width: `${pctDegraded}%` }}
          />
        )}
      </div>
    </div>
  );
}

export function TopList({
  items,
  formatValue,
  getValue,
}: {
  items: { name: string; namespace: string; cpu: number; memory: number }[];
  formatValue: (item: { cpu: number; memory: number }) => string;
  getValue: (item: { cpu: number; memory: number }) => number;
}) {
  if (!items || items.length === 0)
    return (
      <div className="text-[13px] text-[var(--color-text-dim)]">暂无数据</div>
    );
  const maxVal = getValue(items[0]) || 1;
  return (
    <div className="space-y-1.5">
      {items.map((p, i) => {
        const pct = Math.min((getValue(p) / maxVal) * 100, 100);
        const isTop3 = i < 3;
        return (
          <div key={`${p.namespace}/${p.name}`} className="relative">
            {/* 背景条 */}
            <div
              className="absolute inset-y-0 left-0 rounded-r opacity-[0.07]"
              style={{
                width: `${pct}%`,
                backgroundColor: isTop3
                  ? "var(--color-accent)"
                  : "var(--color-text)",
              }}
            />
            <div className="relative flex items-center gap-2 text-[12px] py-1 px-1">
              <span
                className={`w-5 text-right shrink-0 font-mono ${isTop3 ? "text-[var(--color-accent)] font-bold" : "text-[var(--color-text-dim)]"}`}
              >
                {i + 1}
              </span>
              <span className="flex-1 truncate text-[var(--color-text)]">
                {p.name}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-surface-2)] text-[var(--color-text-dim)] shrink-0">
                {p.namespace}
              </span>
              <span
                className={`w-24 text-right font-mono shrink-0 ${isTop3 ? "text-[var(--color-text)] font-medium" : "text-[var(--color-text-dim)]"}`}
              >
                {formatValue(p)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function QuickAction({
  label,
  desc,
  onClick,
}: {
  label: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-md
        hover:bg-[var(--color-surface-2)] transition-colors group"
    >
      <div className="flex-1">
        <div className="text-[13px] text-[var(--color-text)]">{label}</div>
        <div className="text-[12px] text-[var(--color-text-dim)]">{desc}</div>
      </div>
      <span className="text-[var(--color-text-dim)] group-hover:text-[var(--color-text)] transition-colors">
        →
      </span>
    </button>
  );
}
