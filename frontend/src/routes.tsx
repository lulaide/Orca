import type { RouteObject } from "react-router";
import App from "./App";
import { DashboardPanel } from "./components/DashboardPanel";
import { KnowledgePanel } from "./components/KnowledgePanel";
import { TriggersPanel } from "./components/TriggersPanel";
import { MCPPanel } from "./components/MCPPanel";
import { NotificationPanel } from "./components/NotificationPanel";
import {
  ChatRoute,
  EventRoute,
  InvestigationRoute,
  SettingsRoute,
  PatrolRoute,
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
