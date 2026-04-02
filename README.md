# LearnAnything

AI-powered adaptive learning platform that acts as a personalized tutor and curriculum engine. Tell it what you want to learn, take a diagnostic, and get a custom course built around your gaps.

## Quick Start

```bash
# Install dependencies
npm install

# Set up your environment
cp .env .env.local
# Edit .env.local and add your OpenAI API key

# Run database migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start learning.

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite database path (default: `file:./prisma/dev.db`) |
| `OPENAI_API_KEY` | Your OpenAI API key (required for AI features) |

## How It Works

1. **Tell us what you want to learn** — enter any topic
2. **Share what you know** — describe your existing knowledge
3. **Take a diagnostic** — answer open-ended questions to assess your level
4. **Get a personalized course** — AI generates sections, lessons, practice problems, and a final exam tailored to your gaps
5. **Study and practice** — work through lessons, take notes, solve practice problems
6. **Take the final exam** — demonstrate your learning
7. **Get your next course** — the system evaluates your progress and generates the next iteration

This loop continues indefinitely, with each course targeting your remaining gaps.

## Tech Stack

- **Frontend**: Next.js 16, React, TypeScript, Tailwind CSS, shadcn/ui
- **Database**: SQLite via Prisma ORM (easily swappable to PostgreSQL)
- **AI**: OpenAI GPT-4o with structured JSON outputs validated by Zod

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing / onboarding chat
│   ├── diagnostic/[topicId]/       # Diagnostic test
│   ├── learn/[topicId]/            # Learning workspace
│   ├── topics/                     # Topic library
│   └── api/                        # API routes
│       ├── topics/                 # Topic CRUD + diagnostic
│       ├── diagnostics/            # Diagnostic responses
│       ├── courses/                # Course data
│       ├── final-exams/            # Final exam responses
│       └── notes/                  # Lesson notes
├── components/
│   ├── ui/                         # shadcn/ui components
│   ├── mastery-badge.tsx           # Mastery score display
│   └── loading-steps.tsx           # Animated loading states
├── lib/
│   ├── db.ts                       # Prisma client
│   ├── ai.ts                       # OpenAI client
│   ├── ai-service.ts               # AI service functions
│   ├── prompts.ts                  # LLM prompt templates
│   └── schemas.ts                  # Zod validation schemas
└── generated/prisma/               # Generated Prisma client
```
