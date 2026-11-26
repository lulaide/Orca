import { useState, type FormEvent } from "react";
import { setupAdmin } from "../../api/auth";
import { setToken } from "../../api/client";
import { INPUT_CLS } from "./styles";

export function SetupPage({ onDone }: { onDone: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [baseUrl, setBaseUrl] = useState(() => window.location.origin);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setErr("两次密码不一致");
      return;
    }
    if (password.length < 6) {
      setErr("密码至少 6 位");
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      const res = await setupAdmin(username, password, baseUrl);
      setToken(res.token);
      onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "设置失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[var(--color-bg)]">
      <div className="w-full max-w-sm px-6">
        <div className="mb-8 text-center">
          <h1 className="text-[28px] font-semibold text-[var(--color-text)] mb-2">
            欢迎使用 Orca
          </h1>
          <p className="text-[14px] text-[var(--color-text-muted)]">
            初始化配置
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {err && (
            <div className="text-[13px] text-[var(--color-danger)]">{err}</div>
          )}
          <div>
            <label className="block text-[13px] text-[var(--color-text-muted)] mb-1">
              站点 URL
            </label>
            <input
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className={INPUT_CLS}
              placeholder="https://orca.example.com"
              required
            />
            <p className="text-[11px] text-[var(--color-text-dim)] mt-1">
              用于 OAuth 回调等场景，不要以 / 结尾
            </p>
          </div>
          <div>
            <label className="block text-[13px] text-[var(--color-text-muted)] mb-1">
              管理员用户名
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={INPUT_CLS}
              placeholder="admin"
              required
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
              placeholder="至少 6 位"
              required
            />
          </div>
          <div>
            <label className="block text-[13px] text-[var(--color-text-muted)] mb-1">
              确认密码
            </label>
            <input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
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
            {busy ? "创建中…" : "创建管理员"}
          </button>
        </form>
      </div>
    </div>
  );
}
