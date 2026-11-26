import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import {
  deletePatrol,
  getPatrol,
  listPatrolRuns,
  runPatrol,
  updatePatrol,
  type PatrolConfig,
  type PatrolRun,
} from "../../api/patrol";
import { formatRelativeTime } from "../../lib/timeFormat";
import { CreatePatrolForm } from "./components/CreatePatrolForm";
import { EditPatrolForm } from "./components/EditPatrolForm";
import { RunDetail } from "./components/RunDetail";
import { extractBrief } from "./summary";

export function PatrolPanel() {
  const navigate = useNavigate();
  const [patrol, setPatrol] = useState<PatrolConfig | null>(null);
  const [runs, setRuns] = useState<PatrolRun[]>([]);
  const [editing, setEditing] = useState(false);
  const { patrolId } = useParams();
  const [searchParams] = useSearchParams();
  const creating = searchParams.get("new") === "1";

  useEffect(() => {
    if (!patrolId) return;
    let cancelled = false;
    getPatrol(patrolId)
      .then((p) => {
        if (!cancelled) setPatrol(p);
      })
      .catch(() => {
        if (!cancelled) setPatrol(null);
      });
    listPatrolRuns(patrolId)
      .then((items) => {
        if (!cancelled) setRuns(items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [patrolId]);

  const handleToggleEnabled = async () => {
    if (!patrol) return;
    const updated = await updatePatrol(patrol.id, { enabled: !patrol.enabled });
    setPatrol(updated);
  };

  const handleRun = async () => {
    if (!patrol) return;
    await runPatrol(patrol.id);
    // 刷新运行历史
    setTimeout(
      () =>
        listPatrolRuns(patrol.id)
          .then(setRuns)
          .catch(() => {}),
      1000,
    );
  };

  const handleDelete = async () => {
    if (!patrol || !confirm(`删除巡检 "${patrol.name}"？`)) return;
    await deletePatrol(patrol.id);
    setPatrol(null);
    navigate("/patrol");
  };

  if (creating) {
    return (
      <CreatePatrolForm
        onCreated={(p) => {
          navigate(`/patrol/${p.id}`);
        }}
        onCancel={() => navigate("/patrol")}
      />
    );
  }

  if (!patrol) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <p className="text-[13px] text-[var(--color-text-dim)]">
          选择左侧巡检任务查看详情
        </p>
        <button
          type="button"
          onClick={() => navigate("/patrol?new=1")}
          className="orca-btn-primary text-[13px]"
        >
          + 新建巡检
        </button>
      </div>
    );
  }

  if (editing) {
    return (
      <EditPatrolForm
        patrol={patrol}
        onSaved={(p) => {
          setPatrol(p);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 md:px-10 py-8">
        {/* 标题栏 */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-[22px] font-semibold text-[var(--color-text)]">
            {patrol.name}
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRun}
              className="orca-btn-primary text-[12px]"
            >
              立即执行
            </button>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="orca-btn-secondary text-[12px]"
            >
              编辑
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="orca-btn-danger text-[12px]"
            >
              删除
            </button>
          </div>
        </div>

        {/* 信息区 */}
        <div className="flex flex-wrap gap-x-6 gap-y-2 mb-6 text-[13px]">
          <div className="flex items-center gap-2">
            <span className="text-[var(--color-text-dim)]">状态</span>
            <button
              type="button"
              onClick={handleToggleEnabled}
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                patrol.enabled
                  ? "bg-[var(--color-ok)]/10 text-[var(--color-ok)] border-[var(--color-ok)]/20"
                  : "bg-[var(--color-surface-2)] text-[var(--color-text-dim)] border-[var(--color-border)]"
              }`}
            >
              {patrol.enabled ? "启用" : "禁用"}
            </button>
          </div>
          <div>
            <span className="text-[var(--color-text-dim)]">Cron</span>{" "}
            <span className="font-mono text-[var(--color-text)]">
              {patrol.schedule}
            </span>
          </div>
          <div>
            <span className="text-[var(--color-text-dim)]">严重度</span>{" "}
            <span className="text-[var(--color-text)]">{patrol.severity}</span>
          </div>
          {patrol.last_run_at && (
            <div>
              <span className="text-[var(--color-text-dim)]">上次运行</span>{" "}
              <span className="text-[var(--color-text)]">
                {formatRelativeTime(patrol.last_run_at)}
              </span>
            </div>
          )}
        </div>

        {/* Prompt */}
        <div className="mb-8">
          <h2 className="text-[15px] font-semibold text-[var(--color-text)] mb-3">
            巡检指令
          </h2>
          <div className="px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[13px] text-[var(--color-text)] whitespace-pre-wrap leading-relaxed">
            {patrol.prompt}
          </div>
        </div>

        {/* 运行历史 */}
        <h2 className="text-[15px] font-semibold text-[var(--color-text)] mb-3">
          运行历史
        </h2>
        {runs.length === 0 ? (
          <p className="text-[13px] text-[var(--color-text-dim)]">
            暂无运行记录
          </p>
        ) : (
          <div className="space-y-2">
            {runs.map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-[var(--color-border)] px-4 py-3 text-[13px]"
              >
                <div className="flex items-center gap-3 mb-1">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      r.status === "completed"
                        ? "bg-[var(--color-ok)]"
                        : r.status === "running"
                          ? "bg-[var(--color-accent)] animate-pulse"
                          : "bg-[var(--color-danger)]"
                    }`}
                  />
                  <span className="text-[var(--color-text)]">
                    {formatRelativeTime(r.created_at)}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] ${
                      r.status === "completed"
                        ? "bg-[var(--color-ok)]/10 text-[var(--color-ok)]"
                        : r.status === "running"
                          ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                          : "bg-[var(--color-danger)]/10 text-[var(--color-danger)]"
                    }`}
                  >
                    {r.status === "completed"
                      ? "完成"
                      : r.status === "running"
                        ? "运行中"
                        : "失败"}
                  </span>
                  {r.duration > 0 && (
                    <span className="text-[var(--color-text-dim)]">
                      {r.duration}s
                    </span>
                  )}
                </div>
                {r.summary && (
                  <p className="text-[12px] text-[var(--color-text-muted)] mt-1 line-clamp-2">
                    {extractBrief(r.summary)}
                  </p>
                )}
                {r.error && (
                  <p className="text-[12px] text-[var(--color-danger)] mt-1">
                    {r.error}
                  </p>
                )}
                {r.conversation_id && r.status === "completed" && (
                  <RunDetail conversationId={r.conversation_id} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
