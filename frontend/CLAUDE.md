# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

仓库根目录 `../CLAUDE.md` 讲的是 Orca 整体（产品定位、后端架构、数据库 schema、路线图）。本文件只记录 **`frontend/` 子包独有的**、从代码本身不容易快速看出来的东西。

## 开发命令

```bash
pnpm install --frozen-lockfile # 安装依赖，使用 pnpm-lock.yaml
pnpm run dev      # Vite dev server on :5173，默认假设后端在 :9000
pnpm run build    # tsc -b && vite build  → dist/
pnpm run lint     # eslint .
pnpm run preview  # 本地起 dist 预览
pnpm run format  # Prettier 格式化
pnpm run format:check # 检查格式
```

后端端口在 `vite.config.ts` 硬编码为 `http://localhost:9000`（代理 `/api` 和 `/healthz`）。后端如果换端口，这里要同步改。

**没有配置任何测试框架**。类型检查用 `pnpm exec tsc -b`（build 会跑一次）。

React 19 + React Router 8（Data Mode）+ Vite 8 + Tailwind CSS v4 + TypeScript。
使用 pnpm 12.23.0 管理依赖，Prettier 统一格式，ESLint 检查代码。

## 目录与职责

完整目录及约定见 `README.md`。新增代码按以下边界放置：

- `app/`：路由表、共享布局、导航映射、Outlet context；侧栏各模块列表在 `app/layout/sidebar/`。
- `api/`：按业务域拆分接口和数据契约；`client.ts` 统一处理 token 和 Authorization。
- `features/<domain>/`：页面、业务专用组件、Hooks 和工具；不要重新把页面堆回全局 components。
- `components/ui/`、`components/markdown/`：跨业务共用的 UI 和 Markdown 能力，不反向依赖业务页面。
- `lib/`：主题、时间等基础工具。

设置页按 Site/LLM/Kubernetes/OAuth 拆分；知识库按安装、详情、预览和日志拆分。
聊天流与会话状态由 `features/chat/useChatSession.ts` 管理，选区引用由 `useMessageQuote.ts` 管理。
调查加载和轮询由 `features/investigations/useInvestigationDetail.ts` 管理；时间线、结单弹窗和结论展示在其 `components/` 内。

保持同一业务的状态与 UI 相邻；接口直接从所属 API 模块导入，避免创建重新聚合全部接口的大入口。

## 路由与状态流

`src/app/routes.tsx` 集中声明路由，`main.tsx` 使用 `createBrowserRouter(routes)` 和
`RouterProvider` 挂载。`app/AppLayout.tsx` 是共享布局，通过 `Outlet` 渲染主内容，
通过 `useMatches` 的 route handle 获取当前模块，保持侧栏及移动端导航同步。

- `/`：看板；未知路径仍显示看板。
- `/c/:conversationId?`：新对话或已有会话。
- `/events/:eventId?`：事件列表与详情。
- `/i/:investigationId?`：调查列表与详情，`?view=` 控制列表筛选。
- `/knowledge/:slug?`：知识库，`__marketplace__` 为技能市场。
- `/patrol/:patrolId?`：巡检列表与详情，`?new=1` 显示创建表单。
- `/triggers`、`/mcp`、`/notifications`、`/settings`：对应设置页面。

组件使用 `useNavigate` 跳转、`useParams` 获取路径参数、`useSearchParams`
读取查询参数，不再直接调用 History API 或手动派发/监听 `popstate`。
新会话创建后使用 `navigate(path, { replace: true })` 替换 URL，避免多余历史记录。
React Router 负责浏览器前进、后退的状态同步。

`AppLayout` 中的 `refreshToken` 和 `bumpRefresh()` 通过 Outlet context 供页面使用，
列表仍通过 props 接收刷新计数。聊天消息继续使用组件内部 Hooks 管理，未使用 Redux。

生产环境仍需要 SPA fallback：Go 后端已将非 API 的未知路径回退到前端入口；
单独使用 nginx 时配置 `try_files $uri /index.html;`。

## SSE 流协议（`api/chat.ts::streamChat`）

后端 `/api/chat` 返回 SSE，帧格式 `event: <name>\ndata: <json>\n\n`。四种 event：

- `message`：一条 `ChatMessage`（role ∈ user/assistant/tool），可能含 `tool_calls`（eino shape `{id, type, function:{name, arguments}}`）
- `done`：`{conversation_id, iterations}`，流结束标记
- `error`：`{error}`，错误文本
- `approval_required`：工具执行前的审批请求

Reader 里维护 `buffer`，按 `\n\n` / `\r\n\r\n` 切帧，组件层只消费 `ChatStreamEvent` 联合类型。多行 `data:` 会被按规范 join 成单个 JSON 字符串。

## 消息渲染的轮次分组（ChatPanel + MessageBubble）

后端会把一轮 LLM 交互拆成多条 `messages` 入库（assistant → tool → assistant …），前端要把**连续的 assistant + tool** 折叠到一个"头像单元"下，对应 Claude web 的视觉。

- `groupIntoTurns(messages)` 在 `features/chat/messageGrouping.ts`，完整聊天和调查抽屉共享；把连续 assistant 消息并到同一个 `Turn`
- 工具消息不独立显示，而是通过 `tool_call_id` 在 `toolOutputs` map 里被对应的 `ToolCallCard` 取用
- `system` 消息静默

## 选中消息 → 引用到下一轮（Reply 功能）

- 消息滚动容器的 `onMouseUp` 里读 `window.getSelection()`；要求选区 ancestor 含 `data-assistant-content`（标记在 `AssistantTurn`）
- 非空选区 → 记录文本和选区 `getBoundingClientRect()` → 渲染 `position: fixed` 的 Reply 按钮
- 点击按钮 → 写入 `quoteDraft` state（独立于 `input`，不塞进 textarea）
- 发送时 `send()` 把 `quoteDraft` 按 markdown blockquote (`> `) 拼到 `finalText` 前再走 SSE

滚动时的监听会清空 `quoteSel`。

## 主题系统（Tailwind v4 `@theme`）

`index.css` 用 `@theme { ... }` 定义 light 色板；`[data-theme='dark'] { ... }` 是 dark 覆盖。组件里用 `bg-[var(--color-xxx)]` 语法直接引。

- `lib/theme.ts` 只做 localStorage 读写 + `documentElement.setAttribute('data-theme', ...)`
- `main.tsx` 在 root render 前调 `applyTheme(getInitialTheme())`，避免 light→dark flash
- 切换由 IconRail 底部按钮触发

**全局 `:focus-visible` 有一条 2px accent outline**（在 `index.css`），专门对 `textarea`/`input` 关掉，否则会在 composer 上出现奇怪的绿框 outline。

## 关键约定

- 字体从 Google Fonts 按需加载（`@import` 在 `index.css` 首行）：Geist Sans / Instrument Serif / JetBrains Mono。字重和 italic 变体要用到的话，**先确认 `@import` 里声明了对应值**
- `.orca-prose` 是自写的类 markdown 样式类；不要换回 `@tailwindcss/typography` 的 `prose` 类（`@tailwindcss/typography` 装了但没挂载使用）
- 所有"应用内"颜色都必须走 `var(--color-*)`；写死的 hex 只在 CSS token 定义里允许
- Tool 返回结果以 `"ERROR: "` 前缀代表失败（`ToolCallCard.tsx` 里硬编码），后端协议要保持一致
- 中文硬编码是刻意的（暂不做 i18n），copy 直接写字面量；`index.html` 的 `lang="zh-CN"`
