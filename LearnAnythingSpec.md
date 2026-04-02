Here’s a concrete MVP design for the product you described.

## Product concept

A course website that behaves like a personalized AI tutor and curriculum engine. The user starts with a simple chat-like onboarding flow:

1. “What do you want to learn?”
2. “What do you already know about this?”

From that, the system generates a diagnostic test, evaluates the answers, builds a custom course, gives the user lessons and practice, then ends with a final exam. After the exam, the system evaluates progress, updates the user’s mastery score, and generates the next course iteration to close remaining gaps or expand into adjacent topics. This loop continues indefinitely.

The site also stores all prior courses and supports multiple topics, so a user can study “JavaScript closures,” then later jump back into “probability,” then resume where they left off.

---

# 1. MVP goal

The MVP is not “build the perfect AI school.”

The MVP is:

* good enough to feel magical on first use
* structured enough that the learning path feels intentional
* simple enough to ship quickly
* measurable enough that mastery can improve over time
* persistent enough that users can return to old topics and prior course versions

The real value is not just “AI writes lessons.”
The real value is:

* diagnosing what the student knows
* adapting the next curriculum to the student’s actual gaps
* making progress visible
* creating a durable learning record per topic

---

# 2. Core user flow

## Entry flow

The homepage is intentionally simple and minimal.

Center of the page:

* a chat-like question:
  **What do you want to learn?**
* large textarea/input
* submit button

After submission, the next assistant-style step appears:

* **What do you already know about this already?**
* another textarea/input
* submit button

This keeps the experience lightweight and conversational instead of feeling like a form-heavy LMS.

---

## Diagnostic generation flow

Once both answers are submitted:

1. frontend creates a new `TopicEnrollment`
2. backend calls LLM to:

   * classify topic scope
   * normalize the topic
   * generate a diagnostic test
3. UI transitions to a diagnostic test screen

The diagnostic should be open-ended, not multiple choice.
The goal is to let the model inspect the student’s reasoning depth, vocabulary, misconceptions, and fluency.

The test may include:

* explanation questions
* comparison questions
* “teach this concept back to me”
* scenario/application questions
* problem-solving questions

The user answers each in textareas.

Then clicks:
**Submit Diagnostic**

---

## Course generation flow

After diagnostic submission:

1. backend evaluates the answers with the topic and prior knowledge context
2. backend generates:

   * current estimated mastery
   * identified strengths
   * identified gaps
   * a curriculum
   * sections
   * lessons per section
   * practice problems per section
   * hidden answers/explanations
   * a final exam

Then the app opens the learning workspace.

---

## Learning workspace

### Layout

Three-column feeling, but lightweight:

**Left sidebar**

* topic selector / topic list
* current topic course versions
* section navigation
* final exam entry
* past courses toggle

**Main content**

* selected section content
* all lessons stacked and scrollable
* note/question textarea under each lesson
* practice problems at bottom
* reveal answer buttons

**Top right**

* mastery badge / score meter
* color gradient red → yellow → green

---

## Section experience

Each section should feel like a mini learning module.

For each section:

* section title
* section goal
* 2–5 lessons
* each lesson:

  * lesson title
  * teaching content
  * examples
  * mini takeaways
  * textarea for student notes/questions
* practice block at bottom:

  * 3–6 problems
  * hidden answer / reveal explanation toggle

The section page should be scrollable and self-contained so the user does not need to click lesson by lesson unless you later want that behavior.

This is the right MVP tradeoff:
less navigation friction, faster content consumption.

---

## Final exam flow

The last sidebar item is **Final Exam**.

It contains:

* open-ended questions
* application questions
* synthesis questions
* maybe a short project-style prompt for certain topics

After submission:

1. backend evaluates performance
2. updates mastery score
3. generates:

   * feedback summary
   * remaining weaknesses
   * recommended next course
   * optional new related topics

Then the UI shows:
**Your next course is ready**
with the previous course archived and accessible.

This becomes the core loop.

---

# 3. Product principles

## A. Diagnosis first, content second

Most course products fail because they dump generic lessons immediately.
This one begins with discovery and adapts from there.

## B. Open-ended answers over quiz gimmicks

Text answers create much better signals for reasoning, confidence, and misconception detection.

## C. Progress must feel durable

Prior courses, prior exams, notes, and mastery history must persist.

## D. Broad topics should never “finish” too quickly

The system needs a scope-aware mastery model.

## E. Course generation is iterative, not one-and-done

