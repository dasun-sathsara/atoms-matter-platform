import { z } from "zod";

const text = z.string().trim().min(1);
const slug = text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const lessonSchema = z.object({
  id: slug,
  unitSlug: slug,
  lessonSlug: slug,
  lessonNumber: text.regex(/^[1-4]\.[1-2]$/),
  title: text,
  week: z.number().int().min(1).max(4),
  durationMinutes: z.number().int().positive(),
  subtopics: z.array(text).min(1),
  outcomes: z
    .array(z.object({ code: text, statement: text, bloom: text, solo: text }))
    .min(1),
  owner: z.object({ name: text, indexNo: text.optional() }),
  nieAnchor: text,
  widget: text,
  widgetId: slug,
  enjoyment: text,
});
export const stages = ["concrete", "reflective", "abstract", "active"] as const;
export const stageLabels = [
  "Concrete Experience",
  "Reflective Observation",
  "Abstract Conceptualisation",
  "Active Experimentation",
];
export type Stage = (typeof stages)[number];
export type Lesson = z.infer<typeof lessonSchema> & {
  stageMinutes: number[];
  formativeIds: string[];
  checkpointIds: string[];
};
export const fallbackSchema = z.object({
  widgetId: slug,
  title: text,
  height: z.number().int().positive(),
  fallbackTitle: text,
  fallbackImage: text.regex(/^\/images\/[\w-]+\.svg$/),
  fallbackAlt: text.optional(),
  fallbackTask: text.optional(),
  fallbackSummary: text,
  fallbackHeaders: z.tuple([text, text, text]),
  fallbackTable: z.array(z.array(text).length(3)).min(1),
});
export const questionSchema = z
  .object({
    id: slug,
    question: text,
    options: z
      .array(
        z.object({
          label: text,
          feedback: text,
          correct: z.boolean().optional(),
        }),
      )
      .min(2),
  })
  .refine(
    (q) =>
      q.options.filter((o) => o.correct).length === 1 &&
      new Set(q.options.map((o) => o.feedback)).size === q.options.length,
    "Provide exactly one correct answer and distinct feedback per option.",
  );
export type QuizQuestion = z.infer<typeof questionSchema>;
export const diagnosticSchema = z.object({
  id: slug,
  question: text,
  options: z.array(text).min(2),
  revealNote: text,
});
export const soloLevels = ["Developing", "Proficient", "Strong"] as const;
export const rubricDescriptions = [
  "Names an observation or a symbol.",
  "Connects an observation to a correct particle explanation.",
  "Links observations, particle behaviour, and symbols to explain a new example.",
];

export const studyStageLabels = [
  "Observe",
  "Explain",
  "Worked examples",
  "Lab and review",
] as const;
