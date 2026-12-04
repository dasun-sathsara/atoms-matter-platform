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
import {
  CompletionBadge,
  PatternBingo,
  RhythmCard,
  WriteResponse,
} from "@/components/lesson/study";
import { KolbStage } from "@/components/lesson/workspace";
import type { BlockName } from "./lesson-blocks";

function LessonTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <table className="lesson-table">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {headers.map((header) => (
            <th key={header} scope="col">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, ...values]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {values.map((value, column) => (
              <td key={headers[column + 1]}>{value}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const components = {
  LessonTable,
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
  CompletionBadge,
  PatternBingo,
  RhythmCard,
  WriteResponse,
} satisfies Record<BlockName, unknown>;
export async function renderLesson(source: string) {
  const module = await evaluate(source, runtime);
  return <module.default components={components} />;
}
