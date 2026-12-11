import { z } from "zod";
import {
  diagnosticSchema,
  fallbackSchema,
  questionSchema,
  stages,
} from "./schemas/lesson";

const text = z.string().trim().min(1);
const id = text.regex(/^[a-z0-9-]+$/);
const image = text.regex(/^\/images\/[\w/-]+\.(svg|png|webp|jpe?g)$/i);
const quiz = {
  id,
  questions: z
    .array(questionSchema)
    .min(1)
    .refine(
      (questions) =>
        new Set(questions.map((question) => question.id)).size ===
        questions.length,
      "Question IDs must be unique.",
    ),
};
export const checkpoints = [
  "unit-1",
  "unit-2",
  "unit-3",
  "unit-4",
  "kcl-capstone",
] as const;
const branchPlate = z.strictObject({
  heading: text,
  image,
  alt: text,
  caption: text,
});
const branchStep = z.strictObject({
  text,
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
});
const branchFrame = z.strictObject({ phase: text, text, image, alt: text });
const comparisonTrace = z.union([
  z.array(branchFrame).min(2),
  z.array(branchStep).min(2),
]);
const branchComparisonSchema = z
  .strictObject({
    title: text,
    instruction: text,
    baseline: branchPlate,
    branches: z.tuple([
      branchPlate.extend({
        id,
        label: text,
        trace: comparisonTrace,
      }),
      branchPlate.extend({
        id,
        label: text,
        trace: comparisonTrace,
      }),
    ]),
  })
  .refine(
    ({ branches: [first, second] }) =>
      first.id !== second.id && first.label !== second.label,
    "Give the two branches distinct IDs and labels.",
  );
export type BranchComparisonProps = z.infer<typeof branchComparisonSchema>;

const observationStripSchema = z.strictObject({
  plates: z
    .array(z.strictObject({ src: image, alt: text, label: text }))
    .min(2),
});
export type ObservationStripProps = z.infer<typeof observationStripSchema>;

const unique = (values: string[]) => new Set(values).size === values.length;
export const bloomLevels = [
  "Remember",
  "Understand",
  "Apply",
  "Analyse",
  "Evaluate",
  "Create",
] as const;
const sortActivitySchema = z
  .strictObject({
    id,
    bloom: z.enum(bloomLevels),
    title: text,
    instruction: text,
    groups: z.array(text).min(2).max(4),
    items: z
      .array(z.strictObject({ label: text, group: text, feedback: text }))
      .min(3),
  })
  .refine(
    ({ groups, items }) =>
      unique(groups) &&
      unique(items.map((item) => item.label)) &&
      items.every((item) => groups.includes(item.group)) &&
      groups.every((group) => items.some((item) => item.group === group)),
    "Use unique groups and items, and give every item one of the groups.",
  );
const orderActivitySchema = z
  .strictObject({
    id,
    bloom: z.enum(bloomLevels),
    title: text,
    instruction: text,
    explanation: text,
    steps: z.array(text).min(3).max(8),
  })
  .refine(({ steps }) => unique(steps), "Use unique steps.");

