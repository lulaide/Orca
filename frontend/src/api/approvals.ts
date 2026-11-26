import { authFetch } from "./client";

// ---- Action Approval ----

export async function approveAction(id: string): Promise<void> {
  const res = await authFetch(`/api/actions/${id}/approve`, { method: "POST" });
  if (!res.ok) throw new Error(`approve: ${res.status}`);
}

export async function rejectAction(id: string): Promise<void> {
  const res = await authFetch(`/api/actions/${id}/reject`, { method: "POST" });
  if (!res.ok) throw new Error(`reject: ${res.status}`);
}
