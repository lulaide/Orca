import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** 渲染结构化 solution entry（JSON: {description, actions}），fallback 到纯 markdown */
export function SolutionContent({ content }: { content: string }) {
  try {
    const parsed = JSON.parse(content) as {
      description?: string;
      actions?: { tool: string; args: string }[];
      commands?: string[]; // 兼容旧格式
    };
    return (
      <>
        {parsed.description && (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {parsed.description}
          </ReactMarkdown>
        )}
        {parsed.actions && parsed.actions.length > 0 && (
          <div className="mt-3">
            <div className="text-[12px] font-semibold text-[var(--color-text-muted)] mb-1.5">
              审批后将执行以下操作：
            </div>
            <div className="space-y-1.5">
              {parsed.actions.map((action, i) => {
                let argsDisplay = action.args;
                try {
                  argsDisplay = JSON.stringify(
                    JSON.parse(action.args),
                    null,
                    2,
                  );
                } catch {}
                return (
                  <div
                    key={i}
                    className="rounded bg-[var(--color-bg)] border border-[var(--color-border)] px-3 py-2"
                  >
                    <code className="text-[12px] font-mono font-semibold text-[var(--color-accent)]">
                      {action.tool}
                    </code>
                    <pre className="text-[11px] font-mono text-[var(--color-text-muted)] mt-1 whitespace-pre-wrap">
                      {argsDisplay}
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {parsed.commands && parsed.commands.length > 0 && (
          <div className="mt-3">
            <div className="text-[12px] font-semibold text-[var(--color-text-muted)] mb-1.5">
              审批后将执行以下命令：
            </div>
            <div className="space-y-1">
              {parsed.commands.map((cmd, i) => (
                <code
                  key={i}
                  className="block px-3 py-1.5 rounded bg-[var(--color-bg)] text-[12px] font-mono text-[var(--color-text)] border border-[var(--color-border)]"
                >
                  {cmd}
                </code>
              ))}
            </div>
          </div>
        )}
      </>
    );
  } catch {
    return <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>;
  }
}
