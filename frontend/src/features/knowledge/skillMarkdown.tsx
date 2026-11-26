import { MermaidBlock } from "../../components/markdown/MermaidBlock";

// Markdown 代码块支持 mermaid 渲染
export const mdComponents = {
  pre({ children, ...props }: React.ComponentProps<"pre">) {
    // 检查是否是 mermaid 代码块
    if (children && typeof children === "object" && "props" in children) {
      const child = children as React.ReactElement<{
        className?: string;
        children?: string;
      }>;
      const match = /language-mermaid/.exec(child.props.className || "");
      if (match) {
        const code =
          typeof child.props.children === "string" ? child.props.children : "";
        return <MermaidBlock code={code.replace(/\n$/, "")} />;
      }
    }
    return <pre {...props}>{children}</pre>;
  },
};
