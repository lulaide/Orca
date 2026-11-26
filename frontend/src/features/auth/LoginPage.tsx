import { useEffect, useState, type FormEvent } from "react";
import { login } from "../../api/auth";
import { setToken } from "../../api/client";
import { INPUT_CLS } from "./styles";

export function LoginPage({
  onDone,
  oauthEnabled,
  oauthProviderName,
}: {
  onDone: () => void;
  oauthEnabled: boolean;
  oauthProviderName: string;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // SSO postMessage 监听
  useEffect(() => {
    if (!oauthEnabled) return;
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "orca-sso-done" && e.data.token) {
        setToken(e.data.token);
        onDone();
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [oauthEnabled, onDone]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await login(username, password);
      setToken(res.token);
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "登录失败");
    } finally {
      setBusy(false);
    }
  };

  const handleSSO = () => {
    window.open(
      "/api/auth/oauth/authorize",
      "orca-sso",
      "width=600,height=700",
    );
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[var(--color-bg)]">
      <div className="w-full max-w-sm px-6">
        <div className="mb-8 text-center">
          <h1 className="text-[28px] font-semibold text-[var(--color-text)] mb-2">
            Orca
          </h1>
          <p className="text-[14px] text-[var(--color-text-muted)]">
            登录以继续
          </p>
        </div>

        {oauthEnabled && (
          <div className="mb-6">
            <button
              type="button"
              onClick={handleSSO}
              className="w-full h-10 rounded-md border border-[var(--color-border-strong)]
                bg-[var(--color-bg)] text-[14px] text-[var(--color-text)]
                hover:bg-[var(--color-surface-2)] transition-colors font-medium"
            >
              通过 {oauthProviderName} 登录
            </button>
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 border-t border-[var(--color-border)]" />
              <span className="text-[12px] text-[var(--color-text-dim)]">
                或用密码登录
              </span>
              <div className="flex-1 border-t border-[var(--color-border)]" />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {err && (
            <div className="text-[13px] text-[var(--color-danger)]">{err}</div>
          )}
          <div>
            <label className="block text-[13px] text-[var(--color-text-muted)] mb-1">
              用户名
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={INPUT_CLS}
              required
              autoFocus={!oauthEnabled}
            />
          </div>
          <div>
            <label className="block text-[13px] text-[var(--color-text-muted)] mb-1">
              密码
            </label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className={INPUT_CLS}
              required
            />
          </div>
          <button
            type="submit"
            disabled={busy || !username || !password}
            className="w-full h-10 rounded-md bg-[var(--color-accent)] text-white
              hover:bg-[var(--color-accent-hover)] disabled:opacity-50
              text-[14px] font-medium transition-colors"
          >
            {busy ? "登录中…" : "登录"}
          </button>
        </form>
      </div>
    </div>
  );
}
