export function ThinkingIndicator() {
  return (
    <div className="pl-4 border-l-2 border-[var(--color-accent)]/60 orca-fade-in mb-7">
      <div className="flex items-center gap-2 mb-2 -ml-[22px]">
        <span className="w-4 h-4 rounded-full bg-[var(--color-bg)] border-2 border-[var(--color-accent)] orca-pulse-dot" />
        <span className="font-semibold text-[15px] text-[var(--color-text-muted)]">
          orca
        </span>
      </div>
      <div className="flex items-center gap-1.5 py-1">
        <span
          className="w-1 h-1 rounded-full bg-[var(--color-text-dim)] orca-pulse-dot"
          style={{ animationDelay: "0ms" }}
        />
        <span
          className="w-1 h-1 rounded-full bg-[var(--color-text-dim)] orca-pulse-dot"
          style={{ animationDelay: "180ms" }}
        />
        <span
          className="w-1 h-1 rounded-full bg-[var(--color-text-dim)] orca-pulse-dot"
          style={{ animationDelay: "360ms" }}
        />
        <span className="ml-2 text-[12px] text-[var(--color-text-dim)]">
          思考中
        </span>
      </div>
    </div>
  );
}
