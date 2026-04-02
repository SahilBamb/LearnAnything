"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";
import {
  BrainCircuit,
  Loader2,
  Mail,
  GitBranch,
} from "lucide-react";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);

  async function handleCredentials(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return;
    if (mode === "register" && !name.trim()) {
      setError("Please enter your name");
      return;
    }

    setIsLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      redirect: false,
      email,
      password,
      name: mode === "register" ? name : "",
      isRegister: mode === "register" ? "true" : "false",
    });

    if (result?.error) {
      setError(
        result.error === "CredentialsSignin"
          ? "Invalid email or password"
          : result.error
      );
      setIsLoading(false);
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  }

  async function handleOAuth(provider: string) {
    setOauthLoading(provider);
    await signIn(provider, { callbackUrl });
  }

  const hasGithub = true;
  const hasGoogle = true;

  return (
    <div className="min-h-screen bg-background ambient-bg flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 border border-violet-500/20">
              <BrainCircuit className="h-7 w-7 text-violet-400" />
            </div>
          </div>
          <h1 className="text-2xl font-semibold text-white/90">
            {mode === "signin" ? "Welcome back" : "Create account"}
          </h1>
          <p className="mt-1 text-sm text-white/40">
            {mode === "signin"
              ? "Sign in to continue learning"
              : "Start your learning journey"}
          </p>
        </div>

        <div className="glass-md rounded-2xl p-6 space-y-5">
          {/* OAuth buttons */}
          {(hasGithub || hasGoogle) && (
            <>
              <div className="space-y-2.5">
                {hasGithub && (
                  <button
                    onClick={() => handleOAuth("github")}
                    disabled={!!oauthLoading}
                    className="glass-card w-full flex items-center justify-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-white/80 hover:text-white transition-colors disabled:opacity-40"
                  >
                    {oauthLoading === "github" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <GitBranch className="h-4 w-4" />
                    )}
                    Continue with GitHub
                  </button>
                )}
                {hasGoogle && (
                  <button
                    onClick={() => handleOAuth("google")}
                    disabled={!!oauthLoading}
                    className="glass-card w-full flex items-center justify-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-white/80 hover:text-white transition-colors disabled:opacity-40"
                  >
                    {oauthLoading === "google" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Mail className="h-4 w-4" />
                    )}
                    Continue with Google
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-white/5" />
                <span className="text-xs text-white/20">or</span>
                <div className="flex-1 h-px bg-white/5" />
              </div>
            </>
          )}

          {/* Credentials form */}
          <form onSubmit={handleCredentials} className="space-y-3">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-medium text-white/40 mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="glass-input w-full rounded-xl px-4 py-2.5 text-sm text-white/90 placeholder:text-white/20"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-white/40 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm text-white/90 placeholder:text-white/20"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/40 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="glass-input w-full rounded-xl px-4 py-2.5 text-sm text-white/90 placeholder:text-white/20"
              />
            </div>

            {error && (
              <div className="glass rounded-lg border-red-500/20 bg-red-500/5 px-3 py-2">
                <p className="text-xs text-red-400">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full gap-2 bg-violet-500/80 hover:bg-violet-500/90 text-white border-0 rounded-xl"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signin" ? "Sign In" : "Create Account"}
            </Button>
          </form>

          <div className="text-center">
            <button
              onClick={() => {
                setMode(mode === "signin" ? "register" : "signin");
                setError(null);
              }}
              className="text-xs text-white/30 hover:text-white/60 transition-colors"
            >
              {mode === "signin"
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-white/15">
          <span className="text-gradient">LearnAnything</span> — AI-powered
          adaptive learning
        </p>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background ambient-bg flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-violet-400" />
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
