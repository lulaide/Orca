import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { type DiscoveredSkill } from "../../../api/skills";
import { mdComponents } from "../skillMarkdown";
import { TabButton } from "./TabButton";

// ---- Skill 预览面板 ----

export function SkillPreview({
  preview,
  scannedRepo,
  selected,
  onToggle,
}: {
  preview: DiscoveredSkill;
  scannedRepo: string;
  selected: Set<string>;
  onToggle: (name: string, e: React.MouseEvent) => void;
}) {
  const [previewTab, setPreviewTab] = useState<"content" | "refs" | "scripts">(
    "content",
  );
  const [expandedFile, setExpandedFile] = useState<string | null>(null);

  const refKeys = Object.keys(preview.refs || {});
  const scriptKeys = Object.keys(preview.scripts || {});
  const fmEntries = Object.entries(preview.frontmatter || {}).filter(
    ([k]) => !["name", "description"].includes(k),
  );

  useEffect(() => {
    setPreviewTab("content");
    setExpandedFile(null);
  }, [preview.name]);

  return (
    <div className="px-6 py-6 overflow-y-auto h-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[18px] font-semibold text-[var(--color-text)]">
          {preview.name}
        </h2>
        {!preview.installed && !selected.has(preview.name) && (
          <button
            type="button"
            onClick={(e) => onToggle(preview.name, e)}
            className="orca-btn-primary text-[12px]"
          >
            选择安装
          </button>
        )}
        {selected.has(preview.name) && (
          <span className="text-[11px] px-2 py-1 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] border border-[var(--color-accent)]/20">
            已选中
          </span>
        )}
        {preview.installed && (
          <span className="text-[11px] px-2 py-1 rounded-full bg-[var(--color-ok)]/10 text-[var(--color-ok)] border border-[var(--color-ok)]/20">
            已安装
          </span>
        )}
      </div>

      {preview.description && (
        <p className="text-[13px] text-[var(--color-text-muted)] mb-3 leading-relaxed">
          {preview.description}
        </p>
      )}

      {fmEntries.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4 text-[12px]">
          {fmEntries.map(([key, val]) => (
            <div key={key} className="flex items-center gap-1.5">
              <span className="text-[var(--color-text-dim)]">{key}:</span>
              {key === "tags" ? (
                <div className="flex gap-1 flex-wrap">
                  {val
                    .split(",")
                    .map((t: string) => t.trim())
                    .filter(Boolean)
                    .map((tag: string) => (
                      <span
                        key={tag}
                        className="px-1.5 py-0.5 rounded bg-[var(--color-surface-2)] text-[var(--color-text-muted)] text-[10px]"
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              ) : (
                <span className="text-[var(--color-text)]">{val}</span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="text-[11px] text-[var(--color-text-dim)] mb-4">
        {scannedRepo}/{preview.path}
      </div>

      <div className="flex gap-1 mb-4 border-b border-[var(--color-border)]">
        <TabButton
          active={previewTab === "content"}
          onClick={() => {
            setPreviewTab("content");
            setExpandedFile(null);
          }}
        >
          概述
        </TabButton>
        {refKeys.length > 0 && (
          <TabButton
            active={previewTab === "refs"}
            onClick={() => {
              setPreviewTab("refs");
              setExpandedFile(refKeys.length === 1 ? refKeys[0] : null);
            }}
          >
            References ({refKeys.length})
          </TabButton>
        )}
        {scriptKeys.length > 0 && (
          <TabButton
            active={previewTab === "scripts"}
            onClick={() => {
              setPreviewTab("scripts");
              setExpandedFile(scriptKeys.length === 1 ? scriptKeys[0] : null);
            }}
          >
            Scripts ({scriptKeys.length})
          </TabButton>
        )}
      </div>

      {previewTab === "content" && preview.content && (
        <div className="orca-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
            {preview.content}
          </ReactMarkdown>
        </div>
      )}

      {previewTab === "refs" && (
        <div className="space-y-2">
          {refKeys.map((name) => (
            <div
              key={name}
              className="rounded-lg border border-[var(--color-border)]"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedFile(expandedFile === name ? null : name)
                }
                className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-[var(--color-surface-2)] transition-colors"
              >
                <span className="text-[13px] font-medium text-[var(--color-text)]">
                  {name}
                </span>
                <span className="text-[11px] text-[var(--color-text-dim)]">
                  {expandedFile === name ? "▾" : "▸"}
                </span>
              </button>
              {expandedFile === name && (
                <div className="border-t border-[var(--color-border)] px-4 py-3 orca-prose text-[13px]">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={mdComponents}
                  >
                    {(preview.refs || {})[name] || ""}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {previewTab === "scripts" && (
        <div className="space-y-2">
          {scriptKeys.map((name) => (
            <div
              key={name}
              className="rounded-lg border border-[var(--color-border)]"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedFile(expandedFile === name ? null : name)
                }
                className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-[var(--color-surface-2)] transition-colors"
              >
                <span className="text-[13px] font-medium font-mono text-[var(--color-text)]">
                  {name}
                </span>
                <span className="text-[11px] text-[var(--color-text-dim)]">
                  {expandedFile === name ? "▾" : "▸"}
                </span>
              </button>
              {expandedFile === name && (
                <div className="border-t border-[var(--color-border)]">
                  <pre className="px-4 py-3 overflow-x-auto text-[12px] leading-relaxed bg-[var(--color-surface-2)]">
                    <code>{(preview.scripts || {})[name] || ""}</code>
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
