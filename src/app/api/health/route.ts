import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const start = Date.now();

  try {
    await prisma.$queryRawUnsafe("SELECT 1");
    const dbLatency = Date.now() - start;

    const userCount = await prisma.user.count();
    const topicCount = await prisma.topic.count();

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: { status: "connected", latencyMs: dbLatency },
      counts: { users: userCount, topics: topicCount },
      version: process.env.npm_package_version || "0.1.0",
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        database: { status: "disconnected", error: String(error) },
      },
      { status: 503 }
    );
  }
}
