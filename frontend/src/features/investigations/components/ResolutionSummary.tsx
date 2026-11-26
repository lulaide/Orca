import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { type Investigation } from "../../../api/investigations";

interface Props {
  inv: Investigation;
}
export function ResolutionSummary({ inv }: Props) {
  return (
    <section className="mb-6 rounded-lg border border-[var(--color-ok)]/40 bg-[var(--color-ok)]/5 px-5 py-4">
      <div className="text-[15px] font-semibold text-[var(--color-ok)] mb-3">
        已解决
      </div>
      {inv.root_cause && (
        <div className="mb-3">
          <div className="text-[13px] text-[var(--color-text-muted)] font-semibold mb-1">
            根因
          </div>
          <div className="orca-prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {inv.root_cause}
            </ReactMarkdown>
          </div>
        </div>
      )}
      {inv.solution && (
        <div>
          <div className="text-[13px] text-[var(--color-text-muted)] font-semibold mb-1">
            解决方案
          </div>
          <div className="orca-prose">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {inv.solution}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </section>
  );
}