The product should always be able to say:
“You improved, but here’s what’s next.”

---

# 4. MVP scope

## In scope

* topic creation
* knowledge intake
* diagnostic test generation
* diagnostic answer collection
* curriculum generation
* section/lesson rendering
* per-lesson notes/questions
* practice problems with reveal answers
* final exam generation
* exam evaluation
* new course iteration generation
* mastery score display
* multiple topics
* previous course history

## Out of scope for MVP

* video lessons
* peer discussion
* flashcards
* spaced repetition engine
* voice tutoring
* collaborative classrooms
* certification
* live tutoring
* polished rich text editor
* advanced analytics dashboards
* perfect grading reliability

Those can come later.

---

# 5. Recommended stack

## Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* shadcn/ui or similar component kit

## Backend

* Next.js API routes or a separate Node/Fastify service
* PostgreSQL
* Prisma or Drizzle ORM
* job queue for async LLM tasks:

  * Inngest, BullMQ, or a managed queue

## AI layer

* one strong general LLM for generation + evaluation
* structured JSON output required from every AI step
* strict schema validation with Zod

## Why this stack

This product is mostly:

* workflow orchestration
* persistence
* structured AI outputs
* a polished but conventional dashboard UI

So a modern React app with a relational DB is enough.

---

# 6. Information architecture

There are two main axes:

## A. Topics

Examples:

* JavaScript closures
* organic chemistry
* statistics
* React hooks

A user may have many active topics.

## B. Course versions within a topic

Each time the user finishes a cycle, a new course version is generated.

So for one topic:

* Topic: JavaScript closures

  * Course v1
  * Course v2
  * Course v3

This lets the user see progress across iterations without losing history.

---

# 7. Core data model

## Users

* id
* name
* email
* created_at

## Topics

* id
* user_id
* raw_prompt
* normalized_title
* normalized_description
* subject_domain
* scope_score
* difficulty_estimate
* created_at
* archived_at

`scope_score` is important for mastery.

---

## TopicProfiles

Represents the user’s evolving state within a topic.

* id
* topic_id
* latest_mastery_score
* confidence_score
* breadth_score
* depth_score
* last_evaluated_at
* active_course_id

---

## PriorKnowledgeInputs

* id
* topic_id
* raw_text
* created_at

---

## Diagnostics

* id
* topic_id
* version_number
* generated_by_model
* questions_json
* status
* created_at

---

## DiagnosticResponses

* id
* diagnostic_id
* question_id
* answer_text
* created_at

---

## DiagnosticEvaluations

* id
* diagnostic_id
* evaluated_by_model
* strengths_json
* weaknesses_json
* misconception_flags_json
* reasoning_quality_score
* estimated_mastery_score
* summary_text
* created_at

---

## Courses

* id
* topic_id
* version_number
* source_evaluation_type  // diagnostic or final_exam
* source_evaluation_id
* title
* summary
* goals_json
* mastery_target_min
* mastery_target_max
* status
* created_at

---

## Sections

* id
* course_id
* order_index
* title
* description
* learning_objectives_json

---

## Lessons

* id
* section_id
* order_index
* title
* content_markdown
* examples_json
* key_takeaways_json

---

## LessonNotes

* id
* lesson_id
* user_id
* content
* created_at
* updated_at

---

## SectionProblems

* id
* section_id
* order_index
* prompt
* hidden_answer
* explanation

---

## FinalExams

* id
* course_id
* questions_json
* created_at

---

## FinalExamResponses

* id
* final_exam_id
* question_id
* answer_text
* created_at

---

## FinalExamEvaluations

* id
* final_exam_id
* evaluated_by_model
* score
* mastery_delta
* strengths_json
* remaining_gaps_json
* recommended_next_topics_json
* next_course_summary
* created_at

---

## MasteryHistory

* id
* topic_id
* source_type
* source_id
* score
* breadth_score
* depth_score
* confidence_score
* created_at

This table powers the mastery graph later.

---

# 8. UX breakdown

## Screen 1: Landing / onboarding

Minimal interface. Almost like ChatGPT, but productized.

Sequence:

* assistant bubble: “What do you want to learn?”
* textarea
* submit
* assistant bubble: “What do you already know about this already?”
* textarea
* submit

This keeps the first-run experience emotionally easy.

---

## Screen 2: Diagnostic test

Header:

* topic title
* “Placement Test”
* estimated time

Body:

* open-ended questions
* textarea under each question
* save draft
* submit diagnostic

This page should feel like a serious evaluation, not a gamified quiz.

