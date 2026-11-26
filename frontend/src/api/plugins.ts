import { authFetch } from "./client";

// ---- Plugins ----

export interface PluginInfo {
  name: string;
  description: string;
  configured: boolean;
  enabled: boolean;
  has_token: boolean;
  webhook_url?: string;
}

export async function listPlugins(): Promise<PluginInfo[]> {
  const res = await authFetch("/api/plugins");
  if (!res.ok) throw new Error(`plugins: ${res.status}`);
  return res.json();
}

export interface PluginTokenInfo {
  plugin: string;
  secret_token: string;
  enabled: boolean;
}

export async function enablePlugin(name: string): Promise<void> {
  const res = await authFetch(`/api/plugins/${name}/enable`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `enable: ${res.status}`);
  }
}

export async function disablePlugin(name: string): Promise<void> {
  const res = await authFetch(`/api/plugins/${name}/disable`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `disable: ${res.status}`);
  }
}

export async function regeneratePluginToken(
  name: string,
): Promise<PluginTokenInfo> {
  const res = await authFetch(`/api/plugins/${name}/regenerate-token`, {
    method: "POST",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `regenerate token: ${res.status}`);
  }
  return res.json();
}

export async function getPluginToken(
  name: string,
): Promise<PluginTokenInfo | null> {
  const res = await authFetch(`/api/plugins/${name}/token`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`plugin token: ${res.status}`);
  return res.json();
}
