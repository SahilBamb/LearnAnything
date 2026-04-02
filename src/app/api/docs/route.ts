import { NextResponse } from "next/server";

const API_DOCS = {
  name: "LearnAnything API",
  version: "0.1.0",
  description: "AI-powered adaptive learning platform API",
  endpoints: [
    { method: "GET", path: "/api/health", description: "System health check and DB status" },
    { method: "GET", path: "/api/admin/stats", description: "Platform-wide statistics (admin)" },
    { method: "GET", path: "/api/docs", description: "This API documentation" },

    { method: "GET", path: "/api/topics", description: "List all topics for the authenticated user" },
    { method: "POST", path: "/api/topics", description: "Create a new topic (triggers AI diagnostic generation)", body: "{ topicPrompt, priorKnowledge }" },
    { method: "GET", path: "/api/topics/:topicId", description: "Get topic details with latest course" },
    { method: "POST", path: "/api/topics/:topicId/diagnostic", description: "Submit diagnostic responses", body: "{ responses: [{ questionId, answer }] }" },
    { method: "POST", path: "/api/topics/:topicId/next-course", description: "Generate the next course iteration" },
    { method: "GET", path: "/api/topics/:topicId/analytics", description: "Get mastery timeline analytics" },

    { method: "GET", path: "/api/courses/:courseId", description: "Get full course with sections and lessons" },

    { method: "POST", path: "/api/lessons/:lessonId/chat", description: "Chat with AI about a lesson", body: "{ messages: [{ role, content }] }" },
    { method: "POST", path: "/api/lessons/:lessonId/explain", description: "Get an alternative explanation of a lesson" },
    { method: "GET", path: "/api/lessons/:lessonId/flashcards", description: "Get flashcards for a lesson" },
    { method: "POST", path: "/api/lessons/:lessonId/flashcards", description: "Generate AI flashcards for a lesson" },
    { method: "POST", path: "/api/lessons/:lessonId/teach-back", description: "Submit a teach-back explanation for AI evaluation", body: "{ explanation }" },

    { method: "GET", path: "/api/flashcards/review", description: "Get due flashcards for review" },
    { method: "POST", path: "/api/flashcards/review", description: "Submit a flashcard review rating", body: "{ flashcardId, quality }" },

    { method: "GET", path: "/api/notes", description: "Get notes for a lesson", query: "?lessonId" },
    { method: "POST", path: "/api/notes", description: "Create or update a note", body: "{ lessonId, content }" },

    { method: "POST", path: "/api/diagnostics/:diagnosticId/responses", description: "Submit diagnostic responses" },
    { method: "POST", path: "/api/final-exams/:finalExamId/responses", description: "Submit final exam responses" },

    { method: "GET", path: "/api/dashboard", description: "Get dashboard overview data" },
    { method: "GET", path: "/api/search", description: "Global search across topics, lessons, notes", query: "?q" },

    { method: "GET", path: "/api/gamification", description: "Get user XP, level, streak, achievements" },
    { method: "POST", path: "/api/gamification/xp", description: "Award XP for an action", body: "{ source, sourceId }" },

    { method: "GET", path: "/api/groups", description: "List study groups", query: "?filter=mine|all" },
    { method: "POST", path: "/api/groups", description: "Create a study group", body: "{ name, description, topic }" },
    { method: "GET", path: "/api/groups/:groupId", description: "Get group details with members" },
    { method: "POST", path: "/api/groups/:groupId/join", description: "Join a study group" },
    { method: "GET", path: "/api/groups/:groupId/posts", description: "Get discussion posts for a group" },
    { method: "POST", path: "/api/groups/:groupId/posts", description: "Create a discussion post or reply", body: "{ content, parentId? }" },

    { method: "GET", path: "/api/study-buddy", description: "Get chat history", query: "?topicId" },
    { method: "POST", path: "/api/study-buddy", description: "Send a message to the AI study buddy", body: "{ message, topicId? }" },
    { method: "GET", path: "/api/learning-paths", description: "Get user's learning paths" },
    { method: "POST", path: "/api/learning-paths", description: "Generate a new learning path", body: "{ goal }" },
    { method: "GET", path: "/api/study-plan", description: "Get recent study plans" },
    { method: "POST", path: "/api/study-plan", description: "Generate a new study plan", body: "{ days }" },
    { method: "GET", path: "/api/knowledge-graph/:topicId", description: "Generate knowledge graph for a topic" },

    { method: "GET", path: "/api/export/course-pdf", description: "Get course data for PDF export", query: "?topicId" },
    { method: "GET", path: "/api/export/flashcards-anki", description: "Export flashcards in Anki format", query: "?topicId" },
    { method: "GET", path: "/api/export/certificate", description: "Get certificate data", query: "?topicId" },

    { method: "POST", path: "/api/user/profile", description: "Update user profile", body: "{ name }" },
  ],
  authentication: "NextAuth.js sessions (JWT). All endpoints require authentication unless noted.",
  rateLimit: "AI-heavy endpoints are rate-limited to 5-20 requests per minute per user.",
};

export async function GET() {
  return NextResponse.json(API_DOCS);
}
