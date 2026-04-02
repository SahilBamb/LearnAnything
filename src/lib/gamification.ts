import { prisma } from "@/lib/db";

// ──── XP Values ────
export const XP_VALUES = {
  lesson_view: 10,
  note_taken: 15,
  diagnostic_complete: 50,
  final_exam_complete: 75,
  course_complete: 100,
  flashcard_review: 5,
  flashcard_generate: 20,
  topic_created: 25,
} as const;

export type XpSource = keyof typeof XP_VALUES;

// ──── Level Calculation ────
// Level thresholds: 0, 100, 250, 500, 850, 1300, 1850, 2500, 3300, 4250, 5350 ...
// Formula: xpForLevel(n) = sum of (100 + 50*(i-1)) for i=1..n-1
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  const n = level - 1;
  return n * 100 + 50 * n * (n - 1) / 2;
}

export function levelFromXp(totalXp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= totalXp) {
    level++;
  }
  return level;
}

export function xpProgress(totalXp: number): {
  level: number;
  currentXp: number;
  xpForCurrent: number;
  xpForNext: number;
  progressPercent: number;
} {
  const level = levelFromXp(totalXp);
  const xpForCurrent = xpForLevel(level);
  const xpForNext = xpForLevel(level + 1);
  const range = xpForNext - xpForCurrent;
  const currentXp = totalXp - xpForCurrent;
  return {
    level,
    currentXp,
    xpForCurrent,
    xpForNext,
    progressPercent: range > 0 ? Math.min(100, Math.round((currentXp / range) * 100)) : 0,
  };
}

// ──── Achievement Definitions ────
export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first_topic", title: "Explorer", description: "Start your first topic", icon: "🧭", color: "violet" },
  { id: "first_course", title: "Student", description: "Complete your first diagnostic", icon: "📖", color: "blue" },
  { id: "first_exam", title: "Test Taker", description: "Complete your first final exam", icon: "🎓", color: "emerald" },
  { id: "first_review", title: "Reviewer", description: "Review your first flashcard", icon: "🔄", color: "amber" },
  { id: "note_taker", title: "Scribe", description: "Take your first note", icon: "📝", color: "cyan" },
  { id: "streak_3", title: "Consistent", description: "Maintain a 3-day streak", icon: "🔥", color: "orange" },
  { id: "streak_7", title: "Dedicated", description: "Maintain a 7-day streak", icon: "⚡", color: "yellow" },
  { id: "streak_30", title: "Unstoppable", description: "Maintain a 30-day streak", icon: "💎", color: "pink" },
  { id: "xp_100", title: "Beginner", description: "Earn 100 XP", icon: "⭐", color: "violet" },
  { id: "xp_500", title: "Learner", description: "Earn 500 XP", icon: "🌟", color: "amber" },
  { id: "xp_1000", title: "Scholar", description: "Earn 1,000 XP", icon: "✨", color: "yellow" },
  { id: "xp_5000", title: "Master", description: "Earn 5,000 XP", icon: "👑", color: "amber" },
  { id: "mastery_50", title: "Half Way", description: "Reach 50% mastery on any topic", icon: "📊", color: "blue" },
  { id: "mastery_90", title: "Expert", description: "Reach 90% mastery on any topic", icon: "🏆", color: "emerald" },
  { id: "topics_5", title: "Polymath", description: "Study 5 different topics", icon: "🌐", color: "violet" },
  { id: "topics_10", title: "Renaissance", description: "Study 10 different topics", icon: "🎭", color: "pink" },
  { id: "reviews_50", title: "Diligent", description: "Complete 50 flashcard reviews", icon: "🃏", color: "cyan" },
  { id: "reviews_200", title: "Card Master", description: "Complete 200 flashcard reviews", icon: "🎴", color: "emerald" },
  { id: "level_5", title: "Rising Star", description: "Reach level 5", icon: "🌙", color: "violet" },
  { id: "level_10", title: "Sage", description: "Reach level 10", icon: "🔮", color: "pink" },
];

export function getAchievementDef(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

// ──── Core: Award XP + Check Achievements + Update Streak ────
export async function awardXp(
  userId: string,
  source: XpSource,
  sourceId?: string,
): Promise<{
  xpAwarded: number;
  totalXp: number;
  level: number;
  leveledUp: boolean;
  newAchievements: AchievementDef[];
  streak: number;
}> {
  const amount = XP_VALUES[source];

  const oldUser = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const oldLevel = oldUser.level;

  await prisma.xpEvent.create({
    data: { userId, amount, source, sourceId },
  });

  const newTotalXp = oldUser.totalXp + amount;
  const newLevel = levelFromXp(newTotalXp);

  // Streak logic
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  let newStreak = oldUser.currentStreak;
  let newLongest = oldUser.longestStreak;

  if (oldUser.lastActiveDate !== today) {
    if (oldUser.lastActiveDate === yesterday) {
      newStreak = oldUser.currentStreak + 1;
    } else if (oldUser.lastActiveDate !== today) {
      newStreak = 1;
    }
    newLongest = Math.max(newLongest, newStreak);
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      totalXp: newTotalXp,
      level: newLevel,
      currentStreak: newStreak,
      longestStreak: newLongest,
      lastActiveDate: today,
    },
  });

  // Check for new achievements
  const newAchievements = await checkAndUnlockAchievements(userId, newTotalXp, newLevel, newStreak);

  return {
    xpAwarded: amount,
    totalXp: newTotalXp,
    level: newLevel,
    leveledUp: newLevel > oldLevel,
    newAchievements,
    streak: newStreak,
  };
}

