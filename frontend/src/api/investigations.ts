import { authFetch } from "./client";

// ---- Investigations ----

export type InvestigationStatus =
  | "open"
  | "investigating"
  | "resolved"
  | "stale"
  | "exploring"
  | "explored"
  | "generating"
  | "evaluating"
  | "awaiting_approval"
  | "executing"
  | "verifying";

export type InvestigationSeverity = "critical" | "warning" | "info";

export type InvestigationView = "active" | "resolved" | "archived" | "all";

export type InvestigationEntryType =
  | "discovery"
  | "action"
  | "resolution"
  | "note"
  | "report"
  | "solution"
  | "review"
  | "verification"
  | "status_change";

export interface Investigation {
  id: string;
  title: string;
  description: string;
  status: InvestigationStatus;
  severity: InvestigationSeverity;
  source: string;
  event_id?: string | null;
  related_services?: string[];
  root_cause?: string;
  solution?: string;
  archived_at?: string | null;
  created_at: string;
  updated_at: string;
  resolved_at?: string | null;
}

export interface InvestigationEntry {
  id: string;
  investigation_id: string;
  type: InvestigationEntryType;
  content: string;
  author: string;
  created_at: string;
}

export interface ListInvestigationsOpts {
  view?: InvestigationView;
  conversationId?: string;
  status?: string;
}

export async function listInvestigations(
  opts: ListInvestigationsOpts = {},
): Promise<Investigation[]> {
  const params = new URLSearchParams();
  if (opts.view) params.set("view", opts.view);
  if (opts.conversationId) params.set("conversation_id", opts.conversationId);
  if (opts.status) params.set("status", opts.status);
  const qs = params.toString();
  const res = await authFetch(`/api/investigations${qs ? "?" + qs : ""}`);
  if (!res.ok) throw new Error(`investigations: ${res.status}`);
  return res.json();
}

export async function getInvestigation(id: string): Promise<Investigation> {
  const res = await authFetch(`/api/investigations/${id}`);
  if (!res.ok) throw new Error(`investigation: ${res.status}`);
  return res.json();
}

export interface CreateInvestigationInput {
  title: string;
  description?: string;
  severity?: InvestigationSeverity;
  source?: string;
  related_services?: string[];
}

export async function createInvestigation(
  body: CreateInvestigationInput,
): Promise<Investigation> {
  const res = await authFetch("/api/investigations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `create investigation: ${res.status}`);
  }
  return res.json();
}

export interface UpdateInvestigationPatch {
  title?: string;
  description?: string;
  status?: InvestigationStatus;
  severity?: InvestigationSeverity;
  root_cause?: string;
  solution?: string;
}

export async function updateInvestigation(
  id: string,
  patch: UpdateInvestigationPatch,
): Promise<Investigation> {
  const res = await authFetch(`/api/investigations/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `update investigation: ${res.status}`);
  }
  return res.json();
}

export async function archiveInvestigation(id: string): Promise<Investigation> {
  const res = await authFetch(`/api/investigations/${id}/archive`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `archive: ${res.status}`);
  }
  return res.json();
}

export async function unarchiveInvestigation(
  id: string,
): Promise<Investigation> {
  const res = await authFetch(`/api/investigations/${id}/unarchive`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `unarchive: ${res.status}`);
  }
  return res.json();
}

export async function approveInvestigation(id: string): Promise<Investigation> {
  const res = await authFetch(`/api/investigations/${id}/approve`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `approve: ${res.status}`);
  }
  return res.json();
}

export async function rejectInvestigation(
  id: string,
  feedback?: string,
): Promise<Investigation> {
  const res = await authFetch(`/api/investigations/${id}/reject`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ feedback }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `reject: ${res.status}`);
  }
  return res.json();
}

export async function diagnoseInvestigation(
  id: string,
): Promise<Investigation> {
  const res = await authFetch(`/api/investigations/${id}/diagnose`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `diagnose: ${res.status}`);
  }
  return res.json();
}

export async function listInvestigationEntries(
  id: string,
): Promise<InvestigationEntry[]> {
  const res = await authFetch(`/api/investigations/${id}/entries`);
  if (!res.ok) throw new Error(`entries: ${res.status}`);
  return res.json();
}

export async function createInvestigationEntry(
  id: string,
  body: { type: InvestigationEntryType; content: string },
): Promise<InvestigationEntry> {
  const res = await authFetch(`/api/investigations/${id}/entries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `create entry: ${res.status}`);
  }
  return res.json();
}
