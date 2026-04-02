import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth-utils";
import { awardXp, XP_VALUES, type XpSource } from "@/lib/gamification";

export async function POST(request: Request) {
  try {
    const userId = await getCurrentUserId();
    const { source, sourceId } = await request.json();

    if (!source || !(source in XP_VALUES)) {
      return NextResponse.json(
        { error: `Invalid source. Valid: ${Object.keys(XP_VALUES).join(", ")}` },
        { status: 400 }
      );
    }

    const result = await awardXp(userId, source as XpSource, sourceId);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to award XP:", error);
    return NextResponse.json(
      { error: "Failed to award XP" },
      { status: 500 }
    );
  }
}
