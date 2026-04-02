"use client";

import { useState, useEffect, useCallback } from "react";
import { MarketingNav } from "@/components/marketing-nav";
import {
  Rocket,
  Sparkles,
  ClipboardCheck,
  BookOpen,
  Play,
  Layers,
  Brain,
  Trophy,
  Users,
  FileDown,
  Shield,
  Search,
  Settings,
  Server,
  Cpu,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

const sections = [
  { id: "getting-started", label: "Getting Started", icon: Rocket },
  { id: "adaptive-courses", label: "Adaptive Courses", icon: Sparkles },
  { id: "diagnostics", label: "Diagnostics & Assessment", icon: ClipboardCheck },
  { id: "learning-workspace", label: "Learning Workspace", icon: BookOpen },
  { id: "interactive-content", label: "Interactive Content", icon: Play },
  { id: "flashcards", label: "Flashcards & Spaced Repetition", icon: Layers },
  { id: "ai-features", label: "AI Features", icon: Brain },
  { id: "gamification", label: "Gamification", icon: Trophy },
  { id: "collaboration", label: "Collaboration", icon: Users },
  { id: "export", label: "Export & Certificates", icon: FileDown },
  { id: "auth", label: "Authentication", icon: Shield },
  { id: "search", label: "Search & Navigation", icon: Search },
  { id: "admin", label: "Admin Dashboard", icon: Settings },
  { id: "api", label: "API Reference", icon: Server },
  { id: "tech-stack", label: "Tech Stack", icon: Cpu },
];

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded text-sm font-mono">
      {children}
    </code>
  );
}

