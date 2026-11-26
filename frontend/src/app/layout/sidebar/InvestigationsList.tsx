import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  listInvestigations,
  type Investigation,
} from "../../../api/investigations";
import {
  SeverityDot,
  StatusBadge,
} from "../../../features/investigations/investigationUI";
import { ActiveBar, EmptyHint, PanelHeader } from "./ListPrimitives";
import { type SidebarListProps } from "./types";

// ======================== Investigations 调查列表 ========================

export function InvestigationsList({
  refreshToken,
  activeInvestigationId,
  investigationView,
}: SidebarListProps) {
  const navigate = useNavigate();
  const [invs, setInvs] = useState<Investigation[]>([]);

  useEffect(() => {
    listInvestigations({ view: investigationView })
      .then(setInvs)
      .catch(console.error);
  }, [refreshToken, investigationView]);

  return (
    <>
      <PanelHeader title="调查" />
      <div className="flex items-center gap-1 px-3 py-1.5 border-b border-[var(--color-border)]">
        {(["active", "resolved", "all"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => navigate(`/i?view=${v}`)}
            className={`text-[13px] font-medium px-2.5 py-1 rounded-lg transition-colors
              ${
                investigationView === v
                  ? "text-[var(--color-text)] bg-[var(--color-surface-2)]"
                  : "text-[var(--color-text-dim)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)]"
              }`}
          >
            {v === "active" ? "进行中" : v === "resolved" ? "已解决" : "全部"}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {invs.length === 0 && <EmptyHint>暂无调查</EmptyHint>}
        {invs.map((inv) => {
          const active = inv.id === activeInvestigationId;
          return (
            <button
              key={inv.id}
              type="button"
              onClick={() => navigate(`/i/${inv.id}`)}
              className={`w-full text-left relative flex items-center gap-2 pl-3 pr-2 min-w-0 py-[7px] rounded-md
                text-[12.5px] transition-colors
                ${
                  active
                    ? "bg-[var(--color-surface-2)] text-[var(--color-text)]"
                    : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]"
                }`}
            >
              {active && <ActiveBar />}
              <SeverityDot severity={inv.severity} />
              <span className="flex-1 truncate">{inv.title}</span>
              <StatusBadge status={inv.status} />
            </button>
          );
        })}
      </div>
    </>
  );
}
