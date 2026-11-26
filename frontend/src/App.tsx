import { useState } from "react";
import { Outlet, useMatches, useNavigate, useSearchParams } from "react-router";
import { AuthGuard } from "./components/AuthGuard";
import { IconRail, type Module } from "./components/IconRail";
import { SecondaryPanel } from "./components/SecondaryPanel";
import type { AuthStatus, InvestigationView } from "./api";
import type { AppContext } from "./appContext";

const MODULES_WITH_PANEL: Module[] = [
  "chat",
  "events",
  "investigations",
  "knowledge",
  "patrol",
];

function App() {
  const navigate = useNavigate();
  const matches = useMatches();
  const match = matches[matches.length - 1];
  const module = (match.handle as { module: Module }).module;
  const { conversationId, eventId, investigationId, slug, patrolId } =
    match.params;
  const [searchParams] = useSearchParams();
  const view = searchParams.get("view");
  const investigationView: InvestigationView =
    module === "investigations" &&
    !investigationId &&
    (view === "active" ||
      view === "resolved" ||
      view === "archived" ||
      view === "all")
      ? view
      : "active";
  const [refreshToken, setRefreshToken] = useState(0);
  const [currentUser, setCurrentUser] = useState<AuthStatus["user"]>(undefined);
  const bumpRefresh = () => setRefreshToken((value) => value + 1);
  const handleModuleSelect = (module: Module) => {
    const paths: Record<Module, string> = {
      home: "/",
      chat: "/c",
      events: "/events",
      investigations: "/i",
      knowledge: "/knowledge",
      patrol: "/patrol",
      triggers: "/triggers",
      mcp: "/mcp",
      notifications: "/notifications",
      settings: "/settings",
    };
    void navigate(paths[module]);
  };
  const handleSelectConversation = (id: string | null) => {
    void navigate(id ? `/c/${id}` : "/c");
  };
  const handleSelectKnowledgeSlug = (slug: string) => {
    void navigate(`/knowledge/${encodeURIComponent(slug)}`);
  };
  const hasSecondaryPanel = MODULES_WITH_PANEL.includes(module);
  const activeConversationId = conversationId ?? null;
  const activeEventId = eventId ?? null;
  const activeInvestigationId = investigationId ?? null;
  const activeKnowledgeSlug = slug ?? null;
  const hasDetail = Boolean(
    conversationId ||
    eventId ||
    investigationId ||
    slug ||
    patrolId ||
    (module === "patrol" && searchParams.get("new") === "1"),
  );

  return (
    <AuthGuard onUser={setCurrentUser}>
      <div className="flex w-full h-full bg-[var(--color-bg)] overflow-x-hidden">
        {/* 桌面侧栏 */}
        <div className="hidden md:flex">
          <IconRail
            active={module}
            onSelect={handleModuleSelect}
            username={currentUser?.username}
          />
        </div>

        {/* 二级面板：桌面常驻，移动端全屏（无详情时显示） */}
        {hasSecondaryPanel && (
          <div className={`${hasDetail ? "hidden md:flex" : "flex"} md:flex`}>
            <SecondaryPanel
              module={module}
              refreshToken={refreshToken}
              activeConversationId={activeConversationId}
              onSelectConversation={handleSelectConversation}
              activeEventId={activeEventId}
              activeInvestigationId={activeInvestigationId}
              investigationView={investigationView}
              activeKnowledgeSlug={activeKnowledgeSlug}
              onSelectKnowledgeSlug={handleSelectKnowledgeSlug}
            />
          </div>
        )}

        {/* 主内容：移动端全宽 */}
        <main
          className={`flex-1 flex flex-col min-w-0 h-full ${hasSecondaryPanel && !hasDetail ? "hidden md:flex" : "flex"}`}
        >
          <Outlet
            context={{ refreshToken, bumpRefresh } satisfies AppContext}
          />
        </main>

        {/* 移动端底部导航栏 */}
        <MobileTabBar
          active={module}
          onSelect={handleModuleSelect}
          hideBar={hasDetail}
        />
      </div>
    </AuthGuard>
  );
}

function MobileTabBar({
  active,
  onSelect,
  hideBar,
}: {
  active: Module;
  onSelect: (m: Module) => void;
  hideBar?: boolean;
}) {
  const [showMore, setShowMore] = useState(false);

  if (hideBar) return null;

  const tabs: { module: Module; label: string; icon: React.ReactNode }[] = [
    {
      module: "home",
      label: "主页",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
        >
          <path d="M3 12l9-8 9 8" />
          <path d="M5 10v10a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1V10" />
        </svg>
      ),
    },
    {
      module: "chat",
      label: "对话",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
        >
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
      ),
    },
    {
      module: "events",
      label: "事件",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
        >
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      ),
    },
    {
      module: "investigations",
      label: "调查",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
      ),
    },
  ];

  const moreItems: { module: Module; label: string }[] = [
    { module: "knowledge", label: "知识库" },
    { module: "triggers", label: "触发器" },
    { module: "mcp", label: "工具" },
    { module: "notifications", label: "通知" },
    { module: "settings", label: "设置" },
  ];

  const isMoreActive = moreItems.some((m) => m.module === active);

  return (
    <>
      {/* Bottom sheet 遮罩 + 菜单 */}
      {showMore && (
        <div
          className="md:hidden fixed inset-0 z-50"
          onClick={() => setShowMore(false)}
        >
          <div className="absolute inset-0 bg-black/30" />
          <div
            className="absolute bottom-0 left-0 right-0 bg-[var(--color-surface)] rounded-t-2xl safe-bottom
            border-t border-[var(--color-border)] orca-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[var(--color-border-strong)] rounded-full mx-auto mt-2 mb-3" />
            <div className="px-4 pb-4 space-y-1">
              {moreItems.map((m) => (
                <button
                  key={m.module}
                  type="button"
                  onClick={() => {
                    onSelect(m.module);
                    setShowMore(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg text-[15px] transition-colors
                    ${
                      active === m.module
                        ? "bg-[var(--color-surface-2)] text-[var(--color-text)] font-medium"
                        : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-2)]"
                    }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40
        bg-[var(--color-surface)]/95 backdrop-blur-sm border-t border-[var(--color-border)]
        flex items-center justify-around px-2 py-1.5 safe-bottom"
      >
        {tabs.map((t) => {
          const isActive = active === t.module;
          return (
            <button
              key={t.module}
              type="button"
              onClick={() => onSelect(t.module)}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 transition-colors
                ${isActive ? "text-[var(--color-accent)]" : "text-[var(--color-text-dim)]"}`}
            >
              {t.icon}
              <span className="text-[10px]">{t.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setShowMore(!showMore)}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 transition-colors
            ${isMoreActive || showMore ? "text-[var(--color-accent)]" : "text-[var(--color-text-dim)]"}`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="w-5 h-5"
          >
            <circle cx="12" cy="12" r="1" />
            <circle cx="19" cy="12" r="1" />
            <circle cx="5" cy="12" r="1" />
          </svg>
          <span className="text-[10px]">更多</span>
        </button>
      </nav>
    </>
  );
}

export default App;
