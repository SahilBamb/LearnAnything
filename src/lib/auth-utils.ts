import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function getCurrentUserId(): Promise<string> {
  const session = await auth();

  if (session?.user?.id) {
    return session.user.id;
  }

  const fallback = await prisma.user.findFirst({
    where: { email: null, passwordHash: null },
    orderBy: { createdAt: "asc" },
  });

  if (fallback) return fallback.id;

  const newUser = await prisma.user.create({
    data: { name: "Learner" },
  });
  return newUser.id;
}

export async function requireAuth(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return session.user.id;
}
