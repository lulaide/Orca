export function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span
      className={`w-2 h-2 rounded-full shrink-0 ${ok ? "bg-[var(--color-ok)]" : "bg-[var(--color-warn)]"}`}
    />
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[11px] font-medium text-[var(--color-text-dim)] mb-1 block">
        {label}
      </span>
      {children}
    </label>
  );
}

export function Btn({
  onClick,
  disabled,
  danger,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`text-[12px] px-2 py-1 rounded border transition-colors disabled:opacity-50
        ${danger ? "border-[var(--color-danger)]/40 text-[var(--color-danger)]" : "border-[var(--color-border-strong)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface)]"}`}
    >
      {children}
    </button>
  );
}
