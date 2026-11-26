import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { listPatrols, type PatrolConfig } from "../../../api/patrol";
import { EmptyHint, PanelHeader } from "./ListPrimitives";
import { type SidebarListProps } from "./types";

// ======================== Patrol 巡检列表 ========================

export function PatrolList({ refreshToken }: SidebarListProps) {
  const navigate = useNavigate();
  const [patrols, setPatrols] = useState<PatrolConfig[]>([]);

  useEffect(() => {
    listPatrols()
      .then(setPatrols)
      .catch(() => {});
  }, [refreshToken]);

  const { patrolId: activeId } = useParams();

  return (
    <>
      <PanelHeader
        title="巡检"
        action={{ label: "+ 新建", onClick: () => navigate("/patrol?new=1") }}
      />
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {patrols.length === 0 && <EmptyHint>暂无巡检任务</EmptyHint>}
        {patrols.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => navigate(`/patrol/${p.id}`)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-left transition-colors mb-0.5
              ${
                activeId === p.id
                  ? "bg-[var(--color-surface-2)] text-[var(--color-text)]"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]"
              }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                !p.enabled
                  ? "bg-[var(--color-text-dim)]"
                  : p.last_run_at
                    ? "bg-[var(--color-ok)]"
                    : "bg-[var(--color-border-strong)]"
              }`}
            />
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold truncate">{p.name}</div>
              <div className="text-[11px] text-[var(--color-text-dim)] font-mono">
                {p.schedule}
              </div>
            </div>
            {!p.enabled && (
              <span className="text-[10px] text-[var(--color-text-dim)] shrink-0">
                禁用
              </span>
            )}
          </button>
        ))}
      </div>
    </>
  );
}
