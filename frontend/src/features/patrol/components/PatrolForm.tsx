// ---- 共用表单字段 ----

export function PatrolForm({
  name,
  schedule,
  prompt,
  severity,
  onNameChange,
  onScheduleChange,
  onPromptChange,
  onSeverityChange,
}: {
  name: string;
  schedule: string;
  prompt: string;
  severity: string;
  onNameChange: (v: string) => void;
  onScheduleChange: (v: string) => void;
  onPromptChange: (v: string) => void;
  onSeverityChange: (v: string) => void;
}) {
  const INPUT_CLS =
    "w-full px-3 py-2 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] text-[13px] text-[var(--color-text)] focus:border-[var(--color-accent)] focus:outline-none";

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="text-[12px] font-medium text-[var(--color-text-dim)] mb-1 block">
          名称
        </span>
        <input
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="集群健康检查"
          className={INPUT_CLS}
        />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="text-[12px] font-medium text-[var(--color-text-dim)] mb-1 block">
            Cron 表达式
          </span>
          <input
            value={schedule}
            onChange={(e) => onScheduleChange(e.target.value)}
            placeholder="0 */6 * * *"
            className={INPUT_CLS + " font-mono"}
          />
          <span className="text-[11px] text-[var(--color-text-dim)] mt-1 block">
            每6小时: 0 */6 * * * · 每天9点: 0 9 * * * · 每小时: 0 * * * *
          </span>
        </label>
        <label className="block">
          <span className="text-[12px] font-medium text-[var(--color-text-dim)] mb-1 block">
            严重度
          </span>
          <select
            value={severity}
            onChange={(e) => onSeverityChange(e.target.value)}
            className={INPUT_CLS}
          >
            <option value="info">信息</option>
            <option value="warning">警告</option>
            <option value="critical">严重</option>
          </select>
        </label>
      </div>
      <label className="block">
        <span className="text-[12px] font-medium text-[var(--color-text-dim)] mb-1 block">
          巡检指令
        </span>
        <textarea
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          rows={8}
          placeholder="检查集群整体健康状态：&#10;1. 所有节点是否 Ready&#10;2. 是否有异常 Pod&#10;..."
          className={INPUT_CLS + " resize-y leading-relaxed"}
        />
      </label>
    </div>
  );
}
