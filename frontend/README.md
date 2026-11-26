# Orca Frontend

React 19 + TypeScript + React Router 8 (Data Mode) + Vite 8 + Tailwind CSS v4.
Dependencies use pnpm 12.23.0; formatting uses Prettier and code checks use ESLint.

## Development

```sh
pnpm install --frozen-lockfile
pnpm run dev
pnpm run build
pnpm run lint
pnpm run format
pnpm run format:check
```

The Vite development server proxies `/api` and `/healthz` to `localhost:9000`.
Production assets are built into `dist/` and embedded in the Go server.

## Source structure

```text
src/
├── app/                   # Router, shared layout, navigation and outlet context
│   └── layout/sidebar/    # Lists for individual navigation modules
├── api/                   # Endpoint functions and types, grouped by domain
│   └── client.ts          # Token storage and authenticated Fetch
├── features/
│   ├── auth/              # Auth guard, login and initial setup
│   ├── chat/              # Conversation UI, streaming session and quote hooks
│   ├── dashboard/         # Dashboard and its display widgets
│   ├── events/            # Event views
│   ├── investigations/    # Investigation details, timeline and approval UI
│   ├── knowledge/         # Skill browsing, marketplace and scan logs
│   ├── patrol/            # Patrol views, forms and run details
│   ├── settings/          # Site, LLM, Kubernetes and OAuth sections
│   ├── mcp/               # MCP connection management
│   ├── notifications/     # Notification settings
│   └── triggers/          # Trigger configuration
├── components/
│   ├── ui/                # Components shared across features
│   └── markdown/          # Code highlighting, copy controls and Mermaid rendering
├── lib/                   # Theme and time formatting helpers
├── index.css              # Tailwind, design tokens and global styles
└── main.tsx               # Theme initialization and router mounting
```

## Organization rules

- Declare routes in `app/routes.tsx`. `app/AppLayout.tsx` owns the shared layout;
  `app/routePages.tsx` adapts route parameters and outlet context to feature props.
- Keep feature-specific components, hooks and utilities next to their feature.
  Split independent forms, panels and data lifecycles into named modules.
- Put reusable UI in `components/` and framework-independent helpers in `lib/`.
  Shared components should not depend on feature pages.
- Import API functions and their types directly from the relevant `api/` module.
  API modules depend on `api/client.ts`, never on React components. Cross-domain
  contracts use type-only imports where possible.
- Keep state local or share it through props and outlet context. Redux is not used.

API communication uses Fetch and SSE. Markdown uses react-markdown/remark-gfm,
Shiki highlights code, and Mermaid renders diagrams. Streaming transport lives in
`api/chat.ts`; `features/chat/useChatSession.ts` manages conversation state.

`pnpm run format` formats source, configuration and documentation. Generated files,
dependencies and lockfiles are excluded by `.prettierignore`.
