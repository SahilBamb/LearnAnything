"use client";

import { useEffect, useRef, useState } from "react";

let mermaidInitialized = false;

export function MermaidDiagram({ chart }: { chart: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const idRef = useRef(`mermaid-${Math.random().toString(36).slice(2, 10)}`);

  useEffect(() => {
    let cancelled = false;

    async function render() {
      try {
        const mermaid = (await import("mermaid")).default;

        if (!mermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            theme: "dark",
            themeVariables: {
              darkMode: true,
              background: "transparent",
              primaryColor: "#a78bfa",
              primaryTextColor: "#e8e8ed",
              primaryBorderColor: "#a78bfa",
              lineColor: "#4c4c5e",
              secondaryColor: "#1a1a2e",
              tertiaryColor: "#0f0f1a",
              fontFamily: "var(--font-sans), system-ui, sans-serif",
              fontSize: "13px",
            },
          });
          mermaidInitialized = true;
        }

        const { svg: rendered } = await mermaid.render(idRef.current, chart.trim());
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : String(err);
          setError(msg);
          setSvg("");
        }
      }
    }

    render();
    return () => {
      cancelled = true;
    };
  }, [chart]);

  if (error) {
    return (
      <div className="my-4 rounded-xl border border-amber-500/15 bg-amber-500/5 px-4 py-3">
        <p className="text-xs text-amber-400/80 mb-1">Diagram render error</p>
        <pre className="text-xs text-white/40 whitespace-pre-wrap font-mono">{chart.trim()}</pre>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="my-4 flex items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.02] p-8">
        <div className="h-5 w-5 rounded-full border-2 border-violet-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="my-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 overflow-x-auto">
      <div
        ref={containerRef}
        dangerouslySetInnerHTML={{ __html: svg }}
        className="flex justify-center [&_svg]:max-w-full [&_svg]:h-auto"
      />
    </div>
  );
}
