import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router";
import remarkGfm from "remark-gfm";
import {
  approveInvestigation,
  archiveInvestigation,
  createInvestigationEntry,
  diagnoseInvestigation,
  rejectInvestigation,
  unarchiveInvestigation,
  updateInvestigation,
  type InvestigationEntryType,
  type InvestigationStatus,
} from "../../api/investigations";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { formatRelativeTime } from "../../lib/timeFormat";
import { InvestigationHeader } from "./components/InvestigationHeader";
import { InvestigationTimeline } from "./components/InvestigationTimeline";
import { PipelineProgress } from "./components/PipelineProgress";
import { ResolutionSummary } from "./components/ResolutionSummary";
import { ResolveDialog } from "./components/ResolveDialog";
import { InvestigationChatDrawer } from "./InvestigationChatDrawer";
import { SeverityBadge, SeverityDot, StatusBadge } from "./investigationUI";
import { useInvestigationDetail } from "./useInvestigationDetail";

const DRAWER_LS_KEY = "orca.inv.drawer.open";

interface Props {
  id: string;
  onChanged: () => void;
}

export function InvestigationDetailPanel({ id, onChanged }: Props) {
  const navigate = useNavigate();
  const { inv, setInv, entries, err, setErr, reload } =
    useInvestigationDetail(id);
  const [busy, setBusy] = useState(false);
  const [askArchive, setAskArchive] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [editingDesc, setEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState("");
  const [askResolve, setAskResolve] = useState(false);
  const [rootCause, setRootCause] = useState("");
  const [solution, setSolution] = useState("");
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [entryType, setEntryType] = useState<InvestigationEntryType>("note");
  const [entryContent, setEntryContent] = useState("");
  const [showReject, setShowReject] = useState(false);
  const [rejectFeedback, setRejectFeedback] = useState("");
  const [drawerOpen, setDrawerOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DRAWER_LS_KEY) === "1";
    } catch {
      return false;
    }
  });
  const toggleDrawer = () => {
    setDrawerOpen((o) => {
      const next = !o;
      try {
        localStorage.setItem(DRAWER_LS_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  };

  if (err) {
    return (
      <div className="flex flex-col flex-1 min-h-0 h-full items-center justify-center">
        <div className="text-[13px] font-mono text-[var(--color-danger)]">
          {err}
        </div>
        <button
          onClick={() => navigate("/i")}
          className="mt-4 text-[12px] text-[var(--color-text-dim)] underline"
        >
          回到列表
        </button>
      </div>
    );
  }
  if (!inv) {
    return (
      <div className="flex flex-col flex-1 min-h-0 h-full items-center justify-center">
        <div className="text-[12.5px] text-[var(--color-text-dim)] italic">
          加载中…
        </div>
      </div>
    );
  }

  const archived = !!inv.archived_at;
  const resolved = inv.status === "resolved";

  const saveTitle = async () => {
    const t = titleDraft.trim();
    setEditingTitle(false);
    if (!t || t === inv.title) return;
    setBusy(true);
    try {
      const next = await updateInvestigation(id, { title: t });
      setInv(next);
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "保存失败");
    } finally {
      setBusy(false);
    }
  };
  const saveDesc = async () => {
    setEditingDesc(false);
    if (descDraft === (inv.description || "")) return;
    setBusy(true);
    try {
      const next = await updateInvestigation(id, { description: descDraft });
      setInv(next);
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "保存失败");
    } finally {
      setBusy(false);
    }
  };
  const confirmResolve = async () => {
    setAskResolve(false);
    setBusy(true);
    try {
      const u = await updateInvestigation(id, {
        status: "resolved",
        root_cause: rootCause,
        solution,
      });
      setInv(u);
      await reload();
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "保存失败");
    } finally {
      setBusy(false);
    }
  };
  const confirmArchive = async () => {
    setAskArchive(false);
    setBusy(true);
    try {
      const u = await archiveInvestigation(id);
      setInv(u);
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "归档失败");
    } finally {
      setBusy(false);
    }
  };
  const doUnarchive = async () => {
    setBusy(true);
    try {
      const u = await unarchiveInvestigation(id);
      setInv(u);
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "取消归档失败");
    } finally {
      setBusy(false);
    }
  };
  const submitEntry = async () => {
    const content = entryContent.trim();
    if (!content) return;
    setBusy(true);
    try {
      await createInvestigationEntry(id, { type: entryType, content });
      setShowAddEntry(false);
      setEntryContent("");
      setEntryType("note");
      await reload();
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "追加失败");
    } finally {
      setBusy(false);
    }
  };

  const doApprove = async () => {
    setBusy(true);
    try {
      const u = await approveInvestigation(id);
      setInv(u);
      await reload();
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "确认失败");
    } finally {
      setBusy(false);
    }
  };

  const doReject = async () => {
    setBusy(true);
    try {
      const u = await rejectInvestigation(id, rejectFeedback);
      setInv(u);
      setShowReject(false);
      setRejectFeedback("");
      await reload();
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "拒绝失败");
    } finally {
      setBusy(false);
    }
  };

  const doDiagnose = async () => {
    setBusy(true);
    try {
      const u = await diagnoseInvestigation(id);
      setInv(u);
      await reload();
      onChanged();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "触发诊断失败");
    } finally {
      setBusy(false);
    }
  };

  const canDiagnose = ["open", "resolved", "stale"].includes(inv.status);
  const isPipelineStatus = [
    "exploring",
    "explored",
    "generating",
    "evaluating",
    "awaiting_approval",
    "executing",
    "verifying",
  ].includes(inv.status);

  return (
    <div
      className={`flex flex-col flex-1 min-h-0 h-full ${archived ? "opacity-80" : ""}`}
    >
      <ConfirmDialog
        open={askArchive}
        tag="archive"
        title="归档此调查？"
        description="归档后将从“进行中”列表隐藏，可在“已归档”视图找回。对话历史中的引用仍可查阅，编辑能力会被锁定。"
        subject={inv.title}
        confirmLabel="归档"
        onConfirm={confirmArchive}
        onCancel={() => setAskArchive(false)}
      />

      {/* Header */}
      <InvestigationHeader
        entryCount={entries.length}
        drawerOpen={drawerOpen}
        onToggleDrawer={toggleDrawer}
      />

      <div className="flex flex-1 min-h-0">
        <div className="flex-1 overflow-y-auto orca-grid min-w-0">
          <div className="max-w-3xl mx-auto px-6 py-6">
            {archived && (
              <div className="mb-5 px-4 py-2.5 rounded border border-[var(--color-border-strong)] bg-[var(--color-surface)] flex items-center gap-3">
                <span className="text-[11px] font-medium text-[var(--color-text-dim)] bg-[var(--color-surface-2)] px-2 py-0.5 rounded-full">
                  已归档
                </span>
                <span className="text-[12.5px] text-[var(--color-text-muted)] flex-1">
                  此调查已于 {formatRelativeTime(inv.archived_at!)}{" "}
                  归档，内容只读。
                </span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={doUnarchive}
                  className="px-3 h-7 rounded bg-[var(--color-accent)] text-white
                  hover:bg-[var(--color-accent-hover)]
                  disabled:opacity-50 text-[12px] transition-colors"
                >
                  取消归档
                </button>
              </div>
            )}

            {/* Title */}
            <div className="mb-3 flex items-start gap-3">
              <SeverityDot severity={inv.severity} />
              <div className="flex-1 min-w-0">
                {editingTitle && !archived ? (
                  <input
                    autoFocus
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    onBlur={saveTitle}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveTitle();
                      if (e.key === "Escape") setEditingTitle(false);
                    }}
                    className="w-full font-semibold text-[18px] md:text-[24px] leading-tight text-[var(--color-text)]
                    bg-transparent border-b-2 border-[var(--color-accent)]
                    focus:outline-none pb-1"
                  />
                ) : (
                  <div className="group flex items-start gap-2">
                    <h1
                      className={`font-semibold text-[18px] md:text-[24px] leading-tight text-[var(--color-text)]
                    ${archived ? "line-through decoration-[var(--color-text-dim)]" : ""}`}
                    >
                      {inv.title}
                    </h1>
                    {!archived && (
                      <button
                        type="button"
                        onClick={() => {
                          setTitleDraft(inv.title);
                          setEditingTitle(true);
                        }}
                        className="shrink-0 mt-1 w-6 h-6 grid place-items-center rounded
                        text-[var(--color-text-dim)] opacity-0 group-hover:opacity-100
                        hover:text-[var(--color-accent)] hover:bg-[var(--color-surface-2)]
                        transition-all"
                        title="编辑标题"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        >
                          <path d="M17 3a2.83 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5z" />
                        </svg>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Meta */}
            <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-5 overflow-x-auto md:flex-wrap">
              {archived || isPipelineStatus ? (
                <StatusBadge status={inv.status} />
              ) : (
                <div className="relative">
                  <select
                    value={inv.status}
                    onChange={async (e) => {
                      const next = e.target.value as InvestigationStatus;
                      if (next === inv.status) return;
                      if (next === "resolved") {
                        setRootCause(inv.root_cause || "");
                        setSolution(inv.solution || "");
                        setAskResolve(true);
                        return;
                      }
                      setBusy(true);
                      try {
                        const u = await updateInvestigation(id, {
                          status: next,
                        });
                        setInv(u);
                        onChanged();
                      } catch (ex) {
                        setErr(ex instanceof Error ? ex.message : "更新失败");
                      } finally {
                        setBusy(false);
                      }
                    }}
                    disabled={busy}
                    className="appearance-none text-[13px] font-medium pl-3 pr-8 py-1.5 rounded-lg border cursor-pointer
                    bg-[var(--color-surface)] text-[var(--color-text)] border-[var(--color-border-strong)]
                    hover:bg-[var(--color-surface-2)] hover:border-[var(--color-accent)]
                    focus:outline-none focus:border-[var(--color-accent)]
                    disabled:opacity-50 transition-all"
                  >
                    <option value="open">待处理</option>
                    <option value="investigating">排查中</option>
                    <option value="resolved">已解决</option>
                  </select>
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[10px] text-[var(--color-text-dim)]">
                    ▾
                  </span>
                </div>
              )}
              <SeverityBadge severity={inv.severity} />
              {inv.source && (
                <span className="text-[12px] text-[var(--color-text-dim)]">
                  来源：{inv.source}
                </span>
              )}
              {inv.resolved_at && (
                <span className="text-[12px] text-[var(--color-text-dim)]">
                  {formatRelativeTime(inv.resolved_at)}解决
                </span>
              )}
              {inv.related_services && inv.related_services.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {inv.related_services.map((s) => (
                    <span
                      key={s}
                      className="text-[12px] font-mono px-1.5 py-0.5 rounded bg-[var(--color-surface-2)] text-[var(--color-text-muted)]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
              {!archived && canDiagnose && (
                <button
                  type="button"
                  onClick={doDiagnose}
                  disabled={busy}
                  className="ml-auto px-3 h-7 rounded-lg bg-[var(--color-accent)] text-white text-[12px] font-medium
                  hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {inv.status === "open" ? "开始诊断" : "重新诊断"}
                </button>
              )}
              {!archived && (
                <button
                  type="button"
                  onClick={() => setAskArchive(true)}
                  disabled={busy}
                  className={`${canDiagnose ? "" : "ml-auto "}orca-btn-secondary`}
                >
                  归档
                </button>
              )}
            </div>

            {/* Description */}
            <section className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[17px] font-semibold text-[var(--color-text)]">
                  描述
                </span>
                {!archived && !editingDesc && (
                  <button
                    type="button"
                    onClick={() => {
                      setDescDraft(inv.description || "");
                      setEditingDesc(true);
                    }}
                    className="orca-btn-link text-[12px]"
                  >
                    编辑
                  </button>
                )}
              </div>
              {editingDesc && !archived ? (
                <div>
                  <textarea
                    autoFocus
                    value={descDraft}
                    onChange={(e) => setDescDraft(e.target.value)}
                    rows={5}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--color-border-strong)]
                    bg-[var(--color-bg)] text-[14px] text-[var(--color-text)] leading-relaxed
                    focus:border-[var(--color-accent)] focus:outline-none transition-colors"
                  />
                  <div className="mt-2 flex gap-2 justify-end">
                    <button
                      onClick={() => setEditingDesc(false)}
                      className="orca-btn-secondary"
                    >
                      取消
                    </button>
                    <button
                      onClick={saveDesc}
                      disabled={busy}
                      className="orca-btn-primary"
                    >
                      保存
                    </button>
                  </div>
                </div>
              ) : (
                <div className="orca-prose">
                  {inv.description ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {inv.description}
                    </ReactMarkdown>
                  ) : (
                    <p className="text-[13px] text-[var(--color-text-dim)] italic">
                      暂无描述
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* 等待确认 banner */}
            {inv.status === "awaiting_approval" && (
              <section className="mb-6 rounded-lg border border-[var(--color-warn)]/40 bg-[var(--color-warn)]/5 px-5 py-4">
                <div className="text-[15px] font-semibold text-[var(--color-warn)] mb-2">
                  方案待确认
                </div>
                <p className="text-[13px] text-[var(--color-text-muted)] mb-4">
                  Evaluator
                  已通过方案评审，请确认是否执行修复操作。确认后系统将自动执行并验证结果。
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={doApprove}
                    disabled={busy}
                    className="px-4 h-8 rounded-lg bg-[var(--color-ok)] text-white text-[13px] font-medium
                    hover:opacity-90 disabled:opacity-50 transition-opacity"
                  >
                    确认执行
                  </button>
                  <button
                    onClick={() => setShowReject(true)}
                    disabled={busy}
                    className="px-4 h-8 rounded-lg border border-[var(--color-danger)]/40 text-[var(--color-danger)] text-[13px] font-medium
                    hover:bg-[var(--color-danger)]/5 disabled:opacity-50 transition-colors"
                  >
                    拒绝方案
                  </button>
                </div>
                {showReject && (
                  <div className="mt-4 space-y-2">
                    <textarea
                      value={rejectFeedback}
                      onChange={(e) => setRejectFeedback(e.target.value)}
                      placeholder="请说明拒绝原因和改进方向（可选）"
                      rows={3}
                      className="w-full px-3 py-2 rounded border border-[var(--color-border-strong)]
                      bg-[var(--color-bg)] text-[13px] text-[var(--color-text)] leading-relaxed
                      focus:border-[var(--color-text)] focus:outline-none transition-colors"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => {
                          setShowReject(false);
                          setRejectFeedback("");
                        }}
                        className="orca-btn-secondary"
                      >
                        取消
                      </button>
                      <button
                        onClick={doReject}
                        disabled={busy}
                        className="px-3 h-7 rounded bg-[var(--color-danger)] text-white text-[12px] font-medium disabled:opacity-50"
                      >
                        确认拒绝
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* 流水线进度 */}
            {isPipelineStatus && (
              <section className="mb-6">
                <PipelineProgress status={inv.status} />
              </section>
            )}

            {/* 解决结论 */}
            {resolved && (inv.root_cause || inv.solution) && (
              <ResolutionSummary inv={inv} />
            )}

            {/* Timeline */}
            <InvestigationTimeline
              entries={entries}
              archived={archived}
              showAddEntry={showAddEntry}
              setShowAddEntry={setShowAddEntry}
              entryType={entryType}
              setEntryType={setEntryType}
              entryContent={entryContent}
              setEntryContent={setEntryContent}
              submitEntry={submitEntry}
              busy={busy}
            />

            {/* Resolve dialog (overlay-style) */}
            {askResolve && (
              <ResolveDialog
                setAskResolve={setAskResolve}
                rootCause={rootCause}
                setRootCause={setRootCause}
                solution={solution}
                setSolution={setSolution}
                confirmResolve={confirmResolve}
                busy={busy}
              />
            )}
          </div>
        </div>
        {drawerOpen && (
          <aside className="w-[380px] shrink-0 border-l border-[var(--color-border)] flex flex-col min-h-0">
            <InvestigationChatDrawer
              investigation={inv}
              onClose={toggleDrawer}
            />
          </aside>
        )}
      </div>
    </div>
  );
}
