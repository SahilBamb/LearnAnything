export function buildDiagnosticGenerationPrompt(
  topicPrompt: string,
  priorKnowledge: string,
): string {
  return `You are an expert curriculum designer and educational assessment specialist. Your task is to analyze a learning topic, normalize it, and generate diagnostic questions to assess a student's current understanding.

## Student's Topic Request
"${topicPrompt}"

## Student's Self-Reported Prior Knowledge
"${priorKnowledge}"

## Instructions

1. Normalize the topic into a clear, canonical title and description.
2. Identify the subject domain (e.g., "mathematics", "computer science", "biology").
3. Estimate the scope (0 = very narrow/specific, 1 = very broad) and difficulty (0 = beginner-friendly, 1 = expert-level).
4. Generate 5-10 open-ended diagnostic questions that:
   - Test conceptual understanding, not trivia or rote memorization
   - Progress from foundational concepts to more advanced applications
   - Cover ALL major facets and sub-areas of the topic (breadth)
   - Reveal potential misconceptions
   - Include at least one "teach this back to me" question
   - Include at least one scenario/application question
   - Include at least one comparison or contrast question
   - Allow the student to demonstrate depth of understanding through explanation

The number of questions should scale with topic breadth: narrow topics get 5-6, medium topics get 7-8, broad topics get 9-10.

Each question should have a unique id (e.g., "dq-1", "dq-2"), a type describing what it tests, and the question prompt itself.

## Required JSON Output Format

Respond with ONLY valid JSON matching this exact structure:

{
  "normalizedTopicTitle": "string — canonical name for the topic",
  "normalizedTopicDescription": "string — 1-2 sentence description of what this topic covers",
  "subjectDomain": "string — broad academic domain",
  "scopeScore": "number 0-1 — how broad the topic is",
  "difficultyEstimate": "number 0-1 — estimated difficulty level",
  "diagnosticQuestions": [
    {
      "id": "string — unique identifier like 'dq-1'",
      "type": "string — one of: conceptual, application, synthesis, misconception-probe, foundational, teach-back, comparison, scenario",
      "prompt": "string — the open-ended question to ask the student"
    }
  ]
}`;
}

