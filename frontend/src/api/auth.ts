import { authFetch, getToken } from "./client";

export interface AuthStatus {
  initialized: boolean;
  oauth_enabled?: boolean;
  oauth_provider_name?: string;
  user?: { id: string; username: string; role: string };
}

export interface OAuthConfig {
  enabled: boolean;
  provider_name: string;
  issuer_url: string;
  client_id: string;
  client_secret?: string;
  scopes: string;
  groups_claim: string;
  allowed_groups: string;
}

export async function getOAuthConfig(): Promise<OAuthConfig> {
  const res = await authFetch("/api/auth/oauth/config");
  if (!res.ok) throw new Error(`oauth config: ${res.status}`);
  return res.json();
}

export async function setOAuthConfig(config: OAuthConfig): Promise<void> {
  const res = await authFetch("/api/auth/oauth/config", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error || `save oauth: ${res.status}`,
    );
  }
}

export async function getAuthStatus(): Promise<AuthStatus> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await authFetch("/api/auth/status", { headers });
  if (!res.ok) throw new Error(`auth status: ${res.status}`);
  return res.json();
}

export async function setupAdmin(
  username: string,
  password: string,
  baseUrl?: string,
): Promise<{ token: string }> {
  const res = await fetch("/api/auth/setup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, base_url: baseUrl }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error || `setup: ${res.status}`,
    );
  }
  return res.json();
}

export async function login(
  username: string,
  password: string,
): Promise<{ token: string }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error || `login: ${res.status}`,
    );
  }
  return res.json();
}
