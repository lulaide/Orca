import { useState } from "react";
import {
  installSkillsFromRepo,
  scanRepo,
  type DiscoveredSkill,
} from "../../../api/skills";
import { SkillPreview } from "./SkillPreview";

// ---- 安装技能页面 ----

export function InstallSkillsPage({
  onInstalled,
}: {
  onInstalled: () => void;
}) {
  const [repoInput, setRepoInput] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scannedRepo, setScannedRepo] = useState("");
  const [skills, setSkills] = useState<DiscoveredSkill[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [installing, setInstalling] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    installed: string[];
    errors: string[];
  } | null>(null);
  const [preview, setPreview] = useState<DiscoveredSkill | null>(null);

  const handleScan = async () => {
    if (!repoInput.trim()) return;
    setScanning(true);
    setError("");
    setSkills([]);
    setSelected(new Set());
    setResult(null);
    setPreview(null);
    try {
      const res = await scanRepo(repoInput.trim());
      setScannedRepo(res.repo);
      setSkills(res.skills);
    } catch (e) {
      setError(e instanceof Error ? e.message : "扫描失败");
    }
    setScanning(false);
  };

  const toggleSelect = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const selectAll = () => {
    const filtered = filteredSkills();
    const notInstalled = filtered.filter((s) => !s.installed);
    if (notInstalled.every((s) => selected.has(s.name))) {
      setSelected((prev) => {
        const next = new Set(prev);
        notInstalled.forEach((s) => next.delete(s.name));
        return next;
      });
    } else {
      setSelected((prev) => {
        const next = new Set(prev);
        notInstalled.forEach((s) => next.add(s.name));
        return next;
      });
    }
  };

  const handleInstall = async () => {
    if (selected.size === 0) return;
    setInstalling(true);
    setResult(null);
    try {
      const toInstall = skills
        .filter((s) => selected.has(s.name))
        .map((s) => ({ name: s.name, path: s.path }));
      const res = await installSkillsFromRepo(scannedRepo, toInstall);
      setResult(res);
      onInstalled();
      const updated = skills.map((s) => ({
        ...s,
        installed: s.installed || res.installed.includes(s.name),
      }));
      setSkills(updated);
      setSelected(new Set());
    } catch (e) {
      setError(e instanceof Error ? e.message : "安装失败");
    }
    setInstalling(false);
  };

  const filteredSkills = () => {
    if (!search.trim()) return skills;
    const q = search.toLowerCase();
    return skills.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q),
    );
  };

  const filtered = filteredSkills();
  const notInstalledCount = filtered.filter((s) => !s.installed).length;

  return (
    <div className="flex-1 flex min-h-0">
      {/* 左侧列表 */}
      <div className="flex-1 overflow-y-auto border-r border-[var(--color-border)]">
        <div className="px-6 py-6">
          <h1 className="text-[20px] font-semibold text-[var(--color-text)] mb-1">
            安装技能
          </h1>
          <p className="text-[12px] text-[var(--color-text-muted)] mb-5">
            从 GitHub 仓库安装遵循{" "}
            <a
              href="https://agentskills.io"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--color-accent)] hover:underline"
            >
              SKILL.md 开放标准
            </a>{" "}
            的技能
          </p>

          <div className="flex gap-2 mb-5">
            <input
              value={repoInput}
              onChange={(e) => setRepoInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleScan()}
              placeholder="GitHub 仓库，如 anthropics/skills"
              className="flex-1 px-3 py-2 rounded-lg border border-[var(--color-border-strong)]
                bg-[var(--color-bg)] text-[13px] text-[var(--color-text)]
                focus:border-[var(--color-accent)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleScan}
              disabled={scanning || !repoInput.trim()}
              className="orca-btn-primary text-[12px] px-4"
            >
              {scanning ? "扫描中…" : "扫描"}
            </button>
          </div>

          {error && (
            <div className="text-[12px] text-[var(--color-danger)] mb-3">
              {error}
            </div>
          )}

          {result && result.installed.length > 0 && (
            <div className="rounded-lg border border-[var(--color-ok)]/40 bg-[var(--color-ok)]/5 px-3 py-2 mb-3 text-[12px] text-[var(--color-ok)]">
              已安装 {result.installed.length} 个技能
            </div>
          )}

          {skills.length > 0 && (
            <>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-semibold text-[var(--color-text)]">
                  发现 {skills.length} 个技能
                </span>
                <div className="flex items-center gap-2">
                  {notInstalledCount > 0 && (
                    <button
                      type="button"
                      onClick={selectAll}
                      className="text-[11px] text-[var(--color-accent)] hover:underline"
                    >
                      {filtered
                        .filter((s) => !s.installed)
                        .every((s) => selected.has(s.name))
                        ? "取消全选"
                        : "全选"}
                    </button>
                  )}
                  {selected.size > 0 && (
                    <button
                      type="button"
                      onClick={handleInstall}
                      disabled={installing}
                      className="orca-btn-primary text-[11px] px-3 py-1"
                    >
                      {installing ? "…" : `安装 (${selected.size})`}
                    </button>
                  )}
                </div>
              </div>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索…"
                className="w-full px-3 py-1.5 rounded border border-[var(--color-border)]
                  bg-[var(--color-bg)] text-[12px] text-[var(--color-text)]
                  focus:border-[var(--color-accent)] focus:outline-none mb-2"
              />

              <div className="space-y-0.5">
                {filtered.map((sk) => (
                  <div
                    key={sk.name}
                    onClick={() => setPreview(sk)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer transition-colors
                      ${preview?.name === sk.name ? "bg-[var(--color-surface-2)]" : "hover:bg-[var(--color-surface-2)]/50"}`}
                  >
                    {/* 复选框 */}
                    <div
                      onClick={(e) => !sk.installed && toggleSelect(sk.name, e)}
                      className={`w-4 h-4 rounded border-2 shrink-0 flex items-center justify-center cursor-pointer
                        ${
                          sk.installed
                            ? "border-[var(--color-ok)] bg-[var(--color-ok)]"
                            : selected.has(sk.name)
                              ? "border-[var(--color-accent)] bg-[var(--color-accent)]"
                              : "border-[var(--color-border-strong)] hover:border-[var(--color-accent)]"
                        }`}
                    >
                      {(sk.installed || selected.has(sk.name)) && (
                        <svg
                          viewBox="0 0 12 12"
                          className="w-2.5 h-2.5 text-white"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <polyline points="2 6 5 9 10 3" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-semibold text-[var(--color-text)] truncate">
                          {sk.name}
                        </span>
                        {sk.installed && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[var(--color-ok)]/10 text-[var(--color-ok)] shrink-0">
                            已安装
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[var(--color-text-dim)] truncate mt-0.5">
                        {(sk.description || "").slice(0, 80)}
                        {(sk.description || "").length > 80 ? "…" : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {scanning && (
            <div className="text-center py-12">
              <div className="inline-block w-5 h-5 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-[12px] text-[var(--color-text-dim)]">
                正在扫描仓库…
              </p>
            </div>
          )}

          {!scanning && skills.length === 0 && !error && (
            <div className="text-center py-12 text-[12px] text-[var(--color-text-dim)]">
              输入 GitHub 仓库地址，扫描发现可安装的技能
            </div>
          )}
        </div>
      </div>

      {/* 右侧预览 */}
      <div className="w-1/2 overflow-y-auto hidden md:block">
        {preview ? (
          <SkillPreview
            preview={preview}
            scannedRepo={scannedRepo}
            selected={selected}
            onToggle={toggleSelect}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-[13px] text-[var(--color-text-dim)]">
            点击左侧技能查看详情
          </div>
        )}
      </div>
    </div>
  );
}