---

## Screen 3: Learning workspace

### Top bar

* topic name
* course version
* mastery indicator
* switch topic dropdown
* “Generate Next Course” button only after exams, not initially

### Left sidebar

* active topic
* course versions
* sections
* final exam
* archived courses toggle

### Main body

* section title
* short intro
* lessons stacked vertically
* lesson notes area
* section problems with reveal buttons

### Right rail optional for later

Not needed in MVP.

---

## Screen 4: Final exam

Looks similar to diagnostic, but framed as:

* synthesis
* application
* explanation
* problem solving

Submit → loading state → results summary → next course generated.

---

## Screen 5: Topic library

User can see all topics they are learning:

* title
* current mastery
* last studied
* active version
* resume button

This is essential because the product supports multiple active learning tracks.

---

# 9. Mastery score design

This is one of the most important product mechanics.

A mastery score cannot just be:
“LLM says 82.”

It needs to account for topic breadth.

## Proposed score model

The displayed mastery is a weighted combination of:

* diagnostic/exam performance
* reasoning quality
* conceptual accuracy
* application skill
* retention across versions
* topic scope normalization

### Core idea

A narrow topic can hit mastery quickly.
A huge topic should grow slowly and asymptotically.

### Example

* “JavaScript closures” may reasonably reach 90+
* “programming” should move slowly, because it is too broad
* “science” should barely move from one course iteration

---

## Formula concept

Displayed Mastery Score:

`mastery = raw_competency * scope_adjustment * consistency_adjustment`

Where:

### raw_competency

Based on answer quality and lesson/exam performance.

### scope_adjustment

A penalty based on breadth.

Example:

* very narrow topic: 1.0
* medium topic: 0.75
* broad topic: 0.45
* extremely broad topic: 0.25

### consistency_adjustment

Prevents giant jumps from one good submission.
Improves as the user repeatedly performs well.

---

## Additional score dimensions

Store these separately:

* **Breadth**: how much of the topic space the user has covered
* **Depth**: how well they can explain and apply concepts
* **Confidence**: how stable and repeatable their performance is

Then show one main percentage in the UI, but retain these for future sophistication.

---

## Color behavior

Top-right badge should animate along a gradient:

* 0–30 red
* 31–55 orange
* 56–75 yellow
* 76–89 lime
* 90–100 green

This makes progress emotionally visible.

---

# 10. AI workflow orchestration

There are four major AI jobs.

## Job 1: Topic understanding + diagnostic generation

Input:

* topic prompt
* prior knowledge statement

Output:

* normalized topic
* scope estimate
* diagnostic questions
* rubric intent

---

## Job 2: Diagnostic evaluation + course generation

Input:

* topic
* prior knowledge
* diagnostic questions
* student answers

Output:

* strengths
* weaknesses
* estimated mastery
* sectioned curriculum
* lessons
* practice problems
* hidden answers
* final exam

---

## Job 3: Final exam evaluation

Input:

* course content
* topic
* prior evaluations
* exam answers

Output:

* performance summary
* mastery update
* remaining gaps
* adjacent next concepts
* whether to deepen or broaden

---

## Job 4: Next course generation

Input:

* prior course
* evaluation
* mastery history

Output:

* next custom curriculum version

---

# 11. LLM output schemas

Every AI call should return strict JSON, never free-form text blobs.

## A. Diagnostic generation schema

```json
{
  "normalizedTopicTitle": "JavaScript Closures",
  "normalizedTopicDescription": "Understanding lexical scope, function capture, and practical closure use cases in JavaScript.",
  "subjectDomain": "programming",
  "scopeScore": 0.28,
  "difficultyEstimate": 0.44,
  "diagnosticQuestions": [
    {
      "id": "q1",
      "type": "concept_explanation",
      "prompt": "Explain what a closure is in JavaScript in your own words."
    },
    {
      "id": "q2",
      "type": "code_reasoning",
      "prompt": "Describe what will happen when this function returns another function that references a local variable."
    }
  ]
}
```

---

## B. Diagnostic evaluation + curriculum schema

