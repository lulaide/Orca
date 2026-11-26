import { ChatList } from "./sidebar/ChatList";
import { EventsList } from "./sidebar/EventsList";
import { InvestigationsList } from "./sidebar/InvestigationsList";
import { PatrolList } from "./sidebar/PatrolList";
import { SkillList } from "./sidebar/SkillList";
import { type SidebarListProps } from "./sidebar/types";

export function SecondaryPanel(props: SidebarListProps) {
  return (
    <aside className="w-full md:w-64 shrink-0 flex flex-col h-full border-r border-[var(--color-border)] bg-[var(--color-surface)] pb-14 md:pb-0 overflow-hidden">
      {props.module === "chat" && <ChatList {...props} />}
      {props.module === "events" && <EventsList {...props} />}
      {props.module === "investigations" && <InvestigationsList {...props} />}
      {props.module === "knowledge" && <SkillList {...props} />}
      {props.module === "patrol" && <PatrolList {...props} />}
    </aside>
  );
}