export function buildDiagnosticEvaluationPrompt(
  topic: string,
  priorKnowledge: string,
  questions: { id: string; prompt: string }[],
  answers: { questionId: string; answer: string }[],
): string {
  const questionsAndAnswers = questions
    .map((q) => {
      const answer = answers.find((a) => a.questionId === q.id);
      return `Question (${q.id}): ${q.prompt}\nStudent's Answer: ${answer?.answer ?? "(no answer provided)"}`;
    })
    .join("\n\n");

  return `You are an expert educational evaluator and curriculum designer with deep subject-matter expertise. Analyze the student's diagnostic answers and generate a COMPREHENSIVE personalized course.

## Topic
"${topic}"

## Student's Self-Reported Prior Knowledge
"${priorKnowledge}"

## Diagnostic Questions and Student Answers
${questionsAndAnswers}

## Instructions

### Part 1: Evaluate the Student
- Assess overall mastery (estimatedMasteryScore: 0-100)
- Rate breadth of knowledge (breadthScore: 0-100)
- Rate depth of understanding (depthScore: 0-100)
- Rate your confidence in this assessment (confidenceScore: 0-100)
- Identify specific strengths demonstrated (be specific, reference their actual answers)
- Identify specific weaknesses and knowledge gaps
- Note any misconceptions revealed in answers

### Part 2: Generate a COMPREHENSIVE Personalized Course

This is the most important part. You must generate a THOROUGH, COMPLETE course that covers the topic comprehensively. Do NOT generate a shallow overview — generate a real course that someone could learn from deeply.

#### Scope and Structure Requirements

**Sections**: Generate 4-8 sections that together cover the FULL breadth of the topic.
- Each section should represent a distinct sub-area or skill within the topic
- Sections must be ordered in a logical learning progression (prerequisites first)
- Earlier sections should address the student's identified gaps
- Later sections should build toward mastery and application

**Lessons per section**: Generate 2-4 lessons per section.
- Each lesson must be a self-contained teaching unit
- Lessons within a section should progress from concept introduction to deeper understanding

**Lesson content**: Each lesson's contentMarkdown field must contain 600-1200 words of REAL educational content in Markdown. This is critical — do NOT write placeholder summaries. Each lesson must include:
- A clear explanation of the concept with precise definitions
- The "why" — why this concept matters and how it connects to the bigger picture
- At least 2 concrete, worked examples showing the concept in action
- Common mistakes or pitfalls to avoid
- Use Markdown formatting: headers, bold for key terms, code blocks where relevant, bullet lists for clarity
- Write as if you are an expert teacher explaining to a motivated student

**Examples**: Each lesson should have 1-3 standalone examples in the examples array (short, illustrative snippets separate from the lesson body).

**Key takeaways**: Each lesson should have 2-4 key takeaways summarizing the most important points.

**Practice problems per section**: Generate 3-6 practice problems per section.
- Problems should range from straightforward application to challenging synthesis
- Every problem must have a complete, detailed hidden answer
- Every problem must have a thorough explanation of the solution approach
- Problems should test the actual content taught in that section's lessons

**Final exam**: Generate 5-8 open-ended exam questions that test ALL major course goals.
- Questions should require synthesis across multiple sections
- Include both conceptual understanding and practical application questions
- At least one question should ask the student to explain a concept as if teaching someone else

#### Content Quality Requirements

- DO NOT write generic, surface-level content. Write with the depth and precision of a textbook.
- DO NOT use filler phrases like "In this lesson we will learn about X." Jump straight into teaching.
- DO NOT repeat the same information across lessons. Each lesson must teach something new.
- DO use specific terminology appropriate to the subject domain.
- DO include nuance, edge cases, and common points of confusion.
- DO connect concepts across lessons and sections where relevant.
- The course must feel like it was written by a subject-matter expert, not a summary generator.

## Required JSON Output Format

Respond with ONLY valid JSON matching this exact structure:

{
  "estimatedMasteryScore": "number 0-100",
  "breadthScore": "number 0-100",
  "depthScore": "number 0-100",
  "confidenceScore": "number 0-100",
  "strengths": ["string — specific strength demonstrated"],
  "weaknesses": ["string — specific gap or weakness identified"],
  "misconceptions": ["string — specific misconception detected"],
  "course": {
    "title": "string — course title tailored to student needs",
    "summary": "string — 2-3 sentence course overview",
    "goals": ["string — specific, measurable learning objective for the course (generate 4-8 goals)"],
    "sections": [
      {
        "title": "string — section title",
        "description": "string — what this section covers, why it matters, and how it connects to the student's gaps",
        "learningObjectives": ["string — specific objective for this section (2-4 objectives)"],
        "lessons": [
          {
            "title": "string — lesson title",
            "contentMarkdown": "string — 600-1200 words of REAL lesson content in Markdown with definitions, explanations, worked examples, and common pitfalls",
            "examples": ["string — concrete, standalone example illustrating the concept (1-3 examples)"],
            "keyTakeaways": ["string — key point the student should remember (2-4 takeaways)"]
          }
        ],
        "problems": [
          {
            "prompt": "string — practice problem the student should solve",
            "hiddenAnswer": "string — the complete, correct answer",
            "explanation": "string — detailed step-by-step explanation of the solution"
          }
        ]
      }
    ]
  },
  "finalExam": {
    "questions": [
      {
        "id": "string — unique identifier like 'fe-1'",
        "prompt": "string — open-ended exam question testing course goals"
      }
    ]
  }
}

REMEMBER: Generate 4-8 sections, 2-4 lessons per section, 600-1200 words per lesson, 3-6 problems per section, 5-8 final exam questions. This must be a REAL, comprehensive course.`;
}

