import { useEffect, useState } from "react";
import { getStatus, type StatusResponse } from "../../api/status";
import { logout } from "../../features/auth/session";
import { applyTheme, type Theme } from "../../lib/theme";
import { type Module } from "../navigation";
import {
  BellIcon,
  ChatIcon,
  EventIcon,
  HomeIcon,
  InvestigationIcon,
  KnowledgeIcon,
  LogoutIcon,
  MoonIcon,
  PatrolIcon,
  SettingsIcon,
  SunIcon,
  ToolIcon,
  TriggerIcon,
  WaveMark,
} from "./NavigationIcons";

interface Props {
  active: Module;
  onSelect: (m: Module) => void;
  username?: string;
}

const currentTheme = (): Theme =>
  (document.documentElement.getAttribute("data-theme") as Theme) || "light";

export function IconRail({ active, onSelect, username }: Props) {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [theme, setTheme] = useState<Theme>(currentTheme());

  useEffect(() => {
    const load = () =>
      getStatus()
        .then(setStatus)
        .catch(() => {});
    load();
    const t = setInterval(load, 30_000);
    return () => clearInterval(t);
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    applyTheme(next);
    setTheme(next);
  };

  const llmOk = !!status?.llm.configured;
  const kubeOk = !!status?.kubernetes.connected;

  return (
    <aside
      className="w-[180px] shrink-0 flex flex-col h-full
      bg-[var(--color-sidebar-bg)] border-r border-[var(--color-sidebar-border)]"
    >
      {/* Logo */}
      <div className="px-4 pt-5 pb-4">
        <button
          type="button"
          onClick={() => onSelect("home")}
          className="flex items-baseline gap-1.5"
        >
          <span className="font-serif-display text-[22px] text-[var(--color-text)]">
            orca
          </span>
          <WaveMark className="w-4 h-1.5 text-[var(--color-accent)]" />
        </button>
      </div>

      {/* Main nav */}
      <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
        <NavItem
          icon={<HomeIcon />}
          label="主页"
          module="home"
          active={active}
          onSelect={onSelect}
        />
        <NavItem
          icon={<ChatIcon />}
          label="对话"
          module="chat"
          active={active}
          onSelect={onSelect}
        />
        <NavItem
          icon={<EventIcon />}
          label="事件"
          module="events"
          active={active}
          onSelect={onSelect}
        />
        <NavItem
          icon={<InvestigationIcon />}
          label="调查"
          module="investigations"
          active={active}
          onSelect={onSelect}
        />
        <NavItem
          icon={<KnowledgeIcon />}
          label="知识库"
          module="knowledge"
          active={active}
          onSelect={onSelect}
        />
        <NavItem
          icon={<PatrolIcon />}
          label="巡检"
          module="patrol"
          active={active}
          onSelect={onSelect}
        />

        <div className="my-2 mx-2 border-t border-[var(--color-border)]" />

        <NavItem
          icon={<TriggerIcon />}
          label="触发器"
          module="triggers"
          active={active}
          onSelect={onSelect}
        />
        <NavItem
          icon={<ToolIcon />}
          label="工具"
          module="mcp"
          active={active}
          onSelect={onSelect}
        />
        <NavItem
          icon={<BellIcon />}
          label="通知"
          module="notifications"
          active={active}
          onSelect={onSelect}
        />
      </nav>

      {/* Bottom: status + settings + theme */}
      <div className="border-t border-[var(--color-border)] px-2 py-2 space-y-0.5">
        <NavItem
          icon={<SettingsIcon />}
          label="设置"
          module="settings"
          active={active}
          onSelect={onSelect}
        />

        {username && (
          <div className="flex items-center gap-2 px-2.5 py-1.5 mt-1">
            <span
              className="w-6 h-6 rounded-full bg-[var(--color-accent)] text-white
              text-[11px] font-medium grid place-items-center shrink-0"
            >
              {username[0].toUpperCase()}
            </span>
            <span className="text-[12px] text-[var(--color-text)] truncate flex-1">
              {username}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between px-2.5 py-1.5">
          <div className="flex items-center gap-2 text-[12px] text-[var(--color-text-dim)]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${llmOk ? "bg-[var(--color-ok)]" : "bg-[var(--color-warn)]"}`}
            />
            <span>LLM</span>
            <span
              className={`w-1.5 h-1.5 rounded-full ml-1 ${kubeOk ? "bg-[var(--color-ok)]" : "bg-[var(--color-warn)]"}`}
            />
            <span>K8s</span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-7 h-7 grid place-items-center rounded
              text-[var(--color-text-dim)] hover:text-[var(--color-text)]
              hover:bg-[var(--color-surface-2)] transition-colors"
            title={theme === "light" ? "暗色模式" : "亮色模式"}
          >
            {theme === "light" ? <MoonIcon /> : <SunIcon />}
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-7 h-7 grid place-items-center rounded
              text-[var(--color-text-dim)] hover:text-[var(--color-danger)]
              hover:bg-[var(--color-surface-2)] transition-colors"
            title="登出"
          >
            <LogoutIcon />
          </button>
        </div>
      </div>
    </aside>
  );
}

function NavItem({
  icon,
  label,
  module,
  active,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  module: Module;
  active: Module;
  onSelect: (m: Module) => void;
}) {
  const isActive = active === module;
  return (
    <button
      type="button"
      onClick={() => onSelect(module)}
      className={`w-full flex items-center gap-2.5 px-2.5 py-[7px] rounded-lg
        text-[14px] transition-colors relative
        ${
          isActive
            ? "bg-[var(--color-surface-2)] text-[var(--color-text)] font-semibold"
            : "text-[var(--color-text-dim)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)]"
        }`}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[var(--color-accent)] rounded-r" />
      )}
      <span className="w-[18px] h-[18px] shrink-0">{icon}</span>
      <span>{label}</span>
    </button>
  );
}
