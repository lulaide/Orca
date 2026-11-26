const PIPELINE_STEPS: { status: string; label: string }[] = [
  { status: "exploring", label: "诊断" },
  { status: "explored", label: "诊断完成" },
  { status: "generating", label: "生成方案" },
  { status: "evaluating", label: "评审" },
  { status: "awaiting_approval", label: "待确认" },
  { status: "executing", label: "执行" },
  { status: "verifying", label: "验证" },
];

export function PipelineProgress({ status }: { status: string }) {
  const currentIdx = PIPELINE_STEPS.findIndex((s) => s.status === status);
  return (
    <div className="flex items-center gap-1">
      {PIPELINE_STEPS.map((step, i) => {
        const isActive = i === currentIdx;
        const isDone = i < currentIdx;
        return (
          <div key={step.status} className="flex items-center gap-1">
            {i > 0 && (
              <div
                className={`w-4 h-[2px] ${isDone ? "bg-[var(--color-ok)]" : "bg-[var(--color-border)]"}`}
              />
            )}
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition-all ${
                isActive
                  ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/30"
                  : isDone
                    ? "bg-[var(--color-ok)]/10 text-[var(--color-ok)]"
                    : "bg-[var(--color-surface-2)] text-[var(--color-text-dim)]"
              }`}
            >
              {isDone && <span>✓</span>}
              {isActive && (
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              )}
              <span>{step.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
