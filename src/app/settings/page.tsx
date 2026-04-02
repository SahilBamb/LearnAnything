"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  User,
  Mail,
  Save,
  LogOut,
  Trash2,
  Loader2,
} from "lucide-react";

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const [displayName, setDisplayName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.name) {
      setDisplayName(session.user.name);
    }
  }, [session]);

  async function handleSaveName() {
    if (!displayName.trim()) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: displayName.trim() }),
      });
      if (res.ok) {
        setSaveMessage("Name updated successfully.");
      } else {
        setSaveMessage("Failed to update name.");
      }
    } catch {
      setSaveMessage("Failed to update name.");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(null), 3000);
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background ambient-bg">
        <div className="mx-auto max-w-2xl px-6 py-12">
          <Skeleton className="mb-8 h-8 w-32 bg-white/5" />
          <Skeleton className="h-64 w-full rounded-2xl bg-white/5" />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated" || !session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background ambient-bg">
        <div className="glass-md rounded-2xl p-10 text-center max-w-sm">
          <User className="mx-auto mb-4 h-10 w-10 text-white/20" />
          <p className="text-white/60 mb-6">
            Sign in to access settings.
          </p>
          <Link href="/auth/signin">
            <Button className="bg-violet-500/80 text-white hover:bg-violet-500/90">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background ambient-bg">
      <div className="relative z-10 mx-auto max-w-2xl px-6 py-12">
        {/* Back link */}
        <Link href="/dashboard">
          <Button
            variant="ghost"
            size="sm"
            className="mb-8 gap-2 text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Button>
        </Link>

        {/* Header */}
        <div className="glass rounded-2xl px-6 py-5 mb-8">
          <h1 className="text-2xl font-semibold text-white/90 flex items-center gap-2">
            <User className="h-6 w-6 text-violet-400" />
            Settings
          </h1>
          <p className="mt-1 text-sm text-white/40">
            Manage your account preferences
          </p>
        </div>

        {/* Profile section */}
        <div className="glass-md rounded-2xl p-6 mb-6">
          <h2 className="text-base font-semibold text-white/90 mb-5">
            Profile
          </h2>

          {/* Display name */}
          <div className="mb-5">
            <label className="mb-2 block text-sm text-white/50 flex items-center gap-2">
              <User className="h-3.5 w-3.5" />
              Display Name
            </label>
            <div className="flex gap-3">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="glass-input flex-1 rounded-xl px-4 py-2.5 text-sm text-white/90 placeholder:text-white/25 outline-none"
                placeholder="Your name"
              />
              <Button
                onClick={handleSaveName}
                disabled={saving || !displayName.trim()}
                className="gap-2 bg-violet-500/80 text-white hover:bg-violet-500/90 disabled:opacity-40"
                size="lg"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save
              </Button>
            </div>
            {saveMessage && (
              <p className="mt-2 text-xs text-violet-400/80">{saveMessage}</p>
            )}
          </div>

          {/* Email (read-only) */}
          <div>
            <label className="mb-2 block text-sm text-white/50 flex items-center gap-2">
              <Mail className="h-3.5 w-3.5" />
              Email
            </label>
            <div className="glass rounded-xl px-4 py-2.5 text-sm text-white/50">
              {session.user?.email ?? "No email"}
            </div>
            <p className="mt-1.5 text-xs text-white/25">
              Email is managed by your OAuth provider and cannot be changed here.
            </p>
          </div>
        </div>

        {/* Session section */}
        <div className="glass-md rounded-2xl p-6 mb-6">
          <h2 className="text-base font-semibold text-white/90 mb-5">
            Session
          </h2>
          <Button
            onClick={() => signOut({ callbackUrl: "/auth/signin" })}
            variant="secondary"
            className="gap-2 glass border-white/[0.08] bg-white/[0.04] text-white/70 hover:bg-white/[0.08]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>

        {/* Danger zone */}
        <div className="rounded-2xl border border-red-500/15 bg-red-500/[0.03] p-6">
          <h2 className="text-base font-semibold text-red-400/80 mb-2">
            Danger Zone
          </h2>
          <p className="text-sm text-white/35 mb-4">
            Permanently delete your account and all associated data. This action
            cannot be undone.
          </p>
          <Button
            variant="destructive"
            className="gap-2"
            disabled
          >
            <Trash2 className="h-4 w-4" />
            Delete Account
          </Button>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-xs text-white/15">
            <span className="text-gradient">LearnAnything</span> — AI-powered
            adaptive learning
          </p>
        </div>
      </div>
    </div>
  );
}
