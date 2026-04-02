"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Users,
  Plus,
  MessageSquare,
  Loader2,
  ChevronDown,
  ChevronUp,
  UserPlus,
} from "lucide-react";

interface Group {
  id: string;
  name: string;
  description: string;
  topic: string;
  memberCount: number;
  postCount: number;
  isMember: boolean;
  inviteCode: string;
}

type Tab = "mine" | "discover";

export default function StudyGroupsPage() {
  const [tab, setTab] = useState<Tab>("mine");
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    try {
      const filter = tab === "mine" ? "mine" : "all";
      const res = await fetch(`/api/groups?filter=${filter}`);
      if (res.ok) {
        const data = await res.json();
        setGroups(data.groups ?? []);
      }
    } catch {
      /* network error */
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  async function handleCreate() {
    if (!name.trim() || !topic.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), topic: topic.trim(), description: description.trim() }),
      });
      if (res.ok) {
        setName("");
        setTopic("");
        setDescription("");
        setCreateOpen(false);
        await fetchGroups();
      }
    } catch {
      /* network error */
    } finally {
      setCreating(false);
    }
  }

  async function handleJoin(groupId: string) {
    setJoiningId(groupId);
    try {
      const res = await fetch(`/api/groups/${groupId}/join`, { method: "POST" });
      if (res.ok) {
        await fetchGroups();
      }
    } catch {
      /* network error */
    } finally {
      setJoiningId(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#06060b] ambient-bg">
      <div className="relative z-10 mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 text-sm text-[#7a7a8e] transition-colors hover:text-white"
            >
              <ArrowLeft className="size-4" />
              Dashboard
            </Link>
            <span className="text-[#7a7a8e]/40">|</span>
            <div className="flex items-center gap-2">
              <Users className="size-5 text-[#a78bfa]" />
              <h1 className="text-2xl font-bold text-gradient">Study Groups</h1>
            </div>
          </div>

          {/* Tab Toggle */}
          <div className="glass flex w-fit rounded-full p-1">
            <button
              onClick={() => setTab("mine")}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                tab === "mine"
                  ? "bg-[#a78bfa] text-[#06060b] shadow-lg shadow-[#a78bfa]/25"
                  : "text-[#7a7a8e] hover:text-white"
              }`}
            >
              My Groups
            </button>
            <button
              onClick={() => setTab("discover")}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                tab === "discover"
                  ? "bg-[#a78bfa] text-[#06060b] shadow-lg shadow-[#a78bfa]/25"
                  : "text-[#7a7a8e] hover:text-white"
              }`}
            >
              Discover
            </button>
          </div>
        </div>

        {/* Create Group Section */}
        <div className="glass-md mb-8 rounded-2xl">
          <button
            onClick={() => setCreateOpen((o) => !o)}
            className="flex w-full items-center justify-between px-5 py-4 text-left"
          >
            <div className="flex items-center gap-2">
              <Plus className="size-4 text-[#a78bfa]" />
              <span className="text-sm font-semibold text-white">Create Group</span>
            </div>
            {createOpen ? (
              <ChevronUp className="size-4 text-[#7a7a8e]" />
            ) : (
              <ChevronDown className="size-4 text-[#7a7a8e]" />
            )}
          </button>

          {createOpen && (
            <div className="border-t border-white/[0.06] px-5 pb-5 pt-4">
              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  placeholder="Group Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="glass-input w-full rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#7a7a8e] outline-none"
                />
                <input
                  type="text"
                  placeholder="Topic (e.g. Machine Learning, React)"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="glass-input w-full rounded-xl px-4 py-2.5 text-sm text-white placeholder-[#7a7a8e] outline-none"
                />
                <Textarea
                  placeholder="Description (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="glass-input min-h-[80px] rounded-xl border-0 bg-transparent px-4 py-2.5 text-sm text-white placeholder-[#7a7a8e]"
                />
                <Button
                  onClick={handleCreate}
                  disabled={creating || !name.trim() || !topic.trim()}
                  className="mt-1 w-full rounded-xl bg-[#a78bfa] py-2.5 text-sm font-semibold text-[#06060b] transition-all hover:bg-[#b99dff] hover:shadow-lg hover:shadow-[#a78bfa]/25 disabled:opacity-50 sm:w-auto sm:self-end sm:px-6"
                >
                  {creating ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Creating…
                    </>
                  ) : (
                    "Create Group"
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Groups List */}
        {loading ? (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl p-5">
                <Skeleton className="mb-3 h-5 w-1/3 bg-white/[0.06]" />
                <Skeleton className="mb-2 h-4 w-2/3 bg-white/[0.06]" />
                <Skeleton className="h-4 w-1/2 bg-white/[0.06]" />
              </div>
            ))}
          </div>
        ) : groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="glass mb-4 rounded-2xl p-5">
              <Users className="size-10 text-[#a78bfa]/50" />
            </div>
            <p className="text-lg font-medium text-white/80">
              {tab === "mine" ? "You haven't joined any groups yet" : "No groups found"}
            </p>
            <p className="mt-1 text-sm text-[#7a7a8e]">
              {tab === "mine"
                ? "Create a new group or discover existing ones"
                : "Be the first to create a study group!"}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {groups.map((group) => (
              <div key={group.id} className="glass-card rounded-2xl p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-white">{group.name}</h3>
                      <span className="rounded-full bg-[#a78bfa]/15 px-2.5 py-0.5 text-xs font-medium text-[#a78bfa]">
                        {group.topic}
                      </span>
                    </div>
                    {group.description && (
                      <p className="mb-3 text-sm leading-relaxed text-[#7a7a8e]">
                        {group.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-[#7a7a8e]">
                      <span className="flex items-center gap-1">
                        <Users className="size-3.5" />
                        {group.memberCount} {group.memberCount === 1 ? "member" : "members"}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="size-3.5" />
                        {group.postCount} {group.postCount === 1 ? "post" : "posts"}
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    {group.isMember ? (
                      <Link href={`/groups/${group.id}`}>
                        <Button
                          variant="outline"
                          className="rounded-xl border-white/10 bg-white/[0.04] text-sm text-white hover:bg-white/[0.08]"
                        >
                          View
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        onClick={() => handleJoin(group.id)}
                        disabled={joiningId === group.id}
                        className="rounded-xl bg-[#a78bfa]/15 text-sm font-medium text-[#a78bfa] transition-all hover:bg-[#a78bfa]/25"
                      >
                        {joiningId === group.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <>
                            <UserPlus className="size-4" />
                            Join
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
