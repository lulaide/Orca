const SUGGESTIONS = [
  {
    tag: "巡检",
    title: "集群健康检查",
    sub: "扫一遍 Pod 与最近事件，挑出异常",
    prompt: "帮我做一次快速的集群健康检查，挑出任何异常情况。",
  },
  {
    tag: "概览",
    title: "kube-system 命名空间",
    sub: "列出所有 Pod 及其状态",
    prompt: "列出 kube-system 命名空间里的所有 Pod 及其状态。",
  },
  {
    tag: "排障",
    title: "排查 CrashLoopBackOff",
    sub: "找出崩溃 Pod 并深入追根因",
    prompt:
      "跨所有命名空间查一下有没有 CrashLoopBackOff 的 Pod，挑最严重的那个深入排查。",
  },
  {
    tag: "节点",
    title: "节点压力与容量",
    sub: "检查 node 状态、污点、资源水位",
    prompt: "检查节点状态——有没有 pressure 条件、污点、或者容量问题？",
  },
];

export function EmptyState({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <div className="py-10 orca-fade-in">
      <div className="mb-8">
        <div className="text-[13px] text-[var(--color-text-dim)] mb-3">
          就绪
        </div>
        <h1 className="font-semibold text-[44px] leading-[1.05] text-[var(--color-text)] mb-3">
          查点什么？
        </h1>
        <p className="text-[14px] text-[var(--color-text-muted)] max-w-md leading-relaxed">
          Orca 会调用只读工具实时排查你的 Kubernetes
          集群，挑一张卡片开始，或者自己输入问题。
        </p>
      </div>

      <div className="space-y-px border-t border-[var(--color-border)]">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.title}
            type="button"
            onClick={() => onPick(s.prompt)}
            className="group w-full text-left py-3 px-1 flex items-center gap-4
              border-b border-[var(--color-border)]
              hover:bg-[var(--color-surface)]
              transition-colors"
          >
            <span className="shrink-0 w-14 text-[13px] font-medium text-[var(--color-accent)]">
              {s.tag}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[15px] font-medium text-[var(--color-text)] mb-0.5">
                {s.title}
              </span>
              <span className="block text-[12.5px] text-[var(--color-text-dim)]">
                {s.sub}
              </span>
            </span>
            <span className="shrink-0 text-[var(--color-text-dim)] opacity-0 group-hover:opacity-100 transition-opacity text-[14px]">
              →
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
