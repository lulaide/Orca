import { type Components } from "react-markdown";
import { CopyButton } from "./CopyButton";
import { HighlightedCode } from "./HighlightedCode";
import { MermaidBlock } from "./MermaidBlock";

// 提取代码块纯文本
function extractText(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return extractText(
      (node as React.ReactElement<{ children?: React.ReactNode }>).props
        .children,
    );
  }
  return "";
}

// 自定义 Markdown 组件：代码块加语言标签 + 复制按钮 + 语法高亮
export const markdownComponents: Components = {
  pre({ children, ...props }) {
    const text = extractText(children).replace(/\n$/, "");
    // 检查子元素是否是有语言的 code 块（HighlightedCode 会自带 pre）
    let lang: string | null = null;
    if (children && typeof children === "object" && "props" in children) {
      const child = children as React.ReactElement<{ className?: string }>;
      const match = /language-(\w+)/.exec(child.props.className || "");
      if (match) lang = match[1];
    }
    if (lang === "mermaid") {
      return <MermaidBlock code={text} />;
    }
    if (lang) {
      // shiki 输出自带 pre，外层改用 div
      return (
        <div className="code-block-wrapper">
          <span className="code-lang-label">{lang}</span>
          <CopyButton text={text} />
          <HighlightedCode code={text} lang={lang} />
        </div>
      );
    }
    return (
      <pre {...props}>
        <CopyButton text={text} />
        {children}
      </pre>
    );
  },
  table({ children, ...props }) {
    return (
      <div className="overflow-x-auto -mx-2 px-2">
        <table {...props}>{children}</table>
      </div>
    );
  },
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || "");
    // 块级代码由 pre 组件处理高亮，这里只处理行内代码
    if (match) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  },
};
