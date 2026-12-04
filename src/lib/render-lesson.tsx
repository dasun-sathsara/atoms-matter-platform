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
import { AudioGlossaryStrip, GlossaryTerm } from "@/components/lesson/glossary";
import { Diagram, InteractiveSlot } from "@/components/lesson/interactive";
import { KolbStage } from "@/components/lesson/workspace";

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
};
export async function renderLesson(source: string) {
  const module = await evaluate(source, runtime);
  return <module.default components={components} />;
}
