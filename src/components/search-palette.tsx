"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  BookOpen,
  FileText,
  Pencil,
  Search,
  StickyNote,
} from "lucide-react";

interface SearchResult {
  type: "topic" | "lesson" | "note" | "problem";
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

const TYPE_ICONS: Record<string, typeof BookOpen> = {
  topic: BookOpen,
  lesson: FileText,
  note: StickyNote,
  problem: Pencil,
};

const TYPE_LABELS: Record<string, string> = {
  topic: "Topic",
  lesson: "Lesson",
  note: "Note",
  problem: "Problem",
};

const TYPE_COLORS: Record<string, string> = {
  topic: "text-violet-400 bg-violet-500/10",
  lesson: "text-blue-400 bg-blue-500/10",
  note: "text-amber-400 bg-amber-500/10",
  problem: "text-emerald-400 bg-emerald-500/10",
};

export function SearchPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results || []);
      }
    } catch {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, search]);

  function handleSelect(href: string) {
    setOpen(false);
    setQuery("");
    setResults([]);
    router.push(href);
  }

  if (!open) return null;

  const grouped = results.reduce<Record<string, SearchResult[]>>(
    (acc, result) => {
      if (!acc[result.type]) acc[result.type] = [];
      acc[result.type].push(result);
      return acc;
    },
    {}
  );

  return (
    <div className="fixed inset-0 z-[100]">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />
      <div className="relative mx-auto mt-[15vh] max-w-xl px-4">
        <Command
          className="glass-strong rounded-2xl shadow-2xl overflow-hidden"
          shouldFilter={false}
        >
          <div className="flex items-center gap-3 border-b border-white/5 px-4">
            <Search className="h-4 w-4 text-white/30 shrink-0" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search topics, lessons, notes, problems..."
              className="flex-1 bg-transparent py-4 text-sm text-white/90 outline-none placeholder:text-white/25"
              autoFocus
            />
            <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-white/30">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[50vh] overflow-y-auto p-2">
            {query.length < 2 && (
              <div className="flex flex-col items-center py-12">
                <Search className="mb-3 h-8 w-8 text-white/10" />
                <p className="text-sm text-white/30">
                  Type to search across all your learning content
                </p>
                <p className="mt-1 text-xs text-white/15">
                  Topics, lessons, notes, and practice problems
                </p>
              </div>
            )}

            {query.length >= 2 && !isLoading && results.length === 0 && (
              <Command.Empty className="flex flex-col items-center py-12">
                <p className="text-sm text-white/30">
                  No results for &ldquo;{query}&rdquo;
                </p>
              </Command.Empty>
            )}

            {isLoading && query.length >= 2 && results.length === 0 && (
              <div className="flex items-center justify-center py-12">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/10 border-t-violet-400" />
              </div>
            )}

            {Object.entries(grouped).map(([type, items]) => (
              <Command.Group
                key={type}
                heading={
                  <span className="px-2 text-[10px] font-semibold uppercase tracking-widest text-white/20">
                    {TYPE_LABELS[type]}s
                  </span>
                }
                className="mb-2"
              >
                {items.map((item) => {
                  const Icon = TYPE_ICONS[item.type] || FileText;
                  const colorClass = TYPE_COLORS[item.type] || "text-white/40 bg-white/5";
                  return (
                    <Command.Item
                      key={`${item.type}-${item.id}`}
                      value={`${item.type}-${item.id}`}
                      onSelect={() => handleSelect(item.href)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer transition-colors data-[selected=true]:bg-white/[0.06] group"
                    >
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${colorClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white/80 truncate group-data-[selected=true]:text-white">
                          {item.title}
                        </p>
                        <p className="text-xs text-white/30 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </Command.Item>
                  );
                })}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
