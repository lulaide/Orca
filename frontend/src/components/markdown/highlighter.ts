import { createHighlighter, type Highlighter } from "shiki";

// 全局单例 highlighter，懒加载
let highlighterPromise: Promise<Highlighter> | null = null;

export const loadedLangs = new Set<string>();

export function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ["github-light", "github-dark"],
      langs: [
        "javascript",
        "typescript",
        "python",
        "go",
        "bash",
        "json",
        "yaml",
        "sql",
        "html",
        "css",
        "markdown",
        "dockerfile",
        "shell",
      ],
    }).then((h) => {
      for (const lang of [
        "javascript",
        "typescript",
        "python",
        "go",
        "bash",
        "json",
        "yaml",
        "sql",
        "html",
        "css",
        "markdown",
        "dockerfile",
        "shell",
      ]) {
        loadedLangs.add(lang);
      }
      return h;
    });
  }
  return highlighterPromise;
}
