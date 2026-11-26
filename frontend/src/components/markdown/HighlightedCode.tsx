import { useEffect, useState } from "react";
import { getHighlighter, loadedLangs } from "./highlighter";

// 读取当前主题
function currentTheme(): "github-light" | "github-dark" {
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "github-dark"
    : "github-light";
}

// 高亮代码块
export function HighlightedCode({
  code,
  lang,
}: {
  code: string;
  lang: string;
}) {
  const [html, setHtml] = useState<string | null>(null);
  const [theme, setTheme] = useState(currentTheme);

  // 监听主题变化
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(currentTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    getHighlighter().then(async (h) => {
      if (cancelled) return;
      if (!loadedLangs.has(lang)) {
        try {
          await h.loadLanguage(lang as never);
          loadedLangs.add(lang);
        } catch {
          if (!cancelled) setHtml("");
          return;
        }
      }
      if (cancelled) return;
      const result = h.codeToHtml(code, { lang, theme });
      setHtml(result);
    });
    return () => {
      cancelled = true;
    };
  }, [code, lang, theme]);

  if (html === null) return <code>{code}</code>;
  if (html === "") return <code>{code}</code>;
  return (
    <div className="shiki-wrapper" dangerouslySetInnerHTML={{ __html: html }} />
  );
}