export const blockSchemas = {
  ObservationStrip: observationStripSchema,
  SortActivity: sortActivitySchema,
  OrderActivity: orderActivitySchema,
  KolbStage: z.strictObject({
    stage: z.enum(stages),
    title: text,
    minutes: z.number().int().positive(),
  }),
  LessonReview: z.strictObject({}),
  Chem: z.strictObject({
    formula: text,
    label: text,
    display: z.boolean().optional(),
  }),
  MathNotation: z.strictObject({
    tex: text,
    label: text,
    display: z.boolean().optional(),
  }),
  ModelWalkthrough: z
    .strictObject({
      title: text,
      frames: z
        .array(
          z.strictObject({
            name: text,
            explanation: text,
            formula: text.optional(),
            label: text.optional(),
          }),
        )
        .min(2),
    })
    .refine(
      ({ frames }) =>
        new Set(frames.map((frame) => frame.name)).size === frames.length &&
        frames.every(
          (frame) => Boolean(frame.formula) === Boolean(frame.label),
        ),
      "Use unique frame names and pair every formula with a spoken label.",
    ),
  Diagram: z.strictObject({
    src: image,
    alt: text,
    caption: text.optional(),
    className: text.optional(),
  }),
  LessonTable: z
    .strictObject({
      caption: text,
      headers: z.array(text).min(2),
      rows: z.array(z.array(text).min(2)).min(1),
    })
    .refine(
      ({ headers, rows }) =>
        new Set(headers).size === headers.length &&
        new Set(rows.map(([label]) => label)).size === rows.length &&
        rows.every((row) => row.length === headers.length),
      "Use unique column and row labels and the same number of cells per row.",
    ),
  DiagnosticProbe: diagnosticSchema.strict(),
  Prediction: z.strictObject({ prompt: text }),
  InteractiveSlot: fallbackSchema
    .extend({
      fallbackPlateAfterTable: z.boolean().optional(),
      instructions: z.array(text).min(1).optional(),
    })
    .strict(),
  BranchComparison: branchComparisonSchema,
  AnimatedDiagram: z.strictObject({
    steps: z.array(z.strictObject({ image, caption: text })).min(1),
  }),
  GlossaryTerm: z.strictObject({ termId: id }),
  AudioGlossaryStrip: z.strictObject({ termIds: z.array(id).min(1) }),
  FormativeCheck: z.strictObject(quiz),
  MasteryCheck: z
    .strictObject({
      ...quiz,
      id: z.enum(checkpoints),
      unitWeight: z.literal(20),
      title: text.optional(),
      writtenPrompt: text,
      soloRubric: z.tuple([text, text, text]).optional(),
      examples: z.tuple([text, text, text]),
      evidence: z.record(
        id,
        z.enum(["CLO1", "CLO2", "CLO3", "CLO4", "CLO5", "CLO6"]),
      ),
    })
    .refine(
      (value) =>
        value.questions.every((question) => value.evidence[question.id]) &&
        Object.keys(value.evidence).length === value.questions.length,
      "Map every question to one CLO.",
    ),
  EnjoymentCard: z.strictObject({
    kind: z.enum(["poll", "board", "song", "bingo", "game"]),
    title: text,
    items: z
      .array(
        z.strictObject({
          question: text,
          options: z.array(text).min(2).optional(),
          note: text,
        }),
      )
      .min(1),
  }),
  ForumPrompt: z.strictObject({
    threadId: id,
    title: text,
    prompt: text,
    checklist: z.array(text).min(1).optional(),
  }),
  JournalPrompt: z.strictObject({
    week: z.number().int().min(1).max(4),
    prompt: text,
  }),
  VideoEmbed: z
    .strictObject({
      src: text.regex(
        /^\/(?!\/)[\w/.-]+\.mp4$|^https:\/\/(www\.youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)[\w-]+$/,
      ),
      poster: image,
      title: text,
      duration: text,
      transcriptFallback: text,
      captionTrack: text.regex(/^\/(?!\/)[\w/.-]+\.vtt$/).optional(),
      captionLanguage: text.regex(/^[a-z]{2,3}$/).optional(),
      externalCaptionsVerified: z.literal(true).optional(),
    })
    .refine(
      (value) =>
        value.src.startsWith("/")
          ? Boolean(value.captionTrack && value.captionLanguage)
          : value.externalCaptionsVerified === true,
      "Local video requires a WebVTT caption track and language. External media requires verified captions.",
    ),
  PracticeEvidence: z.strictObject({}),
  TransferCheck: z.strictObject({}),
  WriteResponse: z.strictObject({ id, prompt: text }),
  RhythmCard: z.strictObject({}),
  PatternBingo: z.strictObject({}),
  CompletionBadge: z.strictObject({}),
};
export type BlockName = keyof typeof blockSchemas;
