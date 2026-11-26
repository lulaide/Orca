export interface ScanLogEntry {
  id: number;
  role: string;
  content?: string;
  tool_name?: string;
  tool_calls?: { name: string; arguments: string }[];
}
