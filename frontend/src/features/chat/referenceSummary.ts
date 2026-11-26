import { type ReferencedInvestigation } from "../../api/chat";
import { type Investigation } from "../../api/investigations";

export function toRefSummary(inv: Investigation): ReferencedInvestigation {
  return {
    id: inv.id,
    title: inv.title,
    severity: inv.severity,
    status: inv.status,
  };
}