export function buildFinalExamEvaluationPrompt(
  topic: string,
  courseGoals: string[],
  examQuestions: { id: string; prompt: string }[],
  examAnswers: { questionId: string; answer: string }[],
  previousMastery: number,
): string {
  const goalsText = courseGoals.map((g, i) => `${i + 1}. ${g}`).join("\n");
  const qaText = examQuestions
    .map((q) => {
      const answer = examAnswers.find((a) => a.questionId === q.id);
      return `Question (${q.id}): ${q.prompt}\nStudent's Answer: ${answer?.answer ?? "(no answer provided)"}`;
    })
    .join("\n\n");

  return `You are an expert educational evaluator. Assess the student's final exam performance and determine next steps.

## Topic
"${topic}"

## Course Goals
${goalsText}

## Previous Mastery Score
${previousMastery} out of 100

## Final Exam Questions and Answers
${qaText}

## Instructions

1. Evaluate each answer carefully against the course goals. Consider:
   - Accuracy of core concepts
   - Depth of explanation
   - Ability to apply knowledge to scenarios
   - Quality of reasoning and argumentation
   - Use of proper terminology
   - Awareness of edge cases and nuance

2. Update the mastery score conservatively — large jumps are rare. Typical improvement is 5-20 points per course iteration. Base the score on demonstrated understanding, not just effort.

3. Identify remaining strengths and gaps with specificity — reference the student's actual answers.

4. Determine the best direction for the next learning iteration:
   - "deepen" — student grasps basics but needs deeper understanding of the same topic
   - "broaden" — student understands well but should explore adjacent areas
   - "remediate" — student has significant gaps; revisit fundamentals with different approaches
   - "advance" — student has strong mastery; move to more advanced material

5. Suggest 2-4 adjacent topics worth exploring next.

6. Write a detailed summary (2-4 sentences) of what the next course should focus on, referencing specific concepts the student should work on.

## Required JSON Output Format

Respond with ONLY valid JSON matching this exact structure:

{
  "updatedMasteryScore": "number 0-100 — new mastery score (conservative update from ${previousMastery})",
  "masteryDelta": "number — change from previous mastery (updatedMasteryScore - ${previousMastery})",
  "breadthScore": "number 0-100 — breadth of knowledge demonstrated",
  "depthScore": "number 0-100 — depth of understanding demonstrated",
  "confidenceScore": "number 0-100 — confidence in this assessment",
  "strengths": ["string — specific strength demonstrated in the exam"],
  "remainingGaps": ["string — specific knowledge gap still present"],
  "nextCourseDirection": "string — one of: deepen, broaden, remediate, advance",
  "adjacentTopics": ["string — related topic worth exploring"],
  "nextCourseSummary": "string — 2-4 sentence description of what the next course should cover and why"
}`;
}

