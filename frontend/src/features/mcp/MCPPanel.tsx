import { useEffect, useState } from "react";
import { listMCPConnections, type MCPConnectionInfo } from "../../api/mcp";
import { AddConnectionForm } from "./components/AddConnectionForm";
import { ConnectionRow } from "./components/ConnectionRow";

export function MCPPanel() {
  const [conns, setConns] = useState<MCPConnectionInfo[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const reload = () => {
    listMCPConnections()
      .then((data) => {
        setConns(data);
        setErr(null);
      })
      .catch((e) => setErr(e.message));
  };

  useEffect(() => {
    reload();
  }, []);

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "orca-mcp-oauth-done") reload();
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  return (
    <div className="flex-1 overflow-y-auto pb-14 md:pb-0">
      <div className="max-w-3xl mx-auto px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[var(--color-text)]">
              工具
            </h1>
            <p className="text-[13px] text-[var(--color-text-muted)] mt-1">
              连接外部 MCP Server，扩展 Agent 能力。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="h-8 px-3 rounded border border-[var(--color-border-strong)]
              bg-[var(--color-bg)] hover:bg-[var(--color-accent-soft)]
              hover:border-[var(--color-accent)]
              text-[13px] text-[var(--color-text)] font-mono transition-colors"
          >
            + 添加
          </button>
        </div>

        {err && (
          <div className="text-[13px] text-[var(--color-danger)] font-mono mb-4">
            {err}
          </div>
        )}
        {showAdd && (
          <AddConnectionForm
            onCreated={() => {
              setShowAdd(false);
              reload();
            }}
          />
        )}

        {conns === null && !err && (
          <div className="text-[12.5px] text-[var(--color-text-dim)] italic">
            加载中…
          </div>
        )}
        {conns && conns.length === 0 && !showAdd && (
          <div className="py-6 text-center text-[13px] text-[var(--color-text-dim)]">
            还没有配置任何 MCP 连接。点击"+ 添加"开始。
          </div>
        )}
        {conns && conns.length > 0 && (
          <div className="space-y-2">
            {conns.map((conn) => (
              <ConnectionRow key={conn.id} conn={conn} onChanged={reload} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
