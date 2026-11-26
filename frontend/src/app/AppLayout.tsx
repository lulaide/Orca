import { useState } from "react";
import { Outlet, useMatches, useNavigate, useSearchParams } from "react-router";
import { type AuthStatus } from "../api/auth";
import { type InvestigationView } from "../api/investigations";
import { AuthGuard } from "../features/auth/AuthGuard";
import { type AppContext } from "./context";
import { IconRail } from "./layout/IconRail";
import { MobileTabBar } from "./layout/MobileTabBar";
import { SecondaryPanel } from "./layout/SecondaryPanel";
import { MODULE_PATHS, type Module } from "./navigation";

const MODULES_WITH_PANEL: Module[] = [
  "chat",
  "events",
  "investigations",
  "knowledge",
  "patrol",
];

function AppLayout() {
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
    void navigate(MODULE_PATHS[module]);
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

export default AppLayout;
