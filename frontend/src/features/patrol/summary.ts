// 从报告中提取摘要行，回退到前 100 字符
export function extractBrief(summary: string): string {
  for (const line of summary.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("**摘要**：") || trimmed.startsWith("**摘要**:")) {
      return trimmed.replace(/^\*\*摘要\*\*[：:]/, "").trim();
    }
  }
  // 没有摘要行，取第一行非空非标题的文字
  for (const line of summary.split("\n")) {
    const trimmed = line.trim();
    if (
      trimmed &&
      !trimmed.startsWith("#") &&
      !trimmed.startsWith("---") &&
      !trimmed.startsWith("**详情**")
    ) {
      return trimmed.length > 100 ? trimmed.slice(0, 100) + "…" : trimmed;
    }
  }
  return summary.slice(0, 100);
}
