import { type InvestigationView } from "../../../api/investigations";
import { type Module } from "../../navigation";

export interface SidebarListProps {
  module: Module;
  refreshToken: number;
  // Chat
  activeConversationId: string | null;
  onSelectConversation: (id: string | null) => void;
  // Events
  activeEventId: string | null;
  // Investigations
  activeInvestigationId: string | null;
  investigationView: InvestigationView;
  // Knowledge
  activeKnowledgeSlug: string | null;
  onSelectKnowledgeSlug: (slug: string) => void;
}
