import {
  type InvestigationEntry,
  type InvestigationEntryType,
} from "../../../api/investigations";
import { TimelineEntry } from "../components/TimelineEntry";

interface Props {
  entries: InvestigationEntry[];
  archived: boolean;
  showAddEntry: boolean;
  setShowAddEntry: (value: boolean) => void;
  entryType: InvestigationEntryType;
  setEntryType: (value: InvestigationEntryType) => void;
  entryContent: string;
  setEntryContent: (value: string) => void;
  submitEntry: () => void;
  busy: boolean;
}
export function InvestigationTimeline({
  entries,
  archived,
  showAddEntry,
  setShowAddEntry,
  entryType,
  setEntryType,
  entryContent,
  setEntryContent,
  submitEntry,
  busy,
}: Props) {
  return (
    <section className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[17px] font-semibold text-[var(--color-text)]">
          时间线
        </span>
        {!archived && (
          <button
            onClick={() => setShowAddEntry(true)}
            className="orca-btn-link text-[12px]"
          >
            + 添加
          </button>
        )}
      </div>
      {entries.length === 0 ? (
        <div className="text-[12.5px] text-[var(--color-text-dim)] italic">
          还没有条目。
        </div>
      ) : (
        <div className="space-y-4 border-l border-[var(--color-border)] pl-5 ml-1">
          {entries.map((e) => (
            <TimelineEntry key={e.id} entry={e} />
          ))}
        </div>
      )}

      {showAddEntry && !archived && (
        <div className="mt-4 rounded border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-3">
          <div className="flex items-center gap-2 mb-2">
            <select
              value={entryType}
              onChange={(e) =>
                setEntryType(e.target.value as InvestigationEntryType)
              }
              className="px-2 h-7 rounded border border-[var(--color-border-strong)]
                      bg-[var(--color-bg)] text-[11.5px] font-mono text-[var(--color-text)]
                      focus:border-[var(--color-text)] focus:outline-none"
            >
              <option value="note">备注</option>
              <option value="discovery">发现</option>
              <option value="action">操作</option>
            </select>
            <span className="text-[12px] text-[var(--color-text-dim)]">
              手动添加
            </span>
          </div>
          <textarea
            value={entryContent}
            onChange={(e) => setEntryContent(e.target.value)}
            placeholder="内容（markdown）"
            rows={4}
            className="w-full px-3 py-2 rounded border border-[var(--color-border)]
                    bg-[var(--color-bg)] text-[13px] text-[var(--color-text)] leading-relaxed
                    focus:border-[var(--color-text)] focus:outline-none transition-colors"
          />
          <div className="mt-2 flex gap-2 justify-end">
            <button
              onClick={() => {
                setShowAddEntry(false);
                setEntryContent("");
              }}
              className="px-2.5 h-7 rounded border border-[var(--color-border-strong)] text-[var(--color-text)]
                      text-[12px] font-medium"
            >
              取消
            </button>
            <button
              onClick={submitEntry}
              disabled={busy || !entryContent.trim()}
              className="orca-btn-primary"
            >
              添加
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
