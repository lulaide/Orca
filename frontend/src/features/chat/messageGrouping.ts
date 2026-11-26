import { type ChatMessage } from "../../api/chat";

type Turn =
  | { kind: "user"; message: ChatMessage }
  | { kind: "assistant"; messages: ChatMessage[] };

export function groupIntoTurns(messages: ChatMessage[]): Turn[] {
  const turns: Turn[] = [];
  for (const m of messages) {
    if (m.role === "user") {
      turns.push({ kind: "user", message: m });
    } else if (m.role === "assistant") {
      const last = turns[turns.length - 1];
      if (last && last.kind === "assistant") last.messages.push(m);
      else turns.push({ kind: "assistant", messages: [m] });
    }
    // tool / system: tool 通过 toolOutputs 绑到 ToolCallCard，system 不展示
  }
  return turns;
}
