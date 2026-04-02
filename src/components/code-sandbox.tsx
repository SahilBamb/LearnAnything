"use client";

import { useCallback, useRef, useState } from "react";
import { Play, RotateCcw, Copy, Check, Terminal } from "lucide-react";

interface CodeSandboxProps {
  initialCode?: string;
  language?: string;
}

export function CodeSandbox({
  initialCode = "",
  language = "javascript",
}: CodeSandboxProps) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  const runCode = useCallback(() => {
    setIsRunning(true);
    setOutput([]);

    const logs: string[] = [];
    const startTime = performance.now();

    try {
      if (language === "javascript" || language === "js" || language === "typescript" || language === "ts") {
        const originalConsole = { ...console };
        const capture = (...args: unknown[]) => {
          logs.push(
            args
              .map((a) =>
                typeof a === "object" ? JSON.stringify(a, null, 2) : String(a)
              )
              .join(" ")
          );
        };
        console.log = capture;
        console.warn = (...args) => {
          logs.push(`⚠ ${args.map(String).join(" ")}`);
        };
        console.error = (...args) => {
          logs.push(`✗ ${args.map(String).join(" ")}`);
        };
        console.info = capture;

        try {
          const result = new Function(code)();
          if (result !== undefined) {
            logs.push(
              `→ ${typeof result === "object" ? JSON.stringify(result, null, 2) : String(result)}`
            );
          }
        } finally {
          Object.assign(console, originalConsole);
        }
      } else if (language === "python" || language === "py") {
        logs.push("⚠ Python execution requires a backend runtime.");
        logs.push("  Showing code preview only.");
      } else {
        logs.push(`⚠ Execution not supported for "${language}".`);
        logs.push("  Showing code preview only.");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      logs.push(`✗ Error: ${message}`);
    }

    const elapsed = (performance.now() - startTime).toFixed(1);
    logs.push(`\n─── Finished in ${elapsed}ms ───`);

    setOutput(logs);
    setIsRunning(false);
  }, [code, language]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  const langLabel =
    language === "js" || language === "javascript"
      ? "JavaScript"
      : language === "ts" || language === "typescript"
        ? "TypeScript"
        : language === "py" || language === "python"
          ? "Python"
          : language;

  return (
    <div className="my-4 rounded-xl border border-white/[0.06] bg-[#0a0a12] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-white/[0.02] border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-violet-400" />
          <span className="text-xs font-medium text-white/40">{langLabel}</span>
          <span className="text-[10px] text-white/15">sandbox</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
          >
            {copied ? (
              <Check className="h-3 w-3 text-emerald-400" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
          </button>
          <button
            onClick={() => {
              setCode(initialCode);
              setOutput([]);
            }}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
          <button
            onClick={runCode}
            disabled={isRunning || !code.trim()}
            className="flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-3 py-1 text-[11px] font-medium text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-30 transition-colors"
          >
            <Play className="h-3 w-3" />
            Run
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="relative">
        <textarea
          ref={editorRef}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="w-full min-h-[120px] max-h-[400px] resize-y bg-transparent px-4 py-3 font-mono text-sm text-white/80 placeholder:text-white/15 outline-none"
          style={{ tabSize: 2 }}
          placeholder="Write your code here..."
          onKeyDown={(e) => {
            if (e.key === "Tab") {
              e.preventDefault();
              const start = e.currentTarget.selectionStart;
              const end = e.currentTarget.selectionEnd;
              const newVal = code.substring(0, start) + "  " + code.substring(end);
              setCode(newVal);
              requestAnimationFrame(() => {
                if (editorRef.current) {
                  editorRef.current.selectionStart = start + 2;
                  editorRef.current.selectionEnd = start + 2;
                }
              });
            }
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault();
              runCode();
            }
          }}
        />
      </div>

      {/* Output */}
      {output.length > 0 && (
        <div className="border-t border-white/[0.06] bg-black/30 px-4 py-3 max-h-[200px] overflow-y-auto">
          <div className="text-[10px] font-medium text-white/20 uppercase tracking-wider mb-2">
            Output
          </div>
          <pre className="font-mono text-xs text-white/70 whitespace-pre-wrap">
            {output.map((line, i) => (
              <div
                key={i}
                className={
                  line.startsWith("✗")
                    ? "text-red-400"
                    : line.startsWith("⚠")
                      ? "text-amber-400"
                      : line.startsWith("→")
                        ? "text-emerald-400"
                        : line.startsWith("───")
                          ? "text-white/20"
                          : ""
                }
              >
                {line}
              </div>
            ))}
          </pre>
        </div>
      )}
    </div>
  );
}
