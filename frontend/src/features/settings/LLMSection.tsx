import { useState, type FormEvent } from "react";
import { testLLMConnection, updateLLMSettings } from "../../api/settings";
import { type StatusResponse } from "../../api/status";
import { Field, StatusDot } from "./components/SettingsFields";
import { INPUT_CLS } from "./styles";

// ---- LLM ----

export function LLMSection({
  status,
  onSaved,
}: {
  status: StatusResponse | null;
  onSaved: () => void;
}) {
  const llm = status?.llm;
  const [editing, setEditing] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    reply?: string;
    error?: string;
  } | null>(null);
  const [provider, setProvider] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [maxIter, setMaxIter] = useState(20);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const startEdit = () => {
    if (llm) {
      setProvider(llm.provider || "openai");
      setEndpoint(llm.endpoint || "");
      setModel(llm.model || "");
      setMaxIter(llm.max_iterations || 20);
    }
    setApiKey("");
    setErr(null);
    setEditing(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await updateLLMSettings({
        provider,
        endpoint: endpoint || undefined,
        api_key: apiKey,
        model,
        max_iterations: maxIter,
      });
      setEditing(false);
      onSaved();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "保存失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <h2 className="text-[16px] font-semibold text-[var(--color-text)] mb-3">
        LLM 配置
      </h2>
      <div className="rounded-md border border-[var(--color-border)] p-4">
        <div className="flex items-center gap-3 mb-3">
          <StatusDot ok={!!llm?.configured} />
          <span className="text-[13px] text-[var(--color-text)]">
            {llm?.configured ? `${llm.provider} / ${llm.model}` : "未配置"}
          </span>
          {!editing && (
            <div className="ml-auto flex items-center gap-2">
              {llm?.configured && (
                <button
                  type="button"
                  disabled={testing}
                  onClick={async () => {
                    setTesting(true);
                    setTestResult(null);
                    try {
                      setTestResult(await testLLMConnection());
                    } catch (e) {
                      setTestResult({
                        ok: false,
                        error: e instanceof Error ? e.message : "失败",
                      });
                    } finally {
                      setTesting(false);
                    }
                  }}
                  className="orca-btn-link text-[12px] text-[var(--color-text-muted)] disabled:opacity-50"
                >
                  {testing ? "测试中…" : "测试连接"}
                </button>
              )}
              <button
                type="button"
                onClick={startEdit}
                className="orca-btn-link text-[12px]"
              >
                {llm?.configured ? "修改" : "配置"}
              </button>
            </div>
          )}
        </div>
        {llm?.last_error && (
          <div className="text-[12px] text-[var(--color-danger)] font-mono mb-3">
            {llm.last_error}
          </div>
        )}
        {testResult && (
          <div
            className={`text-[12px] font-mono mb-3 ${testResult.ok ? "text-[var(--color-ok)]" : "text-[var(--color-danger)]"}`}
          >
            {testResult.ok
              ? `连接正常 — ${testResult.reply?.slice(0, 80)}`
              : `失败 — ${testResult.error}`}
          </div>
        )}
        {editing && (
          <form
            onSubmit={handleSave}
            className="space-y-3 border-t border-[var(--color-border)] pt-3"
          >
            {err && (
              <div className="text-[12px] text-[var(--color-danger)] font-mono">
                {err}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Provider *">
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className={INPUT_CLS}
                >
                  <option value="openai">OpenAI (兼容)</option>
                  <option value="anthropic">Anthropic</option>
                </select>
              </Field>
              <Field label="Model *">
                <input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="gpt-4o"
                  className={INPUT_CLS}
                  required
                />
              </Field>
            </div>
            <Field label="Endpoint（留空用默认）">
              <input
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                className={INPUT_CLS}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="API Key *">
                <input
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  type="password"
                  placeholder="sk-..."
                  className={INPUT_CLS}
                  required
                />
              </Field>
              <Field label="最大迭代轮数">
                <input
                  value={maxIter}
                  onChange={(e) => setMaxIter(Number(e.target.value))}
                  type="number"
                  min={1}
                  max={200}
                  className={INPUT_CLS}
                />
              </Field>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={busy || !provider || !model || !apiKey}
                className="h-8 px-4 rounded bg-[var(--color-accent)] text-[var(--color-bg)] disabled:opacity-50 text-[12px] font-medium"
              >
                {busy ? "保存中…" : "保存"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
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
