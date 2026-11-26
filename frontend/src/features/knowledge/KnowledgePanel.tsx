import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import { startScan, streamScanProgress } from "../../api/knowledge";
import { getSkill, listSkills, type Skill } from "../../api/skills";
import { InstallSkillsPage } from "./components/InstallSkillsPage";
import { InstalledSkillDetail } from "./components/InstalledSkillDetail";
import { ScanLogPanel } from "./components/ScanLogPanel";
import { type ScanLogEntry } from "./types";

export function KnowledgePanel() {
  const { slug } = useParams();
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [loadedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanLog, setScanLog] = useState<ScanLogEntry[]>([]);
  const [showLog, setShowLog] = useState(false);
  const showMarket = slug === "__marketplace__";
  const selectedSkill = loadedSkill?.name === slug ? loadedSkill : null;
  const scanAbortRef = useRef<{ abort: () => void } | null>(null);
  const logIdRef = useRef(0);

  const reload = () => {
    listSkills()
      .then(setSkills)
      .catch(() => {});
  };

  useEffect(() => {
    reload();
    const handle = streamScanProgress({
      onMessage: (msg) => {
        setScanning(true);
        setShowLog(true);
        setScanLog((prev) => [
          ...prev,
          {
            id: ++logIdRef.current,
            role: (msg.role as string) || "unknown",
            content: msg.content as string,
            tool_name: msg.tool_name as string,
            tool_calls: msg.tool_calls as { name: string; arguments: string }[],
          },
        ]);
      },
      onDone: () => {
        setScanning(false);
        setShowLog(false);
        reload();
      },
      onError: (err) => {
        setScanLog((prev) => [
          ...prev,
          { id: ++logIdRef.current, role: "error", content: err },
        ]);
        setScanning(false);
      },
      onNoScan: () => {},
    });
    scanAbortRef.current = handle;
    return () => handle.abort();
  }, []);

  // 路由参数变化时加载对应技能，取消过期请求的状态更新。
  useEffect(() => {
    if (!slug || showMarket) return;
    let cancelled = false;
    getSkill(slug)
      .then((skill) => {
        if (!cancelled) setSelectedSkill(skill);
      })
      .catch(() => {
        if (!cancelled) setSelectedSkill(null);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, showMarket]);

  const handleScan = async () => {
    try {
      await startScan();
    } catch (e) {
      setScanLog([
        {
          id: ++logIdRef.current,
          role: "error",
          content: e instanceof Error ? e.message : "启动失败",
        },
      ]);
      setShowLog(true);
      return;
    }
    setScanning(true);
    setScanLog([]);
    setShowLog(true);

    const handle = streamScanProgress({
      onMessage: (msg) => {
        setScanLog((prev) => [
          ...prev,
          {
            id: ++logIdRef.current,
            role: (msg.role as string) || "unknown",
            content: msg.content as string,
            tool_name: msg.tool_name as string,
            tool_calls: msg.tool_calls as { name: string; arguments: string }[],
          },
        ]);
      },
      onDone: () => {
        setScanning(false);
        setShowLog(false);
        reload();
      },
      onError: (err) => {
        setScanLog((prev) => [
          ...prev,
          { id: ++logIdRef.current, role: "error", content: err },
        ]);
        setScanning(false);
      },
    });
    scanAbortRef.current = handle;
  };

  const empty = skills !== null && skills.length === 0 && !scanning;
  return (
    <div className="flex flex-col flex-1 min-h-0 h-full">
      {/* 顶部工具栏 */}
      <header className="flex items-center justify-between px-4 md:px-6 h-12 border-b border-[var(--color-border)] bg-[var(--color-bg)]">
        <span className="text-[14px] font-medium text-[var(--color-text)]">
          {selectedSkill ? selectedSkill.name : "技能库"}
        </span>
        <div className="flex items-center gap-2">
          {scanLog.length > 0 && (
            <button
              type="button"
              onClick={() => setShowLog(!showLog)}
              className="px-2 py-1 text-[12px] text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
            >
              {showLog ? "隐藏日志" : "查看日志"}
            </button>
          )}
          <button
            type="button"
            onClick={
              scanning ? () => scanAbortRef.current?.abort() : handleScan
            }
            className={scanning ? "orca-btn-danger" : "orca-btn-secondary"}
          >
            {scanning ? "停止" : "扫描集群"}
          </button>
        </div>
      </header>

      {/* 扫描进度条 */}
      {scanning && (
        <div className="h-1 bg-[var(--color-surface-2)]">
          <div
            className="h-full bg-[var(--color-accent)] animate-pulse"
            style={{ width: "60%" }}
          />
        </div>
      )}

      {/* 扫描日志 */}
      {showLog && scanLog.length > 0 && (
        <ScanLogPanel entries={scanLog} scanning={scanning} />
      )}

      {/* 内容区 */}
      {empty && !showLog && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md">
            <h2 className="font-semibold text-[22px] text-[var(--color-text)] mb-3">
              技能库为空
            </h2>
            <p className="text-[13px] text-[var(--color-text-muted)] leading-relaxed">
              点击"扫描集群"，Agent 会探索 Kubernetes
              集群并为每个服务生成结构化的技能文档。
            </p>
          </div>
        </div>
      )}

      {selectedSkill && !showLog && (
        <InstalledSkillDetail skill={selectedSkill} onUpdated={reload} />
      )}

      {/* Marketplace 页面 */}
      {showMarket && !showLog && <InstallSkillsPage onInstalled={reload} />}

      {!selectedSkill && !showMarket && !empty && !showLog && (
        <div className="flex-1 flex items-center justify-center text-[13px] text-[var(--color-text-dim)]">
          选择左侧技能查看详情
        </div>
      )}
    </div>
  );
}
