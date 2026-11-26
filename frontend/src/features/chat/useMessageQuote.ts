import { useEffect, useState, type RefObject } from "react";

export function useMessageQuote(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) {
  const [quoteSel, setQuoteSel] = useState<{
    text: string;
    top: number;
    left: number;
  } | null>(null);
  const [quoteDraft, setQuoteDraft] = useState<string | null>(null);
  const handleSelectionMouseUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      setQuoteSel(null);
      return;
    }
    const text = sel.toString();
    if (!text.trim()) {
      setQuoteSel(null);
      return;
    }
    const range = sel.getRangeAt(0);
    const node = range.commonAncestorContainer;
    const el =
      node.nodeType === Node.TEXT_NODE ? node.parentElement : (node as Element);
    if (!el || !el.closest("[data-assistant-content]")) {
      setQuoteSel(null);
      return;
    }
    const rect = range.getBoundingClientRect();
    const left = Math.min(rect.right + 8, window.innerWidth - 96);
    const top = rect.top - 6;
    setQuoteSel({ text: text.trim(), top, left });
  };
  useEffect(() => {
    if (!quoteSel) return;
    const dismiss = () => setQuoteSel(null);
    window.addEventListener("scroll", dismiss, true);
    return () => window.removeEventListener("scroll", dismiss, true);
  }, [quoteSel]);
  const quoteIntoInput = () => {
    if (!quoteSel) return;
    setQuoteDraft(quoteSel.text);
    setQuoteSel(null);
    window.getSelection()?.removeAllRanges();
    setTimeout(() => textareaRef.current?.focus(), 0);
  };
  return {
    quoteSel,
    quoteDraft,
    setQuoteDraft,
    handleSelectionMouseUp,
    quoteIntoInput,
  };
}