async function checkAndUnlockAchievements(
  userId: string,
  totalXp: number,
  level: number,
  streak: number,
): Promise<AchievementDef[]> {
  const existing = await prisma.userAchievement.findMany({
    where: { userId },
    select: { achievementId: true },
  });
  const unlocked = new Set(existing.map((a) => a.achievementId));
  const toUnlock: string[] = [];

  // XP milestones
  if (totalXp >= 100 && !unlocked.has("xp_100")) toUnlock.push("xp_100");
  if (totalXp >= 500 && !unlocked.has("xp_500")) toUnlock.push("xp_500");
  if (totalXp >= 1000 && !unlocked.has("xp_1000")) toUnlock.push("xp_1000");
  if (totalXp >= 5000 && !unlocked.has("xp_5000")) toUnlock.push("xp_5000");

  // Level milestones
  if (level >= 5 && !unlocked.has("level_5")) toUnlock.push("level_5");
  if (level >= 10 && !unlocked.has("level_10")) toUnlock.push("level_10");

  // Streak milestones
  if (streak >= 3 && !unlocked.has("streak_3")) toUnlock.push("streak_3");
  if (streak >= 7 && !unlocked.has("streak_7")) toUnlock.push("streak_7");
  if (streak >= 30 && !unlocked.has("streak_30")) toUnlock.push("streak_30");

  // Activity-based (count from DB)
  if (!unlocked.has("first_topic") || !unlocked.has("topics_5") || !unlocked.has("topics_10")) {
    const topicCount = await prisma.topic.count({ where: { userId } });
    if (topicCount >= 1 && !unlocked.has("first_topic")) toUnlock.push("first_topic");
    if (topicCount >= 5 && !unlocked.has("topics_5")) toUnlock.push("topics_5");
    if (topicCount >= 10 && !unlocked.has("topics_10")) toUnlock.push("topics_10");
  }

  if (!unlocked.has("first_course")) {
    const diagCount = await prisma.diagnosticEvaluation.count({
      where: { diagnostic: { topic: { userId } } },
    });
    if (diagCount >= 1) toUnlock.push("first_course");
  }

  if (!unlocked.has("first_exam")) {
    const examCount = await prisma.finalExamEvaluation.count({
      where: { finalExam: { course: { topic: { userId } } } },
    });
    if (examCount >= 1) toUnlock.push("first_exam");
  }

  if (!unlocked.has("first_review") || !unlocked.has("reviews_50") || !unlocked.has("reviews_200")) {
    const reviewCount = await prisma.flashcardReview.count({
      where: { flashcard: { lesson: { section: { course: { topic: { userId } } } } } },
    });
    if (reviewCount >= 1 && !unlocked.has("first_review")) toUnlock.push("first_review");
    if (reviewCount >= 50 && !unlocked.has("reviews_50")) toUnlock.push("reviews_50");
    if (reviewCount >= 200 && !unlocked.has("reviews_200")) toUnlock.push("reviews_200");
  }

  if (!unlocked.has("note_taker")) {
    const noteCount = await prisma.lessonNote.count({ where: { userId } });
    if (noteCount >= 1) toUnlock.push("note_taker");
  }

  if (!unlocked.has("mastery_50") || !unlocked.has("mastery_90")) {
    const topicProfiles = await prisma.topicProfile.findMany({
      where: { topic: { userId } },
      select: { latestMasteryScore: true },
    });
    const maxMastery = Math.max(0, ...topicProfiles.map((p) => p.latestMasteryScore));
    if (maxMastery >= 50 && !unlocked.has("mastery_50")) toUnlock.push("mastery_50");
    if (maxMastery >= 90 && !unlocked.has("mastery_90")) toUnlock.push("mastery_90");
  }

  if (toUnlock.length > 0) {
    for (const achievementId of toUnlock) {
      await prisma.userAchievement.upsert({
        where: { userId_achievementId: { userId, achievementId } },
        create: { userId, achievementId },
        update: {},
      });
    }
  }

  return toUnlock
    .map((id) => getAchievementDef(id))
    .filter((a): a is AchievementDef => !!a);
}
