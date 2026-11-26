import { useNavigate, useOutletContext, useParams } from "react-router";
import { ChatPanel } from "../features/chat/ChatPanel";
import { EventDetailPanel } from "../features/events/EventDetailPanel";
import { InvestigationDetailPanel } from "../features/investigations/InvestigationDetailPanel";
import { PatrolPanel } from "../features/patrol/PatrolPanel";
import { SettingsPanel } from "../features/settings/SettingsPanel";
import { type AppContext } from "./context";

export function ChatRoute() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { bumpRefresh } = useOutletContext<AppContext>();
  return (
    <ChatPanel
      conversationId={conversationId ?? null}
      onConversationCreated={(id) => {
        void navigate(`/c/${id}`, { replace: true });
        bumpRefresh();
      }}
      onConversationUpdated={bumpRefresh}
    />
  );
}

export function EventRoute() {
  const { eventId } = useParams();
  return eventId ? (
    <EventDetailPanel id={eventId} />
  ) : (
    <SelectionHint>选择左侧事件查看详情</SelectionHint>
  );
}

export function InvestigationRoute() {
  const { investigationId } = useParams();
  const { bumpRefresh } = useOutletContext<AppContext>();
  return investigationId ? (
    <InvestigationDetailPanel id={investigationId} onChanged={bumpRefresh} />
  ) : (
    <SelectionHint>选择左侧调查查看详情</SelectionHint>
  );
}

export function SettingsRoute() {
  const { refreshToken } = useOutletContext<AppContext>();
  return <SettingsPanel refreshToken={refreshToken} />;
}

export function PatrolRoute() {
  const { patrolId } = useParams();
  return <PatrolPanel key={patrolId ?? "list"} />;
}

function SelectionHint({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 flex items-center justify-center text-[13px] text-[var(--color-text-dim)]">
      {children}
    </div>
  );
}
