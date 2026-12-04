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
const quiz = { id, questions: z.array(questionSchema).min(1) };
export const checkpoints = [
  "unit-1",
  "unit-2",
  "unit-3",
  "unit-4",
  "kcl-capstone",
] as const;
export const blockSchemas = {
  KolbStage: z.strictObject({
    stage: z.enum(stages),
    title: text,
    minutes: z.number().int().positive(),
  }),
  Diagram: z.strictObject({
    src: image,
    alt: text,
    className: text.optional(),
  }),
  DiagnosticProbe: diagnosticSchema.strict(),
  Prediction: z.strictObject({ prompt: text }),
  InteractiveSlot: fallbackSchema.strict(),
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
};
export type BlockName = keyof typeof blockSchemas;