```json
{
  "estimatedMasteryScore": 34,
  "breadthScore": 20,
  "depthScore": 36,
  "confidenceScore": 25,
  "strengths": [
    "Understands basic lexical scope",
    "Can identify a function returned from another function"
  ],
  "weaknesses": [
    "Confuses closures with hoisting",
    "Cannot clearly explain variable capture over time"
  ],
  "misconceptions": [
    "Believes closures only exist after asynchronous code"
  ],
  "course": {
    "title": "Foundations of JavaScript Closures",
    "summary": "This course builds a practical understanding of closures from lexical scope to real-world usage.",
    "goals": [
      "Explain closures precisely",
      "Predict closure behavior in code",
      "Use closures in practical patterns"
    ],
    "sections": [
      {
        "title": "Lexical Scope Basics",
        "description": "Learn how JavaScript determines variable visibility.",
        "learningObjectives": [
          "Define lexical scope",
          "Trace scope chains"
        ],
        "lessons": [
          {
            "title": "What Lexical Scope Means",
            "contentMarkdown": "..."
          }
        ],
        "problems": [
          {
            "prompt": "Given this code, which variable values are accessible?",
            "hiddenAnswer": "...",
            "explanation": "..."
          }
        ]
      }
    ]
  },
  "finalExam": {
    "questions": [
      {
        "id": "fe1",
        "prompt": "Explain closures to a beginner and include one real-world example."
      }
    ]
  }
}
```

---

## C. Final evaluation schema

```json
{
  "updatedMasteryScore": 58,
  "masteryDelta": 24,
  "breadthScore": 42,
  "depthScore": 60,
  "confidenceScore": 49,
  "strengths": [
    "Can correctly explain variable capture",
    "Can identify practical use cases"
  ],
  "remainingGaps": [
    "Needs stronger debugging intuition for loop capture edge cases"
  ],
  "nextCourseDirection": "deepen",
  "adjacentTopics": [
    "closures in event handlers",
    "factory functions",
    "module patterns"
  ],
  "nextCourseSummary": "A follow-up course that deepens debugging and advanced closure usage."
}
```

---

# 12. API design

## POST `/api/topics`

Creates a new topic.

Request:

```json
{
  "topicPrompt": "I want to learn JavaScript closures",
  "priorKnowledge": "I know functions and variables but not much else."
}
```

Response:

```json
{
  "topicId": "topic_123",
  "status": "diagnostic_generating"
}
```

---

## GET `/api/topics/:topicId`

Returns topic overview.

Response:

```json
{
  "id": "topic_123",
  "title": "JavaScript Closures",
  "masteryScore": 34,
  "activeCourseId": "course_456",
  "scopeScore": 0.28
}
```

---

## GET `/api/topics/:topicId/diagnostic`

Returns generated diagnostic.

---

## POST `/api/diagnostics/:diagnosticId/responses`

Request:

```json
{
  "answers": [
    {
      "questionId": "q1",
      "answer": "A closure is..."
    }
  ]
}
```

Response:

```json
{
  "status": "evaluation_in_progress"
}
```

---

## GET `/api/topics/:topicId/active-course`

Returns the active course structure.

---

## POST `/api/final-exams/:finalExamId/responses`

Request:

```json
{
  "answers": [
    {
      "questionId": "fe1",
      "answer": "A closure lets..."
    }
  ]
}
```

Response:

```json
{
  "status": "final_evaluation_in_progress"
}
```

---

## GET `/api/topics/:topicId/history`

Returns prior courses and mastery history.

---

## GET `/api/topics`

Returns all user topics with latest state.

---

# 13. Prompting strategy

The prompts should force the model to behave like a curriculum designer and evaluator, not just a content writer.

## Diagnostic generation prompt responsibilities

The model should:

* normalize the topic
* estimate scope breadth
* create open-ended questions
* target conceptual understanding, not trivia
* avoid overtesting beginner users
* keep question count proportional to topic complexity

## Diagnostic evaluation prompt responsibilities

The model should:

* infer strengths/weaknesses
* identify misconceptions
* score competency
* generate a curriculum with dependencies in the right order
* produce problems with hidden answers
* generate a final exam aligned to the actual curriculum

## Final evaluation prompt responsibilities

The model should:

* judge understanding against the course goals
* compare before/after capability
* identify what still blocks mastery
* decide whether the next course should deepen or broaden
* update mastery conservatively

---

# 14. Section generation rules

To keep content quality consistent, the generator should follow constraints.

Each section should contain:

* title
* description
* 2–5 lessons
* each lesson 400–900 words in MVP
* clear examples
* 3–6 practice problems
* answer + explanation

Do not generate:

* giant unstructured essays
* duplicate lessons
* fluffy motivational copy
* advanced jargon before fundamentals are covered

The course should feel sequenced, not randomly assembled.

---

# 15. Notes and student input

The notes area under each lesson is important.

