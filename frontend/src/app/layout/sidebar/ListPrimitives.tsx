// ======================== 共享 UI ========================

export function PanelHeader({
  title,
  action,
}: {
  title: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex items-center justify-between px-3 py-2.5 border-b border-[var(--color-border)]">
      <span className="text-[13px] font-semibold text-[var(--color-text)]">
        {title}
      </span>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="orca-btn-link text-[12px]"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export function ActiveBar() {
  return (
    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-4 bg-[var(--color-accent)] rounded-r" />
  );
}

export function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 py-4 text-[11px] text-[var(--color-text-dim)] italic">
      {children}
    </div>
  );
}
