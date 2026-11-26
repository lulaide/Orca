export type Module =
  | "home"
  | "chat"
  | "events"
  | "investigations"
  | "knowledge"
  | "patrol"
  | "triggers"
  | "mcp"
  | "notifications"
  | "settings";

export const MODULE_PATHS: Record<Module, string> = {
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
