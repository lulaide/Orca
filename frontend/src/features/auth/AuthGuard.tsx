import { useEffect, useState } from "react";
import { getAuthStatus, type AuthStatus } from "../../api/auth";
import { LoginPage } from "./LoginPage";
import { SetupPage } from "./SetupPage";

interface Props {
  children: React.ReactNode;
  onUser: (user: AuthStatus["user"]) => void;
}

export function AuthGuard({ children, onUser }: Props) {
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const check = () => {
    setLoading(true);
    getAuthStatus()
      .then((s) => {
        setStatus(s);
        if (s.user) onUser(s.user);
      })
      .catch(() => setStatus({ initialized: false }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    check();
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[var(--color-bg)]">
        <div className="text-[14px] text-[var(--color-text-dim)]">加载中…</div>
      </div>
    );
  }

  // 未初始化 → 设置管理员
  if (status && !status.initialized) {
    return <SetupPage onDone={check} />;
  }

  // 已初始化但未登录
  if (status && status.initialized && !status.user) {
    return (
      <LoginPage
        onDone={check}
        oauthEnabled={!!status.oauth_enabled}
        oauthProviderName={status.oauth_provider_name || "SSO"}
      />
    );
  }

  // 已登录
  return <>{children}</>;
}
