import { authFetch } from "./client";
import {
  type Investigation,
  type InvestigationSeverity,
} from "./investigations";

// ---- Events ----

export interface OrcaEvent {
  id: string;
  source: string;
  severity: InvestigationSeverity;
  title: string;
  payload: unknown;
  related_services?: string[];
  dedup_key?: string;
  processed_at?: string | null;
  agent_summary?: string;
  conversation_id?: string;
  created_at: string;
}

export interface ListEventsOpts {
  source?: string;
  severity?: string;
  processed?: boolean;
  limit?: number;
}

export async function listEvents(
  opts: ListEventsOpts = {},
): Promise<OrcaEvent[]> {
  const params = new URLSearchParams();
  if (opts.source) params.set("source", opts.source);
  if (opts.severity) params.set("severity", opts.severity);
  if (opts.processed !== undefined)
    params.set("processed", opts.processed ? "true" : "false");
  if (opts.limit) params.set("limit", String(opts.limit));
  const qs = params.toString();
  const res = await authFetch(`/api/events${qs ? "?" + qs : ""}`);
  if (!res.ok) throw new Error(`events: ${res.status}`);
  return res.json();
}

export interface EventDetail {
  event: OrcaEvent;
  investigations: Investigation[];
}

export async function getEvent(id: string): Promise<EventDetail> {
  const res = await authFetch(`/api/events/${id}`);
  if (!res.ok) throw new Error(`event: ${res.status}`);
  return res.json();
}
