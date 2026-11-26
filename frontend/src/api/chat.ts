import { authFetch } from "./client";
import {
  type InvestigationSeverity,
  type InvestigationStatus,
} from "./investigations";

// eino ToolCall shape
export interface ToolCall {
  id: string;
  type: string;
  function: {
    name: string;
    arguments: string; // raw JSON string from LLM
  };
}

// 被引用的 investigation 摘要，存在 message.metadata 里，用户 bubble 上方渲染卡片。
export interface ReferencedInvestigation {
  id: string;
  title: string;
  severity: InvestigationSeverity;
  status: InvestigationStatus;
}

export interface ChatMessageMetadata {
  referenced_investigations?: ReferencedInvestigation[];
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "tool" | "system";
  content: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  tool_name?: string;
  metadata?: ChatMessageMetadata;
  created_at: string;
}

// ---- SSE streaming chat ----

export type ChatStreamEvent =
  | { type: "message"; message: ChatMessage }
  | {
      type: "done";
      conversation_id: string;
      iterations: number;
      prompt_tokens?: number;
      completion_tokens?: number;
      total_tokens?: number;
    }
  | { type: "error"; error: string }
  | {
      type: "approval_required";
      id: string;
      tool_name: string;
      description: string;
      risk: string;
    };

export interface StreamChatHandlers {
  onEvent: (ev: ChatStreamEvent) => void;
  signal?: AbortSignal;
  // 本轮用户消息引用的 investigation id 列表（顺序无关，后端去重）
  referencedInvestigationIDs?: string[];
}

/**
 * streamChat 通过 SSE 消费 /api/chat。
 * 后端帧格式: `event: <name>\ndata: <json>\n\n`
 * 可能的 event: "message" | "done" | "error"
 */
export async function streamChat(
  message: string,
  conversationId: string | null,
  { onEvent, signal, referencedInvestigationIDs }: StreamChatHandlers,
): Promise<void> {
  const res = await authFetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify({
      message,
      conversation_id: conversationId ?? "",
      referenced_investigation_ids: referencedInvestigationIDs ?? [],
    }),
    signal,
  });
  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `chat: ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  // 处理一个完整的 SSE 帧（以 \n\n 分隔）。
  const handleFrame = (frame: string) => {
    let event = "message";
    const dataLines: string[] = [];
    for (const rawLine of frame.split("\n")) {
      const line = rawLine.replace(/\r$/, "");
      if (!line) continue;
      if (line.startsWith(":")) continue; // SSE 注释
      const idx = line.indexOf(":");
      const field = idx === -1 ? line : line.slice(0, idx);
      const value = idx === -1 ? "" : line.slice(idx + 1).replace(/^ /, "");
      if (field === "event") event = value;
      else if (field === "data") dataLines.push(value);
    }
    if (dataLines.length === 0) return;
    const dataStr = dataLines.join("\n");
    let data: unknown;
    try {
      data = JSON.parse(dataStr);
    } catch {
      return;
    }

    if (event === "message") {
      onEvent({ type: "message", message: data as ChatMessage });
    } else if (event === "done") {
      const d = data as { conversation_id: string; iterations: number };
      onEvent({
        type: "done",
        conversation_id: d.conversation_id,
        iterations: d.iterations,
      });
    } else if (event === "error") {
      const d = data as { error?: string };
      onEvent({ type: "error", error: d.error ?? "unknown error" });
    } else if (event === "approval_required") {
      const d = data as {
        id: string;
        tool_name: string;
        description: string;
        risk: string;
      };
      onEvent({ type: "approval_required", ...d });
    }
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    // SSE 帧以 \n\n 分隔（规范也允许 \r\n\r\n）。
    let sep: number;
    while (
      (sep = buffer.indexOf("\n\n")) !== -1 ||
      (sep = buffer.indexOf("\r\n\r\n")) !== -1
    ) {
      const boundary = buffer.indexOf("\n\n") !== -1 ? 2 : 4;
      const frame = buffer.slice(0, sep);
      buffer = buffer.slice(sep + boundary);
      if (frame.length > 0) handleFrame(frame);
    }
  }
  // flush 尾部未以 \n\n 结束的帧（正常情况下后端每次都带结束符，这里兜底）
  const tail = buffer.trim();
  if (tail) handleFrame(tail);
}
