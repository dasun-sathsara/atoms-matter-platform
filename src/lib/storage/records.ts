import { z } from "zod";

export const recordId = z
  .string()
  .regex(/^[a-z\d-]+$/i)
  .refine((value) => !Object.hasOwn(Object.prototype, value));
export const integer = z.number().int().nonnegative();
export const glossaryLanguages = [
  "English only",
  "English + Sinhala",
  "English + Tamil",
] as const;
export type GlossaryLanguage = (typeof glossaryLanguages)[number];

export const profileSchema = z.object({
  id: recordId,
  name: z.string().min(1).max(80),
  grade: z.string().max(80),
  helper: z.enum(glossaryLanguages),
});
export const recordName = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/i)
  .max(80);
export const lessonProgressSchema = z.object({
  stage: integer.max(3),
  complete: z.boolean().optional(),
  visited: z.array(integer.max(3)).max(4).optional(),
  answers: z
    .record(z.string().max(120), integer)
    .refine((entries) => Object.keys(entries).length <= 500),
  prediction: z.string().max(5000).optional(),
  updatedAt: integer,
});
export const journalEntrySchema = z.object({
  text: z.string().max(20000),
  updatedAt: integer,
});
export const assessmentSchema = z.object({
  writtenResponse: z.string().max(20000).optional(),
  selfAssessment: z.enum(["Developing", "Proficient", "Strong"]).optional(),
  score: integer.max(100),
  status: z.enum(["provisional", "submitted"]),
  evidence: z.record(z.string(), integer.max(100)).default({}),
});
export const termSchema = z.object({
  id: recordId,
  title: z.string().min(1).max(120),
  definition: z.string().min(1).max(2000),
  example: z.string().min(1).max(2000),
  unit: integer.max(9),
  contributor: z.string().min(1).max(80),
  ownerId: recordId.optional(),
  si: z.string().max(1000).optional(),
  ta: z.string().max(1000).optional(),
  audio: z.string().max(1000).optional(),
});
export const replySchema = z.object({
  id: recordId,
  thread: z.string().min(1).max(80),
  author: z.string().min(1).max(80),
  text: z.string().min(1).max(4000),
  date: integer,
  ownerId: recordId.optional(),
});

export type Profile = z.infer<typeof profileSchema>;
export type LessonProgress = z.infer<typeof lessonProgressSchema>;
export type JournalEntry = z.infer<typeof journalEntrySchema>;
export type Term = z.infer<typeof termSchema>;
export type Reply = z.infer<typeof replySchema>;
export type Assessment = z.infer<typeof assessmentSchema>;
export type Learner = {
  lessons: Record<string, LessonProgress>;
  journal: Record<number, JournalEntry>;
  assessments: Record<string, Assessment>;
  written: Record<string, string>;
};
export type RecordKind = "lesson" | "journal" | "assessment" | "written";
export const recordKinds: RecordKind[] = [
  "lesson",
  "journal",
  "assessment",
  "written",
];

export function parseRecordValue(kind: string, value: unknown): unknown {
  switch (kind) {
    case "lesson":
      return lessonProgressSchema.parse(value);
    case "journal":
      return journalEntrySchema.parse(value);
    case "assessment":
      return assessmentSchema.parse(value);
    case "written":
      return z.string().max(20000).parse(value);
    default:
      throw Error(`Unknown record kind ${kind}`);
  }
}

export const learnerSchema = z.object({
  lessons: z.record(z.string(), lessonProgressSchema).default({}),
  journal: z
    .record(z.string(), journalEntrySchema)
    .default({})
    .transform((entries) =>
      Object.fromEntries(
        Object.entries(entries).map(([week, entry]) => [Number(week), entry]),
      ),
    ),
  assessments: z.record(z.string(), assessmentSchema).default({}),
  written: z.record(z.string(), z.string().max(20000)).default({}),
});
