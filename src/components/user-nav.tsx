"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { XpBar } from "@/components/xp-bar";

export function UserNav() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="h-8 w-8 rounded-full bg-white/5 animate-pulse" />
    );
  }

  if (!session?.user) {
    return (
      <Link
        href="/auth/signin"
        className="glass inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-white/40 hover:text-white/70 transition-colors"
      >
        <LogIn className="h-3.5 w-3.5" />
        Sign In
      </Link>
    );
  }

  const initials = (session.user.name || "L")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center gap-3">
      <XpBar compact />
      <Link href="/profile" className="group">
        {session.user.image ? (
          <img
            src={session.user.image}
            alt={session.user.name || "User"}
            className="h-8 w-8 rounded-full border border-white/10 group-hover:border-violet-400/50 transition-colors"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/15 border border-violet-500/20 text-xs font-medium text-violet-400 group-hover:border-violet-400/50 transition-colors">
            {initials}
          </div>
        )}
      </Link>
    </div>
  );
}
