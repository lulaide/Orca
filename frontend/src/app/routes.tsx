import type { RouteObject } from "react-router";
import { DashboardPanel } from "../features/dashboard/DashboardPanel";
import { KnowledgePanel } from "../features/knowledge/KnowledgePanel";
import { MCPPanel } from "../features/mcp/MCPPanel";
import { NotificationPanel } from "../features/notifications/NotificationPanel";
import { TriggersPanel } from "../features/triggers/TriggersPanel";
import App from "./AppLayout";
import {
  ChatRoute,
  EventRoute,
  InvestigationRoute,
  PatrolRoute,
  SettingsRoute,
} from "./routePages";

export const routes: RouteObject[] = [
  {
    element: <App />,
    children: [
      { index: true, element: <DashboardPanel />, handle: { module: "home" } },
      {
        path: "c/:conversationId?",
        element: <ChatRoute />,
        handle: { module: "chat" },
      },
      {
        path: "events/:eventId?",
        element: <EventRoute />,
        handle: { module: "events" },
      },
      {
        path: "i/:investigationId?",
        element: <InvestigationRoute />,
        handle: { module: "investigations" },
      },
      {
        path: "knowledge/:slug?",
        element: <KnowledgePanel />,
        handle: { module: "knowledge" },
      },
      {
        path: "patrol/:patrolId?",
        element: <PatrolRoute />,
        handle: { module: "patrol" },
      },
      {
        path: "triggers",
        element: <TriggersPanel />,
        handle: { module: "triggers" },
      },
      { path: "mcp", element: <MCPPanel />, handle: { module: "mcp" } },
      {
        path: "notifications",
        element: <NotificationPanel />,
        handle: { module: "notifications" },
      },
      {
        path: "settings",
        element: <SettingsRoute />,
        handle: { module: "settings" },
      },
      { path: "*", element: <DashboardPanel />, handle: { module: "home" } },
    ],
  },
];
