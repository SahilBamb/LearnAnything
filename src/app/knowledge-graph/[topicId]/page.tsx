"use client";

import { use, useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Network, Loader2 } from "lucide-react";

interface GraphNode {
  id: string;
  label: string;
  group: string;
}

interface GraphEdge {
  from: string;
  to: string;
  label: string;
}

interface PositionedNode extends GraphNode {
  x: number;
  y: number;
}

const GROUP_COLORS: Record<string, string> = {
  violet: "#a78bfa",
  blue: "#60a5fa",
  emerald: "#34d399",
  amber: "#fbbf24",
  pink: "#f472b6",
  cyan: "#22d3ee",
};

const COLOR_PALETTE = Object.values(GROUP_COLORS);

function getGroupColor(group: string, groups: string[]): string {
  const idx = groups.indexOf(group);
  if (idx >= 0 && idx < COLOR_PALETTE.length) return COLOR_PALETTE[idx];
  const hash = group.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return COLOR_PALETTE[hash % COLOR_PALETTE.length];
}

function layoutNodes(
  nodes: GraphNode[],
  width: number,
  height: number
): PositionedNode[] {
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.35;

  return nodes.map((node, i) => {
    const angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
    return {
      ...node,
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });
}

export default function KnowledgeGraphPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = use(params);

  const [nodes, setNodes] = useState<PositionedNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [groups, setGroups] = useState<string[]>([]);
  const [topicName, setTopicName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const SVG_WIDTH = 900;
  const SVG_HEIGHT = 600;

  useEffect(() => {
    fetch(`/api/knowledge-graph/${topicId}`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load graph");
        return r.json();
      })
      .then((data) => {
        const uniqueGroups = [
          ...new Set(data.nodes.map((n: GraphNode) => n.group)),
        ] as string[];
        setGroups(uniqueGroups);
        setEdges(data.edges);
        setTopicName(data.topicName || topicId);
        setNodes(layoutNodes(data.nodes, SVG_WIDTH, SVG_HEIGHT));
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Something went wrong")
      )
      .finally(() => setIsLoading(false));
  }, [topicId]);

  const getSvgPoint = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return { x: 0, y: 0 };
      const rect = svg.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * SVG_WIDTH,
        y: ((clientY - rect.top) / rect.height) * SVG_HEIGHT,
      };
    },
    []
  );

  const handlePointerDown = useCallback(
    (nodeId: string, e: React.PointerEvent) => {
      e.preventDefault();
      const pt = getSvgPoint(e.clientX, e.clientY);
      const node = nodes.find((n) => n.id === nodeId);
      if (!node) return;
      setDragId(nodeId);
      setDragOffset({ x: pt.x - node.x, y: pt.y - node.y });
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    [nodes, getSvgPoint]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragId) return;
      const pt = getSvgPoint(e.clientX, e.clientY);
      setNodes((prev) =>
        prev.map((n) =>
          n.id === dragId
            ? { ...n, x: pt.x - dragOffset.x, y: pt.y - dragOffset.y }
            : n
        )
      );
    },
    [dragId, dragOffset, getSvgPoint]
  );

  const handlePointerUp = useCallback(() => {
    setDragId(null);
  }, []);

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#06060b] ambient-bg">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <div className="flex items-center gap-3 mb-8">
            <Skeleton className="h-9 w-9 rounded-lg bg-white/5" />
            <Skeleton className="h-8 w-56 bg-white/5" />
          </div>
          <Skeleton className="h-[500px] w-full rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#06060b] ambient-bg">
        <div className="glass rounded-2xl px-8 py-10 text-center max-w-sm">
          <Network className="mx-auto mb-4 h-10 w-10 text-white/20" />
          <p className="text-base font-medium text-white/70 mb-2">
            Failed to load graph
          </p>
          <p className="text-sm text-white/40 mb-6">{error}</p>
          <Link href={`/learn/${topicId}`}>
            <Button className="gap-2 bg-violet-500/80 text-white hover:bg-violet-500/90">
              <ArrowLeft className="h-4 w-4" />
              Back to Learning
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06060b] ambient-bg">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="glass rounded-2xl px-5 py-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href={`/learn/${topicId}`}>
              <Button
                variant="ghost"
                size="icon"
                className="text-white/40 hover:text-white/80"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-semibold text-white/90 flex items-center gap-2">
                <Network className="h-5 w-5 text-violet-400" />
                Knowledge Graph
              </h1>
              <p className="text-sm text-white/40">{topicName}</p>
            </div>
          </div>

          {/* Legend */}
          <div className="hidden sm:flex items-center gap-3">
            {groups.map((group) => (
              <div key={group} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: getGroupColor(group, groups) }}
                />
                <span className="text-xs text-white/40 capitalize">{group}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Graph */}
        <div className="glass-md rounded-2xl p-2 sm:p-4 overflow-hidden">
          {nodes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Network className="mb-4 h-12 w-12 text-white/10" />
              <p className="text-sm text-white/40">No graph data available.</p>
            </div>
          ) : (
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className="w-full h-auto select-none"
              style={{ maxHeight: "70vh" }}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <defs>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Edges */}
              {edges.map((edge, i) => {
                const from = nodeMap.get(edge.from);
                const to = nodeMap.get(edge.to);
                if (!from || !to) return null;

                const midX = (from.x + to.x) / 2;
                const midY = (from.y + to.y) / 2;

                return (
                  <g key={`edge-${i}`}>
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="1.5"
                    />
                    {edge.label && (
                      <text
                        x={midX}
                        y={midY - 6}
                        textAnchor="middle"
                        fill="rgba(255,255,255,0.25)"
                        fontSize="10"
                        fontFamily="inherit"
                      >
                        {edge.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {nodes.map((node) => {
                const color = getGroupColor(node.group, groups);
                const nodeRadius = 32;

                return (
                  <g
                    key={node.id}
                    onPointerDown={(e) => handlePointerDown(node.id, e)}
                    style={{ cursor: dragId === node.id ? "grabbing" : "grab" }}
                  >
                    {/* Background glow */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={nodeRadius + 4}
                      fill={color}
                      opacity={0.08}
                      filter="url(#glow)"
                    />
                    {/* Node circle */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={nodeRadius}
                      fill="rgba(6,6,11,0.7)"
                      stroke={color}
                      strokeWidth="1.5"
                      opacity={0.95}
                    />
                    {/* Label */}
                    <text
                      x={node.x}
                      y={node.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="rgba(255,255,255,0.85)"
                      fontSize="11"
                      fontFamily="inherit"
                      fontWeight="500"
                      style={{ pointerEvents: "none" }}
                    >
                      {node.label.length > 12
                        ? `${node.label.slice(0, 11)}…`
                        : node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {/* Mobile legend */}
        <div className="mt-4 flex flex-wrap gap-3 sm:hidden">
          {groups.map((group) => (
            <div key={group} className="flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: getGroupColor(group, groups) }}
              />
              <span className="text-xs text-white/40 capitalize">{group}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-white/15">
            Drag nodes to rearrange •{" "}
            <span className="text-gradient">LearnAnything</span>
          </p>
        </div>
      </div>
    </div>
  );
}