function MethodBadge({ method }: { method: "GET" | "POST" }) {
  return (
    <span
      className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${
        method === "GET"
          ? "bg-teal-100 text-teal-700"
          : "bg-blue-100 text-blue-700"
      }`}
    >
      {method}
    </span>
  );
}

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState("getting-started");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const scrollTo = useCallback((id: string) => {
    setActiveSection(id);
    setMobileSidebarOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: "-120px 0px -60% 0px", threshold: 0 }
      );
      observer.observe(el);
      observers.push(observer);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <div className="ambient-light min-h-screen bg-gradient-to-b from-white via-stone-50/50 to-white text-slate-900">
      <div className="relative z-10">
        <MarketingNav />

        {/* Header */}
        <header className="mx-auto max-w-6xl px-6 pt-28 pb-12">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Documentation
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-500">
            Everything you need to know about LearnAnything — from creating your
            first topic to mastering the API.
          </p>
        </header>

        {/* Mobile sidebar toggle */}
        <div className="sticky top-[72px] z-40 lg:hidden px-6 pb-3">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="glass-light-strong w-full rounded-xl px-4 py-3 flex items-center justify-between text-sm font-medium text-slate-700"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-teal-600" />
              {sections.find((s) => s.id === activeSection)?.label ?? "Navigation"}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform ${mobileSidebarOpen ? "rotate-180" : ""}`}
            />
          </button>
          {mobileSidebarOpen && (
            <nav className="glass-light-strong rounded-xl mt-2 p-2 max-h-[60vh] overflow-y-auto">
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors text-left ${
                    activeSection === s.id
                      ? "bg-teal-50 text-teal-700 font-medium"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <s.icon className="h-4 w-4 shrink-0" />
                  {s.label}
                </button>
              ))}
            </nav>
          )}
        </div>

        {/* Two-column layout */}
        <div className="mx-auto max-w-6xl px-6 flex gap-10">
          {/* Sidebar — desktop */}
          <aside className="hidden lg:block w-64 shrink-0">
            <nav className="glass-light-strong rounded-2xl p-4 sticky top-24">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 px-2">
                On this page
              </p>
              {sections.map((s) => (
                <button
                  key={s.id}
                  onClick={() => scrollTo(s.id)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors text-left ${
                    activeSection === s.id
                      ? "border-l-2 border-teal-600 text-teal-700 font-medium bg-teal-50/60 pl-2.5"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <s.icon className="h-4 w-4 shrink-0" />
                  {s.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <main className="min-w-0 flex-1 pb-32">
            {/* ── Getting Started ── */}
            <section id="getting-started" className="scroll-mt-28">
              <h2 className="text-2xl font-bold text-slate-900">Getting Started</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                LearnAnything is an AI-powered adaptive learning platform that generates
                personalized courses tailored to your existing knowledge, learning goals,
                and pace. Rather than following a one-size-fits-all curriculum, every course
                is dynamically created by GPT-4o based on your diagnostic results and
                ongoing performance.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Creating Your First Topic</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Navigate to <Code>/get-started</Code> to begin a chat-based onboarding flow.
                You will be asked to describe what you want to learn — for example,
                &quot;I want to learn Rust systems programming&quot; or &quot;Teach me
                differential equations.&quot; The AI uses your description plus an optional
                self-assessment of your current level (beginner, intermediate, advanced) to
                create a <Code>Topic</Code> record in the database.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">What Happens Next</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Once your topic is created, you are redirected to a diagnostic test — a set
                of AI-generated free-response questions designed to probe your actual
                understanding. After completing the diagnostic, the platform scores your
                responses, identifies strengths and weaknesses, and uses those results to
                generate a fully structured course with sections, lessons, examples, and
                practice problems.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Prerequisites</h3>
              <ul className="list-disc list-inside text-slate-600 space-y-2 mt-3">
                <li><strong>Node.js 18+</strong> — required for the Next.js development server and build tooling.</li>
                <li><strong>OpenAI API key</strong> — set as <Code>OPENAI_API_KEY</Code> in your <Code>.env</Code> file. All AI features (course generation, diagnostics, flashcards, study buddy) call the OpenAI API.</li>
                <li><strong>SQLite / LibSQL</strong> — the Prisma schema targets SQLite by default via the <Code>@prisma/adapter-libsql</Code> driver adapter. No external database server is needed.</li>
              </ul>
            </section>

            {/* ── Adaptive Course Generation ── */}
            <section id="adaptive-courses" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Adaptive Course Generation</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                Courses in LearnAnything are not pre-authored — they are generated on-the-fly
                by GPT-4o, validated against strict Zod schemas, and stored in the database for
                retrieval and iteration. Every course is specifically crafted for the individual
                learner&apos;s diagnostic results, ensuring no two courses are exactly alike.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Course Structure</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The data model follows a hierarchy: <Code>Topic</Code> → <Code>Course</Code> (versioned) → <Code>Section</Code> → <Code>Lesson</Code>.
                Each topic can have multiple course iterations (version 1, version 2, etc.), where
                later versions incorporate feedback from exams and user notes. Sections group related
                lessons together, and each lesson contains rich markdown content, concrete examples,
                and key takeaways.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Practice Problems</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Every section includes AI-generated practice problems with detailed, step-by-step
                solutions. These problems are calibrated to the difficulty level determined by your
                diagnostic performance and are designed to reinforce the concepts covered in that
                section&apos;s lessons.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Iterative Adaptation</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                After completing a final exam at the end of a course, you can request a
                &quot;next course&quot; via <Code>POST /api/topics/[topicId]/next-course</Code>.
                The system feeds your exam responses, scores, and any notes you&apos;ve taken back
                into the generation prompt. The resulting course version focuses more heavily on
                areas where you struggled and introduces more advanced material where you excelled.
                This creates a continuous improvement loop unique to each learner.
              </p>
            </section>

            {/* ── Diagnostics ── */}
            <section id="diagnostics" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Diagnostic Testing &amp; Assessment</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                Before each course is generated, learners complete an AI-generated diagnostic test.
                These diagnostics are critical to the adaptive engine — they provide the baseline
                understanding that drives course personalization.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Free-Response Format</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Unlike multiple-choice tests that can be gamed, all diagnostic questions use a
                free-response format. Learners type their answers in plain text, and the AI evaluates
                them for correctness, depth of understanding, and conceptual clarity. This approach
                provides a far more accurate picture of genuine comprehension.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Mastery Scoring</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Each diagnostic produces a mastery score on a 0–100 scale. The score is broken down
                into sub-dimensions: <strong>breadth</strong> (how many areas you have some knowledge of),
                <strong> depth</strong> (how deeply you understand core concepts), and
                <strong> confidence</strong> (how certain and precise your answers are). These sub-scores
                are displayed in an animated results screen with a strength/weakness breakdown.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Final Exams</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                At the end of each course iteration, a final exam tests your retention and
                understanding of all sections. The exam follows the same free-response pattern
                and scoring system. Your exam performance directly influences what the next
                course iteration will cover — areas with low scores receive expanded treatment,
                while well-mastered areas are condensed.
              </p>
            </section>

            {/* ── Learning Workspace ── */}
            <section id="learning-workspace" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Learning Workspace</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                The learning workspace at <Code>/learn/[topicId]</Code> is where you spend
                most of your time. It provides a focused, distraction-free environment designed
                for deep study.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Layout &amp; Navigation</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The workspace features a collapsible sidebar listing all sections and their
                lessons. Clicking a lesson loads its content in the main area. A progress bar
                at the top tracks how many lessons you&apos;ve completed in the current course.
                Sections are displayed hierarchically with visual indicators for completion
                status.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Rich Content Rendering</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Lesson content is rendered from markdown using a custom enhanced markdown
                renderer. It supports syntax-highlighted code blocks, mathematical notation,
                Mermaid diagrams, and interactive code sandboxes — all embedded directly
                within the lesson flow.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Note-Taking</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Each lesson includes a note-taking panel where you can write personal notes
                via <Code>POST /api/notes</Code>. Notes are persisted per lesson and are
                fed back into the AI during the next course generation, allowing the system
                to address confusion or interests you&apos;ve expressed.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Explain Differently</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                If a lesson&apos;s explanation doesn&apos;t click, the &quot;Explain
                Differently&quot; button calls <Code>POST /api/lessons/[lessonId]/explain</Code> to
                have the AI rewrite the content using different analogies, examples, or
                approaches. This ensures you can always find an explanation that resonates.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Lesson Chat</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Each lesson has a dedicated AI chat panel powered by <Code>POST /api/lessons/[lessonId]/chat</Code>.
                Ask questions about the material, request clarifications, or explore tangential
                topics — the AI has full context of the lesson content and your notes.
              </p>
            </section>

            {/* ── Interactive Content ── */}
            <section id="interactive-content" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Interactive Content</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                LearnAnything goes beyond static text by embedding several interactive content
                types directly within lesson materials. These features transform passive reading
                into active engagement.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Code Sandbox</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The <Code>CodeSandbox</Code> component provides an in-browser JavaScript and
                TypeScript execution environment. Learners can edit and run code directly within
                lessons. Console output is captured and displayed below the editor, and runtime
                errors are caught and shown with helpful formatting. This is powered entirely
                client-side — no server execution required.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Mermaid Diagrams</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                When the AI generates mermaid-fenced code blocks in lesson content, the enhanced
                markdown renderer automatically detects them and renders interactive SVG diagrams
                using the Mermaid library. Flowcharts, sequence diagrams, entity-relationship
                diagrams, and state machines are all supported, giving visual learners a clear
                picture of complex systems and processes.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Teach-Back Mode</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The teach-back exercise inverts the learning dynamic: instead of consuming content,
                you explain a concept back to the AI in your own words via
                <Code> POST /api/lessons/[lessonId]/teach-back</Code>. The AI scores your
                explanation for accuracy and completeness, then provides targeted feedback on what
                you missed or misunderstood. Research shows that teaching is one of the most
                effective ways to solidify understanding.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Enhanced Markdown</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The <Code>EnhancedMarkdown</Code> component extends standard react-markdown with
                custom renderers that auto-detect code blocks (for syntax highlighting and
                sandboxing), mermaid blocks (for diagram rendering), and mathematical notation.
                This unified renderer is used throughout the application wherever lesson content
                is displayed.
              </p>
            </section>

            {/* ── Flashcards & Spaced Repetition ── */}
            <section id="flashcards" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Flashcards &amp; Spaced Repetition</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                Long-term retention is powered by AI-generated flashcards and the SM-2 spaced
                repetition algorithm. The system automatically creates flashcards from lesson
                content and schedules reviews at optimal intervals to maximize memory retention
                while minimizing study time.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Flashcard Generation</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                After completing a lesson, you can generate flashcards via
                <Code> POST /api/lessons/[lessonId]/flashcards</Code>. The AI extracts key
                concepts, definitions, and relationships from the lesson content and formats
                them as question/answer pairs. Each card is stored with metadata for the
                spaced repetition scheduler.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">SM-2 Algorithm</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The SM-2 (SuperMemo 2) algorithm schedules card reviews based on your performance.
                Each review assigns a quality rating from 0 (complete blackout) to 5 (perfect
                recall). The algorithm maintains an <strong>ease factor</strong> per card (starting
                at 2.5) that adjusts up or down based on your ratings. Cards you struggle with
                appear more frequently; cards you know well are spaced out to intervals of days,
                weeks, or even months.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Daily Review</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The <Code>/review</Code> page shows all cards due for review today. Cards are
                presented with a flip animation — front shows the question, back reveals the
                answer. After flipping, you rate your recall quality, and the scheduler updates
                the next review date. The page also displays review statistics including cards
                reviewed, cards remaining, and your average quality score.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Anki Export</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                All flashcards for a topic can be exported in Anki-compatible tab-separated
                format via <Code>GET /api/export/flashcards-anki</Code>. This lets you import
                your AI-generated cards into Anki or any other SRS tool for offline review.
              </p>
            </section>

            {/* ── AI Features ── */}
            <section id="ai-features" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">AI Features</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                Beyond course generation, LearnAnything integrates AI across every aspect of the
                learning experience. These features work together to create a deeply personalized
                and responsive educational environment.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">AI Study Buddy</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The Study Buddy is a persistent AI chat interface at <Code>/study-buddy</Code> that
                maintains awareness of your topics, courses, and progress. Unlike generic chatbots,
                the Study Buddy has full context of your learning materials and can reference specific
                lessons, explain concepts in the context of what you&apos;ve already learned, and
                suggest what to focus on next. Conversations are stored and accessible via
                <Code> GET /api/study-buddy</Code>.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Learning Paths</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Learning Paths let you define a high-level goal (e.g., &quot;become a full-stack
                web developer&quot;) and have the AI generate an ordered sequence of topics that
                build on each other. Each path includes recommended prerequisite relationships
                and estimated time commitments. Create paths via
                <Code> POST /api/learning-paths</Code> and browse them at <Code>/learning-paths</Code>.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Study Plans</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Study Plans take your active topics and available study time per week, then
                generate a day-by-day schedule. The AI balances new material with review sessions
                and distributes study across topics based on urgency and difficulty. Plans are
                generated via <Code>POST /api/study-plan</Code> and displayed at <Code>/study-plan</Code>.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Knowledge Graphs</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                For each topic, the AI can extract key concepts and their relationships, producing
                an interactive knowledge graph at <Code>/knowledge-graph</Code>. The graph is
                rendered as an SVG with draggable nodes and relationship edges, giving you a visual
                map of how ideas connect. Generated via <Code>GET /api/knowledge-graph/[topicId]</Code>.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Note-Aware Adaptation</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                User notes are not just personal scratchpads — they feed directly into the next
                course generation cycle. If you write &quot;I&apos;m confused about closures&quot; in
                a JavaScript lesson note, the next course version will devote more attention to
                closures with additional examples and analogies.
              </p>
            </section>

            {/* ── Gamification ── */}
            <section id="gamification" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Gamification</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                LearnAnything keeps learners motivated through a comprehensive gamification
                system that rewards consistent effort and milestone achievements. The system
                is managed via <Code>/api/gamification</Code> and displayed across the application.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">XP System</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Experience points (XP) are earned for meaningful learning activities: creating
                a topic, completing a diagnostic, finishing an exam, taking notes on a lesson,
                reviewing flashcards, and more. XP values are calibrated so that deeper engagement
                earns more — for example, completing an exam with a high mastery score awards
                bonus XP.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Level Progression</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Accumulated XP translates into levels. The XP threshold increases with each level,
                creating a natural difficulty curve. Your current level and progress toward the
                next level are displayed in the <Code>XPBar</Code> component in the navbar,
                providing constant visibility of your growth.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Achievements</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The platform features 15+ achievements with specific unlock conditions. Examples
                include &quot;First Steps&quot; (create your first topic), &quot;Quiz Whiz&quot;
                (score 90+ on a diagnostic), &quot;Night Owl&quot; (study after midnight), and
                &quot;Streak Master&quot; (maintain a 7-day streak). Achievements are displayed
                on the <Code>/achievements</Code> page with locked/unlocked states and earned dates.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Streaks &amp; Celebrations</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Daily activity streaks track consecutive days of learning. The system records your
                current streak and longest streak ever. Level-ups and achievement unlocks trigger
                celebration animations powered by <Code>canvas-confetti</Code>, adding a satisfying
                moment of reward to your learning journey.
              </p>
            </section>

            {/* ── Collaboration ── */}
            <section id="collaboration" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Collaboration</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                Learning doesn&apos;t have to be a solo activity. LearnAnything includes study
                group functionality that lets learners collaborate, discuss, and motivate
                each other.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Study Groups</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Create a study group via <Code>POST /api/groups</Code> by providing a name,
                topic focus, and description. Each group receives a unique invite code that
                can be shared with others. Members join via <Code>POST /api/groups/[groupId]/join</Code> using
                the invite code.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Discussion Threads</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Groups have a discussion board where members can post questions, share insights,
                and help each other. Posts support full markdown rendering and can receive nested
                replies. All posts are created via <Code>POST /api/groups/[groupId]/posts</Code> and
                retrieved with <Code>GET /api/groups/[groupId]/posts</Code>.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Member Profiles</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Each group member&apos;s profile displays their level and XP, creating friendly
                competition and visibility into each other&apos;s progress. The group page at
                <Code> /groups</Code> lists all groups you&apos;ve created or joined with member
                counts and recent activity.
              </p>
            </section>

            {/* ── Export & Certificates ── */}
            <section id="export" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Export &amp; Certificates</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                Take your learning materials with you. LearnAnything provides multiple export
                options and generates completion certificates for finished courses.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">PDF Export</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Export any course as a formatted PDF document via <Code>GET /api/export/course-pdf</Code>.
                The PDF includes all section titles, lesson content, examples, and key takeaways —
                formatted for clean printing and offline reading. Generated using the <Code>jspdf</Code> library
                with custom formatting for headings, code blocks, and lists.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Anki Export</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Flashcards can be exported as tab-separated text files compatible with Anki&apos;s
                import format via <Code>GET /api/export/flashcards-anki</Code>. Each line contains
                the front (question) and back (answer) separated by a tab, ready for direct import.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Completion Certificates</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                After finishing a course and completing the final exam, you can generate a completion
                certificate via <Code>GET /api/export/certificate</Code>. Certificates are rendered
                as SVG graphics featuring your name, the topic, your mastery score, and the completion
                date. They can be downloaded as PNG images for sharing on social media or including
                in portfolios.
              </p>
            </section>

            {/* ── Authentication ── */}
            <section id="auth" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Authentication</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                LearnAnything uses NextAuth.js v5 with the Prisma adapter for a secure, flexible
                authentication system. All user data, progress, and generated content is tied to
                authenticated accounts.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Credentials Provider</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The primary authentication method is email and password. Passwords are hashed using
                <Code> bcryptjs</Code> before storage — plain-text passwords are never persisted.
                Registration and login are handled at <Code>/auth/signin</Code> and <Code>/auth/signup</Code>.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">OAuth Providers</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                GitHub and Google OAuth providers are available as optional sign-in methods.
                Configure them by setting <Code>GITHUB_CLIENT_ID</Code>, <Code>GITHUB_CLIENT_SECRET</Code>,
                <Code> GOOGLE_CLIENT_ID</Code>, and <Code>GOOGLE_CLIENT_SECRET</Code> in your
                environment variables.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Session &amp; Authorization</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Sessions use JWT-based tokens for stateless authentication. Protected API routes call
                <Code> getCurrentUserId()</Code> from <Code>@/lib/auth-utils</Code> to extract and
                verify the user identity from the request. Unauthenticated requests to protected
                endpoints receive a 401 response.
              </p>
            </section>

            {/* ── Search & Navigation ── */}
            <section id="search" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Search &amp; Navigation</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                Quick access to anything in the platform is powered by a global command palette
                and structured navigation.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Command Palette</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Press <Code>⌘K</Code> (or <Code>Ctrl+K</Code>) anywhere in the app to open the
                command palette, built with the <Code>cmdk</Code> library. The palette searches
                across your topics, lessons, notes, and practice problems in real-time via
                <Code> GET /api/search</Code>. Results are grouped by type and include keyboard
                navigation for instant access.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Dashboard</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The <Code>/dashboard</Code> page serves as the authenticated home screen. It
                displays your active topics with progress indicators, quick-action links to
                continue learning or review flashcards, recent activity, and your XP/level
                summary. Dashboard data is loaded via <Code>GET /api/dashboard</Code>.
              </p>
            </section>

            {/* ── Admin Dashboard ── */}
            <section id="admin" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Admin Dashboard</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                The admin dashboard at <Code>/admin</Code> provides platform operators with
                system health monitoring and usage analytics.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">System Health</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                The health panel displays real-time metrics including database latency (measured
                via a lightweight query), server uptime, and API response times. The
                <Code> GET /api/health</Code> endpoint returns a structured health check response
                that the admin UI polls at regular intervals.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Platform Statistics</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                Aggregate statistics are fetched via <Code>GET /api/admin/stats</Code> and include
                total user count, total topics created, courses generated, flashcards created,
                and other platform-wide metrics. These numbers are displayed in a card grid with
                trends over time.
              </p>
              <h3 className="text-lg font-semibold text-slate-800 mt-6">Recent Users</h3>
              <p className="text-slate-600 leading-relaxed mt-3">
                A table of recently registered users shows email addresses, sign-up dates, topic
                counts, and activity status. This helps administrators monitor growth and identify
                active versus inactive accounts.
              </p>
            </section>

            {/* ── API Reference ── */}
            <section id="api" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">API Reference</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                All API routes are located under <Code>/api</Code> and require authentication
                unless noted otherwise. AI-powered endpoints are rate-limited to 5–20 requests
                per minute depending on the endpoint.
              </p>

              {/* Topics */}
              <div className="glass-light-card rounded-xl p-6 mt-8">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Topics
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/topics</Code> <span className="text-slate-500 text-sm ml-2">List all topics for the current user</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/topics</Code> <span className="text-slate-500 text-sm ml-2">Create a new topic from the onboarding flow</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/topics/[topicId]</Code> <span className="text-slate-500 text-sm ml-2">Get topic details including courses and progress</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/topics/[topicId]/diagnostic</Code> <span className="text-slate-500 text-sm ml-2">Get or generate diagnostic questions for a topic</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/topics/[topicId]/next-course</Code> <span className="text-slate-500 text-sm ml-2">Generate the next course iteration based on exam feedback</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/topics/[topicId]/analytics</Code> <span className="text-slate-500 text-sm ml-2">Get mastery analytics and progress data for a topic</span></div>
                  </div>
                </div>
              </div>

              {/* Courses */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Courses
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/courses/[courseId]</Code> <span className="text-slate-500 text-sm ml-2">Get full course with sections, lessons, and problems</span></div>
                  </div>
                </div>
              </div>

              {/* Lessons */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Lessons
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/lessons/[lessonId]/chat</Code> <span className="text-slate-500 text-sm ml-2">Send a message to the lesson-specific AI chat</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/lessons/[lessonId]/explain</Code> <span className="text-slate-500 text-sm ml-2">Get an alternative AI explanation of the lesson</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/lessons/[lessonId]/teach-back</Code> <span className="text-slate-500 text-sm ml-2">Submit a teach-back explanation for AI scoring</span></div>
                  </div>
                </div>
              </div>

              {/* Diagnostics & Exams */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Diagnostics &amp; Exams
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/diagnostics/[diagnosticId]/responses</Code> <span className="text-slate-500 text-sm ml-2">Submit diagnostic answers for AI scoring</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/final-exams/[finalExamId]/responses</Code> <span className="text-slate-500 text-sm ml-2">Submit final exam answers for AI scoring</span></div>
                  </div>
                </div>
              </div>

              {/* Flashcards */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Flashcards
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/lessons/[lessonId]/flashcards</Code> <span className="text-slate-500 text-sm ml-2">Get flashcards for a specific lesson</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/lessons/[lessonId]/flashcards</Code> <span className="text-slate-500 text-sm ml-2">Generate AI flashcards from lesson content</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/flashcards/review</Code> <span className="text-slate-500 text-sm ml-2">Get all cards due for review today</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/flashcards/review</Code> <span className="text-slate-500 text-sm ml-2">Submit a review rating and update the SM-2 schedule</span></div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Notes
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/notes</Code> <span className="text-slate-500 text-sm ml-2">Get notes for a lesson (pass lessonId as query param)</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/notes</Code> <span className="text-slate-500 text-sm ml-2">Create or update a note for a lesson</span></div>
                  </div>
                </div>
              </div>

              {/* Gamification */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Gamification
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/gamification</Code> <span className="text-slate-500 text-sm ml-2">Get user XP, level, achievements, and streak data</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/gamification/xp</Code> <span className="text-slate-500 text-sm ml-2">Award XP for a completed action</span></div>
                  </div>
                </div>
              </div>

              {/* Groups */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Groups
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/groups</Code> <span className="text-slate-500 text-sm ml-2">List groups the user belongs to</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/groups</Code> <span className="text-slate-500 text-sm ml-2">Create a new study group</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/groups/[groupId]</Code> <span className="text-slate-500 text-sm ml-2">Get group details and member list</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/groups/[groupId]/join</Code> <span className="text-slate-500 text-sm ml-2">Join a group using an invite code</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/groups/[groupId]/posts</Code> <span className="text-slate-500 text-sm ml-2">Get discussion posts for a group</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/groups/[groupId]/posts</Code> <span className="text-slate-500 text-sm ml-2">Create a new discussion post or reply</span></div>
                  </div>
                </div>
              </div>

              {/* AI Features */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  AI Features
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/study-buddy</Code> <span className="text-slate-500 text-sm ml-2">Get conversation history for the AI study buddy</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/study-buddy</Code> <span className="text-slate-500 text-sm ml-2">Send a message to the AI study buddy</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/learning-paths</Code> <span className="text-slate-500 text-sm ml-2">Get saved learning paths</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/learning-paths</Code> <span className="text-slate-500 text-sm ml-2">Generate a new AI learning path from a goal</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/study-plan</Code> <span className="text-slate-500 text-sm ml-2">Get the current study plan</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/study-plan</Code> <span className="text-slate-500 text-sm ml-2">Generate an AI study plan based on topics and availability</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/knowledge-graph/[topicId]</Code> <span className="text-slate-500 text-sm ml-2">Generate a concept knowledge graph for a topic</span></div>
                  </div>
                </div>
              </div>

              {/* Export */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Export
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/export/course-pdf</Code> <span className="text-slate-500 text-sm ml-2">Download a course as a formatted PDF</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/export/flashcards-anki</Code> <span className="text-slate-500 text-sm ml-2">Export flashcards in Anki-compatible format</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/export/certificate</Code> <span className="text-slate-500 text-sm ml-2">Generate a completion certificate as SVG/PNG</span></div>
                  </div>
                </div>
              </div>

              {/* Auth & User */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Auth &amp; User
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/auth/[...nextauth]</Code> <span className="text-slate-500 text-sm ml-2">NextAuth.js handler (sign in, sign out, session)</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/auth/[...nextauth]</Code> <span className="text-slate-500 text-sm ml-2">NextAuth.js handler (credentials, OAuth callbacks)</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="POST" />
                    <div><Code>/api/user/profile</Code> <span className="text-slate-500 text-sm ml-2">Update user profile (display name, avatar)</span></div>
                  </div>
                </div>
              </div>

              {/* Admin */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Admin
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/admin/stats</Code> <span className="text-slate-500 text-sm ml-2">Get platform-wide statistics (admin only)</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/health</Code> <span className="text-slate-500 text-sm ml-2">System health check (DB latency, uptime)</span></div>
                  </div>
                </div>
              </div>

              {/* Search & Dashboard */}
              <div className="glass-light-card rounded-xl p-6 mt-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  Search &amp; Dashboard
                </h3>
                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/search</Code> <span className="text-slate-500 text-sm ml-2">Search across topics, lessons, notes, and problems</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MethodBadge method="GET" />
                    <div><Code>/api/dashboard</Code> <span className="text-slate-500 text-sm ml-2">Get dashboard data (topics, progress, activity)</span></div>
                  </div>
                </div>
              </div>

              <p className="text-slate-500 text-sm mt-6">
                All AI-powered endpoints (<Code>/api/study-buddy</Code>, <Code>/api/lessons/*/chat</Code>,
                <Code> /api/lessons/*/explain</Code>, <Code>/api/lessons/*/teach-back</Code>,
                <Code> /api/topics/*/next-course</Code>, <Code>/api/learning-paths</Code>,
                <Code> /api/study-plan</Code>, <Code>/api/knowledge-graph/*</Code>) are rate-limited
                to between 5 and 20 requests per minute to manage OpenAI API costs.
              </p>
            </section>

            {/* ── Tech Stack ── */}
            <section id="tech-stack" className="scroll-mt-28 border-t border-black/5 pt-12 mt-12">
              <h2 className="text-2xl font-bold text-slate-900">Tech Stack</h2>
              <p className="text-slate-600 leading-relaxed mt-3">
                LearnAnything is built with a modern, type-safe stack optimized for rapid
                AI-powered development and excellent developer experience.
              </p>
              <div className="grid sm:grid-cols-2 gap-4 mt-6">
                <div className="glass-light-card rounded-xl p-5">
                  <h3 className="text-lg font-semibold text-slate-800">Framework</h3>
                  <ul className="list-disc list-inside text-slate-600 space-y-2 mt-3">
                    <li><strong>Next.js 15</strong> — App Router with server components and API routes</li>
                    <li><strong>React 19</strong> — latest concurrent features and hooks</li>
                    <li><strong>TypeScript</strong> — end-to-end type safety</li>
                  </ul>
                </div>
                <div className="glass-light-card rounded-xl p-5">
                  <h3 className="text-lg font-semibold text-slate-800">Styling</h3>
                  <ul className="list-disc list-inside text-slate-600 space-y-2 mt-3">
                    <li><strong>Tailwind CSS 4</strong> — utility-first styling with custom glass utilities</li>
                    <li><strong>shadcn/ui</strong> — accessible, composable component primitives</li>
                    <li><strong>Lucide React</strong> — consistent icon system</li>
                  </ul>
                </div>
                <div className="glass-light-card rounded-xl p-5">
                  <h3 className="text-lg font-semibold text-slate-800">Data &amp; AI</h3>
                  <ul className="list-disc list-inside text-slate-600 space-y-2 mt-3">
                    <li><strong>Prisma 7</strong> — ORM with LibSQL/SQLite driver adapter</li>
                    <li><strong>OpenAI GPT-4o</strong> — powers all AI generation and evaluation</li>
                    <li><strong>Zod</strong> — runtime schema validation for AI outputs</li>
                  </ul>
                </div>
                <div className="glass-light-card rounded-xl p-5">
                  <h3 className="text-lg font-semibold text-slate-800">Auth &amp; Security</h3>
                  <ul className="list-disc list-inside text-slate-600 space-y-2 mt-3">
                    <li><strong>NextAuth.js v5</strong> — JWT sessions with Prisma adapter</li>
                    <li><strong>bcryptjs</strong> — password hashing</li>
                    <li><strong>Rate limiting</strong> — custom middleware for API protection</li>
                  </ul>
                </div>
                <div className="glass-light-card rounded-xl p-5">
                  <h3 className="text-lg font-semibold text-slate-800">Content &amp; Rendering</h3>
                  <ul className="list-disc list-inside text-slate-600 space-y-2 mt-3">
                    <li><strong>react-markdown</strong> — markdown rendering with custom components</li>
                    <li><strong>Mermaid</strong> — diagram rendering from code blocks</li>
                    <li><strong>jspdf</strong> — client-side PDF generation</li>
                  </ul>
                </div>
                <div className="glass-light-card rounded-xl p-5">
                  <h3 className="text-lg font-semibold text-slate-800">Libraries</h3>
                  <ul className="list-disc list-inside text-slate-600 space-y-2 mt-3">
                    <li><strong>cmdk</strong> — command palette (⌘K search)</li>
                    <li><strong>recharts</strong> — analytics and progress charts</li>
                    <li><strong>canvas-confetti</strong> — celebration animations</li>
                  </ul>
                </div>
              </div>
            </section>
          </main>
        </div>

        {/* Footer */}
        <footer className="border-t border-black/5 px-6 py-8 text-center">
          <p className="text-sm text-slate-400">
            Built with Next.js, OpenAI, and Prisma
          </p>
        </footer>
      </div>
    </div>
  );
}
