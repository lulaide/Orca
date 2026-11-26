import { useState } from "react";
import {
  connectKubeInCluster,
  disconnectKube,
  uploadKubeconfig,
} from "../../api/settings";
import { type StatusResponse } from "../../api/status";
import { Btn, Field, StatusDot } from "./components/SettingsFields";
import { INPUT_CLS } from "./styles";

// ---- K8s ----

export function KubeSection({
  status,
  onChanged,
}: {
  status: StatusResponse | null;
  onChanged: () => void;
}) {
  const kube = status?.kubernetes;
  const [showUpload, setShowUpload] = useState(false);
  const [kubeconfigText, setKubeconfigText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setErr(null);
    try {
      await fn();
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <h2 className="text-[16px] font-semibold text-[var(--color-text)] mb-3">
        Kubernetes 连接
      </h2>
      <div className="rounded-md border border-[var(--color-border)] p-4">
        <div className="flex items-center gap-3 mb-3">
          <StatusDot ok={!!kube?.connected} />
          <span className="text-[13px] text-[var(--color-text)]">
            {kube?.connected
              ? `已连接 · ${kube.mode} · ${kube.server_version}`
              : "未连接"}
          </span>
        </div>
        {kube?.last_error && (
          <div className="text-[12px] text-[var(--color-danger)] font-mono mb-3">
            {kube.last_error}
          </div>
        )}
        {err && (
          <div className="text-[12px] text-[var(--color-danger)] font-mono mb-3">
            {err}
          </div>
        )}
        <div className="flex items-center gap-2 flex-wrap">
          <Btn onClick={() => act(connectKubeInCluster)} disabled={busy}>
            集群内 ServiceAccount
          </Btn>
          <Btn onClick={() => setShowUpload(!showUpload)} disabled={busy}>
            上传 Kubeconfig
          </Btn>
          {kube?.connected && (
            <Btn onClick={() => act(disconnectKube)} disabled={busy} danger>
              断开
            </Btn>
          )}
        </div>
        {showUpload && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              act(() => uploadKubeconfig(kubeconfigText)).then(() =>
                setShowUpload(false),
              );
            }}
            className="mt-3 border-t border-[var(--color-border)] pt-3 space-y-3"
          >
            <Field label="Kubeconfig（YAML）">
              <textarea
                value={kubeconfigText}
                onChange={(e) => setKubeconfigText(e.target.value)}
                rows={8}
                className={INPUT_CLS + " resize-y"}
                required
              />
            </Field>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy || !kubeconfigText.trim()}
                className="h-8 px-4 rounded bg-[var(--color-accent)] text-[var(--color-bg)] disabled:opacity-50 text-[12px] font-medium"
              >
                {busy ? "连接中…" : "连接"}
              </button>
              <button
                type="button"
                onClick={() => setShowUpload(false)}
                className="h-8 px-3 rounded border border-[var(--color-border-strong)] text-[var(--color-text-muted)] text-[12px]"
              >
                取消
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
