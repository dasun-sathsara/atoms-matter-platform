import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import {
  AnimatedDiagram,
  DiagnosticProbe,
  EnjoymentCard,
  FormativeCheck,
  ForumPrompt,
  JournalPrompt,
  MasteryCheck,
  Prediction,
  VideoEmbed,
} from "@/components/lesson/blocks";
import { PracticeEvidence, TransferCheck } from "@/components/lesson/evidence";
import { AudioGlossaryStrip, GlossaryTerm } from "@/components/lesson/glossary";
import { Diagram, InteractiveSlot } from "@/components/lesson/interactive";
import { KolbStage } from "@/components/lesson/workspace";
import type { BlockName } from "./lesson-blocks";

const components = {
  Diagram,
  KolbStage,
  DiagnosticProbe,
  InteractiveSlot,
  AnimatedDiagram,
  GlossaryTerm,
  AudioGlossaryStrip,
  FormativeCheck,
  MasteryCheck,
  EnjoymentCard,
  ForumPrompt,
  JournalPrompt,
  VideoEmbed,
  Prediction,
  PracticeEvidence,
  TransferCheck,
} satisfies Record<BlockName, unknown>;
export async function renderLesson(source: string) {
  const module = await evaluate(source, runtime);
  return <module.default components={components} />;
}
