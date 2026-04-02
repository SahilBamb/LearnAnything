"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import confetti from "canvas-confetti";

interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

interface XpResult {
  xpAwarded: number;
  totalXp: number;
  level: number;
  leveledUp: boolean;
  newAchievements: AchievementDef[];
  streak: number;
}

interface GamificationToast {
  id: string;
  type: "xp" | "level_up" | "achievement" | "streak";
  title: string;
  subtitle?: string;
  icon?: string;
}

interface GamificationContextValue {
  awardXp: (source: string, sourceId?: string) => Promise<XpResult | null>;
  toasts: GamificationToast[];
  dismissToast: (id: string) => void;
}

const GamificationContext = createContext<GamificationContextValue>({
  awardXp: async () => null,
  toasts: [],
  dismissToast: () => {},
});

export function useGamification() {
  return useContext(GamificationContext);
}

function fireConfetti() {
  const duration = 2000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.7 },
      colors: ["#a78bfa", "#c4b5fd", "#7c3aed", "#fbbf24", "#34d399"],
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.7 },
      colors: ["#a78bfa", "#c4b5fd", "#7c3aed", "#fbbf24", "#34d399"],
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

function fireBurst() {
  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: ["#a78bfa", "#c4b5fd", "#7c3aed", "#fbbf24"],
  });
}

export function GamificationProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<GamificationToast[]>([]);

  const addToast = useCallback((toast: Omit<GamificationToast, "id">) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const awardXpFn = useCallback(
    async (source: string, sourceId?: string): Promise<XpResult | null> => {
      try {
        const res = await fetch("/api/gamification/xp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ source, sourceId }),
        });
        if (!res.ok) return null;
        const result: XpResult = await res.json();

        addToast({
          type: "xp",
          title: `+${result.xpAwarded} XP`,
          subtitle: source.replace(/_/g, " "),
        });

        if (result.leveledUp) {
          fireConfetti();
          setTimeout(() => {
            addToast({
              type: "level_up",
              title: `Level ${result.level}!`,
              subtitle: "You leveled up!",
              icon: "🎉",
            });
          }, 300);
        }

        for (const ach of result.newAchievements) {
          fireBurst();
          setTimeout(() => {
            addToast({
              type: "achievement",
              title: ach.title,
              subtitle: ach.description,
              icon: ach.icon,
            });
          }, 600);
        }

        return result;
      } catch {
        return null;
      }
    },
    [addToast]
  );

  return (
    <GamificationContext.Provider
      value={{ awardXp: awardXpFn, toasts, dismissToast }}
    >
      {children}
      <GamificationToasts toasts={toasts} onDismiss={dismissToast} />
    </GamificationContext.Provider>
  );
}

function GamificationToasts({
  toasts,
  onDismiss,
}: {
  toasts: GamificationToast[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => onDismiss(toast.id)}
          className="pointer-events-auto animate-in slide-in-from-right-5 fade-in duration-300 cursor-pointer"
        >
          <div
            className={`glass-strong rounded-xl px-4 py-3 flex items-center gap-3 min-w-[220px] shadow-lg border ${
              toast.type === "level_up"
                ? "border-amber-400/30 shadow-amber-500/10"
                : toast.type === "achievement"
                  ? "border-violet-400/30 shadow-violet-500/10"
                  : toast.type === "streak"
                    ? "border-orange-400/30 shadow-orange-500/10"
                    : "border-violet-400/20 shadow-violet-500/5"
            }`}
          >
            <div className="text-lg shrink-0">
              {toast.icon ||
                (toast.type === "xp"
                  ? "✦"
                  : toast.type === "streak"
                    ? "🔥"
                    : "⭐")}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white/90 truncate">
                {toast.title}
              </p>
              {toast.subtitle && (
                <p className="text-xs text-white/40 truncate">{toast.subtitle}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
