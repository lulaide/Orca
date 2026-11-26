import { authFetch } from "./client";

// ---- Status ----

export interface StatusResponse {
  llm: {
    provider: string;
    model: string;
    endpoint: string;
    max_iterations: number;
    configured: boolean;
    last_error: string;
    configured_at: string;
  };
  kubernetes: {
    mode: string;
    connected: boolean;
    server_version: string;
    last_error: string;
    connected_at: string;
  };
  tools: string[];
}

export async function getStatus(): Promise<StatusResponse> {
  const res = await authFetch("/api/status");
  if (!res.ok) throw new Error(`status: ${res.status}`);
  return res.json();
}
