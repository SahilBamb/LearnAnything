"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Copy,
  Check,
  Users,
  Send,
  MessageSquare,
  Crown,
  Loader2,
  CornerDownRight,
} from "lucide-react";

interface Member {
  id: string;
  name: string;
  image: string | null;
  level: number;
  xp: number;
  role: "OWNER" | "MEMBER";
}

interface Group {
  id: string;
  name: string;
  description: string;
  topic: string;
  inviteCode: string;
  postCount: number;
  isMember: boolean;
  members: Member[];
}

interface PostUser {
  id: string;
  name: string;
  image: string | null;
  level: number;
}

interface Reply {
  id: string;
  content: string;
  user: PostUser;
  createdAt: string;
}

interface Post {
  id: string;
  content: string;
  user: PostUser;
  createdAt: string;
  replies: Reply[];
}

function Avatar({
  name,
  image,
  size = "md",
}: {
  name: string;
  image: string | null;
  size?: "sm" | "md";
}) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const dim = size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";

  if (image) {
    return (
      <img
        src={image}
        alt={name}
        className={`${dim} rounded-full object-cover ring-1 ring-white/10`}
      />
    );
  }

  return (
    <div
      className={`${dim} flex items-center justify-center rounded-full bg-violet-500/20 font-semibold text-violet-300 ring-1 ring-violet-400/20`}
    >
      {initials}
    </div>
  );
}

function LevelBadge({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center rounded-full bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-300">
      Lv.{level}
    </span>
  );
}