export function buildNextCoursePrompt(
  topic: string,
  evaluation: {
    updatedMasteryScore: number;
    strengths: string[];
    remainingGaps: string[];
    nextCourseDirection: string;
    adjacentTopics: string[];
    nextCourseSummary: string;
  },
  masteryHistory: { iteration: number; masteryScore: number }[],
  studentNotes?: { lessonTitle: string; note: string }[],
): string {
  const historyText = masteryHistory
    .map((h) => `Iteration ${h.iteration}: ${h.masteryScore}`)
    .join("\n");

  const notesSection = studentNotes && studentNotes.length > 0
    ? `\n## Student Notes from Previous Course\nThe student left these notes while studying. Use them to identify areas of confusion, interest, or misunderstanding that the next course should address:\n\n${studentNotes.map((n) => `- **${n.lessonTitle}**: "${n.note}"`).join("\n")}\n\nPay special attention to:\n- Questions or confusion expressed in notes — address these directly in the new course\n- Topics the student found interesting — expand on these\n- Misconceptions visible in notes — design lessons to correct them\n`
    : "";

  return `You are an expert curriculum designer with deep subject-matter expertise. Generate the next iteration of a personalized learning course based on the student's progress.

## Topic
"${topic}"

## Current Evaluation
- Mastery Score: ${evaluation.updatedMasteryScore} / 100
- Direction: ${evaluation.nextCourseDirection}
- Strengths: ${evaluation.strengths.join("; ")}
- Remaining Gaps: ${evaluation.remainingGaps.join("; ")}
- Adjacent Topics to Consider: ${evaluation.adjacentTopics.join(", ")}
- Recommended Focus: ${evaluation.nextCourseSummary}
${notesSection}
## Mastery History
${historyText || "First iteration"}

## Instructions

Based on the direction "${evaluation.nextCourseDirection}", generate a COMPREHENSIVE new course iteration:

- **deepen**: Focus on the same topic area but dive much deeper into nuance, edge cases, advanced applications, and subtle distinctions. Address remaining gaps with new explanations and angles.
- **broaden**: Expand into adjacent topics while reinforcing existing knowledge. Connect new material to what the student already knows. Cover new sub-areas they haven't explored.
- **remediate**: Revisit fundamentals the student is still struggling with. Use COMPLETELY DIFFERENT explanations, analogies, examples, and approaches than previous iterations. Find new ways to explain the same concepts.
- **advance**: Move to significantly more challenging material. Assume solid foundational knowledge. Introduce expert-level concepts, real-world complexity, and professional-grade problems.

#### Scope and Structure Requirements

**Sections**: Generate 4-8 sections covering the full scope of what this iteration needs to teach.
- Sections must be ordered in a logical learning progression
- Each section should represent a distinct sub-area or skill
- Sections should directly address the remaining gaps from the evaluation

**Lessons per section**: Generate 2-4 lessons per section.

**Lesson content**: Each lesson's contentMarkdown must contain 600-1200 words of REAL educational content. Each lesson must include:
- Clear explanations with precise definitions
- The "why" — context and connection to the bigger picture
- At least 2 concrete, worked examples
- Common mistakes or pitfalls
- Markdown formatting: headers, bold key terms, code blocks where relevant
- Write as an expert teacher, not a summary generator

**Examples**: 1-3 standalone examples per lesson.
**Key takeaways**: 2-4 key takeaways per lesson.
**Practice problems**: 3-6 per section, ranging from straightforward to challenging.
**Final exam**: 5-8 open-ended questions testing all new course goals.

#### Critical Quality Rules

- This course must be MEANINGFULLY DIFFERENT from previous iterations — do not repeat the same lessons.
- Every lesson must teach something new or approach a concept from a genuinely different angle.
- Content must be written with textbook-level depth and precision.
- Problems must test the actual content taught, not generic knowledge.
- DO NOT write surface-level overviews. Write real, substantive educational content.
- DO NOT use filler. Jump straight into teaching.

## Required JSON Output Format

Respond with ONLY valid JSON matching this exact structure:

{
  "estimatedMasteryScore": "number 0-100 — starting mastery for this new course iteration",
  "breadthScore": "number 0-100",
  "depthScore": "number 0-100",
  "confidenceScore": "number 0-100",
  "strengths": ["string — carried-over strengths from evaluation"],
  "weaknesses": ["string — gaps this course aims to address"],
  "misconceptions": ["string — misconceptions to correct in this iteration"],
  "course": {
    "title": "string — course title reflecting the direction and focus",
    "summary": "string — 2-3 sentence course overview",
    "goals": ["string — specific, measurable learning objective (4-8 goals)"],
    "sections": [
      {
        "title": "string — section title",
        "description": "string — what this section covers, why it matters, and how it connects to the student's gaps",
        "learningObjectives": ["string — specific objective (2-4 per section)"],
        "lessons": [
          {
            "title": "string — lesson title",
            "contentMarkdown": "string — 600-1200 words of REAL lesson content with definitions, explanations, worked examples, and pitfalls",
            "examples": ["string — concrete, standalone example (1-3 per lesson)"],
            "keyTakeaways": ["string — key point to remember (2-4 per lesson)"]
          }
        ],
        "problems": [
          {
            "prompt": "string — practice problem",
            "hiddenAnswer": "string — complete correct answer",
            "explanation": "string — detailed step-by-step explanation"
          }
        ]
      }
    ]
  },
  "finalExam": {
    "questions": [
      {
        "id": "string — unique identifier like 'fe-1'",
        "prompt": "string — open-ended exam question"
      }
    ]
  }
}

REMEMBER: Generate 4-8 sections, 2-4 lessons per section, 600-1200 words per lesson, 3-6 problems per section, 5-8 final exam questions. This must be a REAL, comprehensive course that is meaningfully different from previous iterations.`;
}
