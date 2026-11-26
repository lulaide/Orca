export function pctColor(pct: number) {
  if (pct > 85) return "#ef4444"; // 红
  if (pct > 65) return "#f59e0b"; // 橙
  if (pct > 30) return "#10b981"; // 绿
  return "#06b6d4"; // 青
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const val = bytes / Math.pow(1024, i);
  return `${val.toFixed(val < 10 ? 2 : 1)} ${units[i]}`;
}