function RoleBadge({ role }: { role: "OWNER" | "MEMBER" }) {
  if (role === "OWNER") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-medium text-violet-300">
        <Crown className="h-3 w-3" />
        Owner
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-medium text-white/30">
      Member
    </span>
  );
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.max(0, now - then);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function PostCard({
  post,
  onReplySubmit,
}: {
  post: Post;
  onReplySubmit: (postId: string, content: string) => Promise<void>;
}) {
  const [showReply, setShowReply] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitReply = async () => {
    if (!replyContent.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onReplySubmit(post.id, replyContent.trim());
      setReplyContent("");
      setShowReply(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="glass-card rounded-xl p-5">
      <div className="flex items-start gap-3">
        <Avatar name={post.user.name} image={post.user.image} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-white/90">{post.user.name}</span>
            <LevelBadge level={post.user.level} />
            <span className="text-xs text-white/30">
              {timeAgo(post.createdAt)}
            </span>
          </div>
          <div className="mt-2 text-sm leading-relaxed text-white/70 prose-invert prose-sm max-w-none [&_p]:mb-2 [&_p:last-child]:mb-0 [&_code]:rounded [&_code]:bg-white/5 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-violet-300 [&_pre]:rounded-lg [&_pre]:bg-white/5 [&_pre]:p-3">
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </div>
          <button
            onClick={() => setShowReply(!showReply)}
            className="mt-3 flex items-center gap-1.5 text-xs text-white/30 transition-colors hover:text-violet-400"
          >
            <CornerDownRight className="h-3.5 w-3.5" />
            Reply
            {post.replies.length > 0 && (
              <span className="text-white/20">({post.replies.length})</span>
            )}
          </button>
        </div>
      </div>

      {post.replies.length > 0 && (
        <div className="mt-4 ml-13 space-y-3 border-l border-white/5 pl-4">
          {post.replies.map((reply) => (
            <div key={reply.id} className="flex items-start gap-2.5">
              <Avatar name={reply.user.name} image={reply.user.image} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-white/80">
                    {reply.user.name}
                  </span>
                  <LevelBadge level={reply.user.level} />
                  <span className="text-[11px] text-white/25">
                    {timeAgo(reply.createdAt)}
                  </span>
                </div>
                <div className="mt-1 text-sm leading-relaxed text-white/60 prose-invert prose-sm max-w-none [&_p]:mb-1 [&_p:last-child]:mb-0 [&_code]:rounded [&_code]:bg-white/5 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-violet-300">
                  <ReactMarkdown>{reply.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showReply && (
        <div className="mt-4 ml-13 flex gap-2">
          <textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Write a reply..."
            rows={2}
            className="glass-input flex-1 resize-none rounded-lg px-3 py-2 text-sm text-white/90 placeholder:text-white/25 focus:outline-none"
          />
          <Button
            onClick={handleSubmitReply}
            disabled={!replyContent.trim() || submitting}
            className="h-auto self-end bg-violet-500/20 text-violet-300 hover:bg-violet-500/30"
            size="sm"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="ambient-bg min-h-screen bg-[#06060b] text-white">
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Skeleton className="mb-8 h-5 w-24 bg-white/5" />
        <Skeleton className="mb-3 h-10 w-72 bg-white/5" />
        <Skeleton className="mb-2 h-5 w-48 bg-white/5" />
        <Skeleton className="mb-6 h-4 w-full max-w-lg bg-white/5" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="h-28 w-full rounded-xl bg-white/5" />
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-36 w-full rounded-xl bg-white/5" />
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl bg-white/5" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GroupDetailPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = use(params);

  const [group, setGroup] = useState<Group | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [joining, setJoining] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchGroup = useCallback(async () => {
    try {
      const res = await fetch(`/api/groups/${groupId}`);
      if (res.ok) {
        setGroup(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch(`/api/groups/${groupId}/posts`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts);
      }
    } finally {
      setPostsLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchGroup();
    fetchPosts();
  }, [fetchGroup, fetchPosts]);

  const handleJoin = async () => {
    if (joining) return;
    setJoining(true);
    try {
      const res = await fetch(`/api/groups/${groupId}/join`, { method: "POST" });
      if (res.ok) {
        await fetchGroup();
      }
    } finally {
      setJoining(false);
    }
  };

  const handleNewPost = async () => {
    if (!newPostContent.trim() || posting) return;
    setPosting(true);
    try {
      const res = await fetch(`/api/groups/${groupId}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newPostContent.trim() }),
      });
      if (res.ok) {
        setNewPostContent("");
        await fetchPosts();
      }
    } finally {
      setPosting(false);
    }
  };

  const handleReply = async (postId: string, content: string) => {
    const res = await fetch(`/api/groups/${groupId}/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, parentId: postId }),
    });
    if (res.ok) {
      await fetchPosts();
    }
  };

  const copyInviteCode = () => {
    if (!group) return;
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <LoadingSkeleton />;

  if (!group) {
    return (
      <div className="ambient-bg flex min-h-screen items-center justify-center bg-[#06060b] text-white">
        <div className="relative z-10 text-center">
          <h1 className="mb-2 text-2xl font-bold">Group not found</h1>
          <p className="mb-6 text-white/50">
            This group may have been removed or you don&apos;t have access.
          </p>
          <Link href="/groups">
            <Button variant="outline" className="glass border-white/10">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Groups
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="ambient-bg min-h-screen bg-[#06060b] text-white">
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Back link */}
        <Link
          href="/groups"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-white/40 transition-colors hover:text-violet-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Groups
        </Link>

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-gradient text-3xl font-bold tracking-tight sm:text-4xl">
                {group.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center rounded-full bg-violet-500/15 px-3 py-1 text-xs font-medium text-violet-300">
                  {group.topic}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-white/40">
                  <Users className="h-3.5 w-3.5" />
                  {group.members.length} member{group.members.length !== 1 && "s"}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-white/40">
                  <MessageSquare className="h-3.5 w-3.5" />
                  {group.postCount} post{group.postCount !== 1 && "s"}
                </span>
              </div>
              {group.description && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/50">
                  {group.description}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              {/* Invite code pill */}
              <button
                onClick={copyInviteCode}
                className="glass-bubble flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-all hover:bg-white/8"
              >
                <span className="font-mono text-xs text-white/50">
                  {group.inviteCode}
                </span>
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-green-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-white/30" />
                )}
              </button>

              {!group.isMember && (
                <Button
                  onClick={handleJoin}
                  disabled={joining}
                  className="bg-violet-500 text-white hover:bg-violet-600"
                >
                  {joining ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Users className="mr-2 h-4 w-4" />
                  )}
                  Join Group
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Discussion thread */}
          <div className="space-y-4 lg:col-span-2">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white/90">
              <MessageSquare className="h-5 w-5 text-violet-400" />
              Discussion
            </h2>

            {/* New post composer */}
            {group.isMember && (
              <div className="glass-md rounded-xl p-4">
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Share something with the group..."
                  rows={3}
                  className="glass-input w-full resize-none rounded-lg px-4 py-3 text-sm text-white/90 placeholder:text-white/25 focus:outline-none"
                />
                <div className="mt-3 flex justify-end">
                  <Button
                    onClick={handleNewPost}
                    disabled={!newPostContent.trim() || posting}
                    className="bg-violet-500/20 text-violet-300 hover:bg-violet-500/30"
                  >
                    {posting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-4 w-4" />
                    )}
                    Post
                  </Button>
                </div>
              </div>
            )}

            {/* Posts list */}
            {postsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-36 w-full rounded-xl bg-white/5"
                  />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="glass-card flex flex-col items-center rounded-xl py-16 text-center">
                <MessageSquare className="mb-3 h-10 w-10 text-white/10" />
                <p className="text-sm text-white/30">
                  No posts yet. Start the conversation!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onReplySubmit={handleReply}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Members sidebar */}
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white/90">
              <Users className="h-5 w-5 text-violet-400" />
              Members
              <span className="text-sm font-normal text-white/30">
                ({group.members.length})
              </span>
            </h2>
            <div className="space-y-2">
              {group.members.map((member) => (
                <div
                  key={member.id}
                  className="glass-card flex items-center gap-3 rounded-xl p-3"
                >
                  <Avatar name={member.name} image={member.image} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-white/85">
                        {member.name}
                      </span>
                      <RoleBadge role={member.role} />
                    </div>
                    <div className="flex items-center gap-2">
                      <LevelBadge level={member.level} />
                      <span className="text-[11px] text-white/25">
                        {member.xp.toLocaleString()} XP
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
