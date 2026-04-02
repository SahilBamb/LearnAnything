"use client";

import ReactMarkdown from "react-markdown";
import { CodeSandbox } from "@/components/code-sandbox";
import { MermaidDiagram } from "@/components/mermaid-diagram";

const RUNNABLE_LANGUAGES = new Set([
  "javascript",
  "js",
  "typescript",
  "ts",
  "python",
  "py",
]);

interface EnhancedMarkdownProps {
  content: string;
  className?: string;
}

export function EnhancedMarkdown({
  content,
  className = "",
}: EnhancedMarkdownProps) {
  return (
    <div
      className={`prose prose-invert prose-sm max-w-none text-foreground/90 leading-relaxed [&_pre]:bg-card [&_pre]:border [&_pre]:border-border/50 [&_pre]:rounded-lg [&_code]:text-primary/80 ${className}`}
    >
      <ReactMarkdown
        components={{
          code({ className: codeClassName, children, ...props }) {
            const match = /language-(\w+)/.exec(codeClassName || "");
            const lang = match?.[1] ?? "";
            const codeStr = String(children).replace(/\n$/, "");
            const isBlock = codeStr.includes("\n") || lang;

            if (!isBlock) {
              return (
                <code className={codeClassName} {...props}>
                  {children}
                </code>
              );
            }

            if (lang === "mermaid") {
              return <MermaidDiagram chart={codeStr} />;
            }

            if (RUNNABLE_LANGUAGES.has(lang)) {
              return <CodeSandbox initialCode={codeStr} language={lang} />;
            }

            return (
              <code className={codeClassName} {...props}>
                {children}
              </code>
            );
          },
          pre({ children }) {
            return <>{children}</>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