Even if you do nothing smart with it initially, store it.

Later it becomes training signal for:

* areas of confusion
* follow-up question generation
* stronger next-course adaptation
* “explain this lesson differently” features

For MVP:

* simple textarea
* autosave
* stored per lesson

That is enough.

---

# 16. Previous courses and multiple topics

This is core, not optional.

A user should be able to:

* create a new topic
* return to an old topic
* see previous course versions
* see mastery over time
* continue from the most recent course

## Recommended sidebar structure

Top section:

* current topic dropdown

Middle:

* active course version
* sections
* final exam

Lower:

* previous course versions
* archived topics

This lets the product feel like a durable learning operating system, not a one-off generator.

---

# 17. State machine

## Topic lifecycle

* `created`
* `diagnostic_generating`
* `diagnostic_ready`
* `diagnostic_submitted`
* `course_generating`
* `course_ready`
* `studying`
* `final_exam_submitted`
* `final_evaluation_in_progress`
* `next_course_ready`

## Course lifecycle

* `draft`
* `ready`
* `active`
* `completed`
* `archived`

This helps keep the app deterministic.

---

# 18. Key implementation details

## Async generation

LLM calls for course generation may take several seconds.
Use background jobs and polling or server-sent events.

User flow:

* show “Generating your course...”
* show staged progress copy:

  * analyzing your knowledge
  * mapping your gaps
  * building your curriculum
  * writing your final exam

Even if simulated, this makes the system feel intentional.

---

## Structured validation

Every AI response must be validated against a schema.
If invalid:

* retry with repair prompt
* if still invalid, fall back to a simpler generation mode

Without this, the app will be brittle.

---

## Idempotency

Submitting diagnostic/final exam responses should be safe from duplicate submissions.

---

## Versioning

Never overwrite old course content.
Always create a new course version.

---

# 19. MVP risks and mitigations

## Risk 1: AI grading inconsistency

Mitigation:

* use scoring rubrics in prompts
* keep grading outputs structured
* apply conservative mastery changes
* store evaluation explanations

## Risk 2: Course quality feels generic

Mitigation:

* make the evaluator feed strengths/weaknesses directly into course generation
* require lessons to address named gaps

## Risk 3: Users enter absurdly broad topics

Mitigation:

* estimate scope score
* dampen mastery movement
* optionally suggest narrowing:
  “You chose a very broad subject. We’ll start with a focused sub-area.”

## Risk 4: Infinite loop feels repetitive

Mitigation:

* explicitly tag next-course direction:

  * deepen
  * broaden
  * remediate
  * advance

This gives the progression shape.

---

# 20. Best MVP v1 product decisions

If you want this to actually ship, these are the right v1 choices:

## Do

* use markdown-rendered lesson content
* use simple textareas for answers and notes
* use structured JSON from AI
* store all versions
* support multiple topics
* use a conservative mastery model
* keep lesson navigation simple

## Do not

* build a full document editor
* build rich collaborative features
* overcomplicate the score
* use too many separate AI agents
* try to make the system perfectly pedagogical before launch

---

# 21. Suggested first release plan

## Phase 1

* topic input
* prior knowledge input
* diagnostic generation
* diagnostic answering
* course generation
* section viewer
* notes
* final exam
* next course generation
* mastery badge
* topic history

## Phase 2

* charts for mastery history
* better note-aware adaptation
* topic narrowing suggestions
* “explain differently” button
* richer practice types

## Phase 3

* flashcards
* spaced repetition
* audio mode
* project-based assessments
* exports / certificates

---

# 22. What makes this product special

This becomes compelling when it stops feeling like “AI writes lessons” and starts feeling like:

* “this system actually understands where I am”
* “it knows what I’m weak at”
* “it keeps adapting my course”
* “my progress is visible and saved”
* “I can learn many topics over time without losing context”

That is the real wedge.

---

# 23. Recommended MVP summary

Build a course website with two phases:

## Phase A: conversational intake

* ask what they want to learn
* ask what they already know
* generate diagnostic

## Phase B: persistent adaptive learning workspace

* evaluate diagnostic
* generate curriculum
* show sections in left nav
* lessons stacked in main view
* notes under lessons
* problems with hidden answers
* final exam at end
* evaluate exam
* generate next course version
* update mastery
* store all previous courses and all topics

That is a strong MVP and already differentiated.

If you want, I can turn this next into a full technical spec with exact database schema, page wireframes, React component tree, and backend endpoint contracts.
