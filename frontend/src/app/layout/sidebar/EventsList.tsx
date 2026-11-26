import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { listEvents, type OrcaEvent } from "../../../api/events";
import { SeverityDot } from "../../../features/investigations/investigationUI";
import { ActiveBar, EmptyHint, PanelHeader } from "./ListPrimitives";
import { formatShort } from "./formatShort";
import { type SidebarListProps } from "./types";

// ======================== Events 事件列表 ========================

export function EventsList({ refreshToken, activeEventId }: SidebarListProps) {
  const navigate = useNavigate();
  const [events, setEvents] = useState<OrcaEvent[]>([]);

  useEffect(() => {
    listEvents({ limit: 50 }).then(setEvents).catch(console.error);
  }, [refreshToken]);

  return (
    <>
      <PanelHeader title="事件" />
      <div className="flex-1 overflow-y-auto px-2 py-1">
        {events.length === 0 && <EmptyHint>暂无事件</EmptyHint>}
        {events.map((ev) => {
          const active = ev.id === activeEventId;
          const processed = !!ev.processed_at;
          return (
            <button
              key={ev.id}
              type="button"
              onClick={() => navigate(`/events/${ev.id}`)}
              className={`w-full text-left relative flex items-center gap-2 pl-3 pr-2 min-w-0 py-[7px] rounded-md
                text-[12.5px] transition-colors
                ${
                  active
                    ? "bg-[var(--color-surface-2)] text-[var(--color-text)]"
                    : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text)]"
                }`}
            >
              {active && <ActiveBar />}
              <SeverityDot severity={ev.severity} />
              <span className="flex-1 truncate">{ev.title}</span>
              <span className="shrink-0 text-[11px] text-[var(--color-text-dim)]">
                {formatShort(ev.created_at)}
              </span>
              {!processed && (
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-warn)] shrink-0" />
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
