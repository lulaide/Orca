import { useEffect, useState } from "react";
import {
  getInvestigation,
  listInvestigationEntries,
  type Investigation,
  type InvestigationEntry,
} from "../../api/investigations";

export function useInvestigationDetail(id: string) {
  const [inv, setInv] = useState<Investigation | null>(null);
  const [entries, setEntries] = useState<InvestigationEntry[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const reload = async () => {
    try {
      const [i, e] = await Promise.all([
        getInvestigation(id),
        listInvestigationEntries(id),
      ]);
      setInv(i);
      setEntries(e);
      setErr(null);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "加载失败");
    }
  };
  useEffect(() => {
    setInv(null);
    setEntries([]);
    setErr(null);
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => {
    if (!inv) return;
    const pipelineStatuses = [
      "exploring",
      "explored",
      "generating",
      "evaluating",
      "executing",
      "verifying",
    ];
    if (!pipelineStatuses.includes(inv.status)) return;
    const timer = setInterval(() => void reload(), 5000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inv?.status, id]);
  return { inv, setInv, entries, err, setErr, reload };
}
