interface Props {
  setAskResolve: (value: boolean) => void;
  rootCause: string;
  setRootCause: (value: string) => void;
  solution: string;
  setSolution: (value: string) => void;
  confirmResolve: () => void;
  busy: boolean;
}
export function ResolveDialog({
  setAskResolve,
  rootCause,
  setRootCause,
  solution,
  setSolution,
  confirmResolve,
  busy,
}: Props) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-[1px] orca-fade-in"
      onClick={() => setAskResolve(false)}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center px-5 h-10 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
          <span className="text-[14px] font-medium text-[var(--color-text)]">
            结单
          </span>
        </div>
        <div className="px-5 pt-4 pb-4 space-y-3">
          <div>
            <label className="block text-[13px] text-[var(--color-text-muted)] mb-1.5">
              根因分析
            </label>
            <textarea
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded border border-[var(--color-border-strong)]
                        bg-[var(--color-bg)] text-[13px] text-[var(--color-text)] leading-relaxed
                        focus:border-[var(--color-text)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] text-[var(--color-text-muted)] mb-1.5">
              解决方案
            </label>
            <textarea
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded border border-[var(--color-border-strong)]
                        bg-[var(--color-bg)] text-[13px] text-[var(--color-text)] leading-relaxed
                        focus:border-[var(--color-text)] focus:outline-none"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-[var(--color-border)] bg-[var(--color-bg)]">
          <button
            onClick={() => setAskResolve(false)}
            className="orca-btn-secondary"
          >
            取消
          </button>
          <button
            onClick={confirmResolve}
            disabled={busy}
            className="orca-btn-primary"
          >
            确认结单
          </button>
        </div>
      </div>
    </div>
  );
}
