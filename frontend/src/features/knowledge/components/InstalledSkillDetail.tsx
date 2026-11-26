import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { updateSkill, type Skill } from "../../../api/skills";
import { mdComponents } from "../skillMarkdown";
import { TabButton } from "./TabButton";

// ---- 已安装 Skill 详情 ----

export function InstalledSkillDetail({
  skill,
  onUpdated,
}: {
  skill: Skill;
  onUpdated: () => void;
}) {
  const [tab, setTab] = useState<"content" | "refs" | "scripts">("content");
  const [expandedFile, setExpandedFile] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(skill.content);
  const [saving, setSaving] = useState(false);

  const refKeys = Object.keys(skill.references || {});
  const scriptKeys = Object.keys(skill.scripts || {});
  const meta = (skill.metadata as Record<string, unknown>) || {};
  const metaEntries = Object.entries(meta).filter(
    ([k]) => !["name", "description"].includes(k) && meta[k],
  );

  useEffect(() => {
    setTab("content");
    setExpandedFile(null);
    setEditing(false);
    setDraft(skill.content);
  }, [skill.name]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSkill(skill.name, { content: draft });
      setEditing(false);
      onUpdated();
    } catch {
      /* */
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 md:px-10 py-8">
        {/* 标题 */}
        <div className="flex items-center justify-between mb-2">
          <h1 className="font-semibold text-[22px] text-[var(--color-text)]">
            {skill.name}
          </h1>
          {skill.type === "installed" && (
            <span className="text-[11px] px-2 py-1 rounded-full bg-[var(--color-ok)]/10 text-[var(--color-ok)] border border-[var(--color-ok)]/20">
              已安装
            </span>
          )}
        </div>
        <p className="text-[13px] text-[var(--color-text-muted)] mb-3">
          {skill.description}
        </p>

        {/* 元数据 */}
        {metaEntries.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4 text-[12px]">
            {metaEntries.map(([key, val]) => (
              <div key={key} className="flex items-center gap-1.5">
                <span className="text-[var(--color-text-dim)]">{key}:</span>
                <span className="text-[var(--color-text)]">{String(val)}</span>
              </div>
            ))}
          </div>
        )}

        {skill.source && (
          <div className="text-[11px] text-[var(--color-text-dim)] mb-4">
            {skill.source}
          </div>
        )}

        {/* Tab 栏 */}
        <div className="flex gap-1 mb-6 border-b border-[var(--color-border)]">
          <TabButton
            active={tab === "content"}
            onClick={() => {
              setTab("content");
              setExpandedFile(null);
            }}
          >
            概述
          </TabButton>
          {refKeys.length > 0 && (
            <TabButton
              active={tab === "refs"}
              onClick={() => {
                setTab("refs");
                setExpandedFile(refKeys.length === 1 ? refKeys[0] : null);
              }}
            >
              References ({refKeys.length})
            </TabButton>
          )}
          {scriptKeys.length > 0 && (
            <TabButton
              active={tab === "scripts"}
              onClick={() => {
                setTab("scripts");
                setExpandedFile(scriptKeys.length === 1 ? scriptKeys[0] : null);
              }}
            >
              Scripts ({scriptKeys.length})
            </TabButton>
          )}
        </div>

        {/* 概述 */}
        {tab === "content" && (
          <div>
            {skill.type !== "installed" && (
              <div className="flex justify-end mb-4">
                {!editing ? (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="orca-btn-link text-[12px]"
                  >
                    编辑
                  </button>
                ) : null}
              </div>
            )}
            {!editing ? (
              <div className="orca-prose">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={mdComponents}
                >
                  {skill.content || "*暂无内容*"}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={20}
                  className="w-full px-3 py-2 rounded border border-[var(--color-border-strong)]
                    bg-[var(--color-bg)] text-[13px] text-[var(--color-text)]
                    focus:outline-none focus:border-[var(--color-text)]
                    font-mono leading-relaxed resize-y"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="orca-btn-primary"
                  >
                    {saving ? "保存中…" : "保存"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(skill.content);
                      setEditing(false);
                    }}
                    className="orca-btn-secondary"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* References */}
        {tab === "refs" && (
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
                      {(skill.references || {})[name] || ""}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Scripts */}
        {tab === "scripts" && (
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
                      <code>{(skill.scripts || {})[name] || ""}</code>
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
